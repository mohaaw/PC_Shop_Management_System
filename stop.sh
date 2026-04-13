#!/bin/bash

# =============================================================================
# PC Shop Management System - Enhanced Stop Script
# =============================================================================
# Features:
# - Graceful shutdown with configurable timeout
# - State preservation
# - Cleanup of temporary files
# - Verification of stopped processes
# - Shutdown time reporting
# - Optional backup of state
# =============================================================================

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
MAGENTA='\033[0;35m'
NC='\033[0m' # No Color

# Configuration
PROJECT_ROOT="/home/thedevil/PC_Shop_Management_System"
LOGS_DIR="$PROJECT_ROOT/logs"
PID_DIR="/tmp/pcshop"
STATE_DIR="$PROJECT_ROOT/.state"
API_PID_FILE="$PID_DIR/api.pid"
WEB_PID_FILE="$PID_DIR/web.pid"

# Options
GRACEFUL_TIMEOUT=10
SAVE_STATE=true
CLEANUP_TEMP=true
VERBOSE=false
FORCE=false

# Track shutdown time
START_TIME=$(date +%s)

# =============================================================================
# Argument Parsing
# =============================================================================

while [[ $# -gt 0 ]]; do
    case $1 in
        --force|-f)
            FORCE=true
            shift
            ;;
        --no-state)
            SAVE_STATE=false
            shift
            ;;
        --no-cleanup)
            CLEANUP_TEMP=false
            shift
            ;;
        --timeout)
            GRACEFUL_TIMEOUT=$2
            shift 2
            ;;
        --verbose|-v)
            VERBOSE=true
            shift
            ;;
        --help|-h)
            echo "Usage: $0 [OPTIONS]"
            echo ""
            echo "Options:"
            echo "  --force, -f      Force kill without graceful shutdown"
            echo "  --no-state       Don't save state before stopping"
            echo "  --no-cleanup     Don't cleanup temporary files"
            echo "  --timeout N      Graceful shutdown timeout in seconds (default: 10)"
            echo "  --verbose, -v    Show verbose output"
            echo "  --help, -h       Show this help message"
            exit 0
            ;;
        *)
            echo "Unknown option: $1"
            exit 1
            ;;
    esac
done

# =============================================================================
# Helper Functions
# =============================================================================

print_header() {
    echo ""
    echo -e "${BLUE}╔══════════════════════════════════════════════════════════╗${NC}"
    echo -e "${BLUE}║${NC}  ${RED}PC Shop Management System - Stop${NC}                    ${BLUE}║${NC}"
    echo -e "${BLUE}╚══════════════════════════════════════════════════════════╝${NC}"
    echo ""
}

print_step() {
    echo -e "${YELLOW}▶ $1${NC}"
}

print_success() {
    echo -e "${GREEN}✓ $1${NC}"
}

print_error() {
    echo -e "${RED}✗ $1${NC}"
}

print_info() {
    echo -e "${CYAN}ℹ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠ $1${NC}"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1" >&2
}

# Get elapsed time
get_elapsed_time() {
    local end_time=$(date +%s)
    local elapsed=$((end_time - START_TIME))
    
    if [ $elapsed -lt 60 ]; then
        echo "${elapsed}s"
    else
        local minutes=$((elapsed / 60))
        local seconds=$((elapsed % 60))
        echo "${minutes}m ${seconds}s"
    fi
}

# =============================================================================
# State Preservation
# =============================================================================

save_state() {
    if [ "$SAVE_STATE" = false ]; then
        print_info "Skipping state save (--no-state)"
        return 0
    fi
    
    print_step "Saving current state..."
    
    mkdir -p "$STATE_DIR"
    
    local state_file="$STATE_DIR/last-state.json"
    local timestamp=$(date -Iseconds)
    
    # Gather current state information
    local api_pid=""
    local web_pid=""
    local api_running="false"
    local web_running="false"
    
    if [ -f "$API_PID_FILE" ]; then
        api_pid=$(cat "$API_PID_FILE" 2>/dev/null)
        if [ -n "$api_pid" ] && kill -0 "$api_pid" 2>/dev/null; then
            api_running="true"
        fi
    fi
    
    if [ -f "$WEB_PID_FILE" ]; then
        web_pid=$(cat "$WEB_PID_FILE" 2>/dev/null)
        if [ -n "$web_pid" ] && kill -0 "$web_pid" 2>/dev/null; then
            web_running="true"
        fi
    fi
    
    # Get port status
    local api_port_pid=$(lsof -ti:3001 2>/dev/null | head -1)
    local web_port_pid=$(lsof -ti:3000 2>/dev/null | head -1)
    
    # Create state file
    cat > "$state_file" << EOF
{
  "timestamp": "$timestamp",
  "action": "shutdown",
  "servers": {
    "api": {
      "pid_file": "$api_pid",
      "pid": ${api_pid:-null},
      "port": 3001,
      "port_pid": ${api_port_pid:-null},
      "was_running": $api_running
    },
    "web": {
      "pid_file": "$web_pid",
      "pid": ${web_pid:-null},
      "port": 3000,
      "port_pid": ${web_port_pid:-null},
      "was_running": $web_running
    }
  },
  "shutdown": {
    "graceful_timeout": $GRACEFUL_TIMEOUT,
    "force": $FORCE
  }
}
EOF
    
    # Save process list for debugging
    ps aux > "$STATE_DIR/process-list.txt" 2>/dev/null || true
    
    # Save network connections
    netstat -tlnp > "$STATE_DIR/network-state.txt" 2>/dev/null || ss -tlnp > "$STATE_DIR/network-state.txt" 2>/dev/null || true
    
    print_success "State saved to: $STATE_DIR"
    print_info "State file: $state_file"
}

# =============================================================================
# Graceful Shutdown Functions
# =============================================================================

graceful_stop_process() {
    local name=$1
    local pid_file=$2
    local port=$3
    local pattern=$4
    
    print_step "Stopping $name..."
    
    local stopped=false
    
    # Method 1: Use PID file
    if [ -f "$pid_file" ] && [ "$FORCE" = false ]; then
        local pid=$(cat "$pid_file" 2>/dev/null)
        if [ -n "$pid" ] && kill -0 "$pid" 2>/dev/null; then
            print_info "Sending SIGTERM to $name (PID: $pid)..."
            kill -TERM "$pid" 2>/dev/null || true
            
            # Wait for graceful shutdown
            local waited=0
            while kill -0 "$pid" 2>/dev/null && [ $waited -lt $GRACEFUL_TIMEOUT ]; do
                sleep 1
                waited=$((waited + 1))
                if [ "$VERBOSE" = true ]; then
                    echo -ne "${CYAN}\r  Waiting... $waited/$GRACEFUL_TIMEOUT${NC}   "
                fi
            done
            [ "$VERBOSE" = true ] && echo ""
            
            # Check if stopped
            if ! kill -0 "$pid" 2>/dev/null; then
                print_success "$name stopped gracefully"
                stopped=true
            else
                print_warning "$name didn't stop gracefully"
            fi
        fi
        rm -f "$pid_file"
    fi
    
    # Method 2: Kill by port
    if [ "$stopped" = false ] && [ "$FORCE" = false ]; then
        local port_pids=$(lsof -ti:$port 2>/dev/null)
        if [ -n "$port_pids" ]; then
            print_info "Stopping processes on port $port..."
            echo "$port_pids" | xargs kill -TERM 2>/dev/null || true
            
            # Wait for port to be released
            sleep 2
            
            if ! lsof -ti:$port >/dev/null 2>&1; then
                print_success "$name (port $port) stopped"
                stopped=true
            fi
        fi
    fi
    
    # Method 3: Force kill
    if [ "$stopped" = false ] || [ "$FORCE" = true ]; then
        print_warning "Force killing $name..."
        
        # Kill by port
        local port_pids=$(lsof -ti:$port 2>/dev/null)
        if [ -n "$port_pids" ]; then
            echo "$port_pids" | xargs kill -9 2>/dev/null || true
        fi
        
        # Kill by pattern
        pkill -9 -f "$pattern" 2>/dev/null || true
        
        sleep 1
        
        if ! lsof -ti:$port >/dev/null 2>&1; then
            print_success "$name force killed"
        else
            print_error "Failed to kill $name"
        fi
    fi
}

stop_api() {
    graceful_stop_process "API Server" "$API_PID_FILE" "3001" "nest.*start"
}

stop_web() {
    graceful_stop_process "Web Server" "$WEB_PID_FILE" "3000" "vite"
}

# =============================================================================
# Cleanup Functions
# =============================================================================

cleanup_temp_files() {
    if [ "$CLEANUP_TEMP" = false ]; then
        print_info "Skipping cleanup (--no-cleanup)"
        return 0
    fi
    
    print_step "Cleaning up temporary files..."
    
    local cleaned=0
    
    # Clean lock files
    local lock_count=$(ls /tmp/pcshop_*.lock 2>/dev/null | wc -l)
    if [ $lock_count -gt 0 ]; then
        rm -f /tmp/pcshop_*.lock 2>/dev/null
        cleaned=$((cleaned + lock_count))
        print_info "Removed $lock_count lock file(s)"
    fi
    
    # Clean stale PID files
    local pid_count=$(ls /tmp/pcshop_*.pid 2>/dev/null | wc -l)
    if [ $pid_count -gt 0 ]; then
        rm -f /tmp/pcshop_*.pid 2>/dev/null
        cleaned=$((cleaned + pid_count))
        print_info "Removed $pid_count PID file(s)"
    fi
    
    # Clean old log files (older than 7 days)
    if [ -d "$LOGS_DIR" ]; then
        local old_logs=$(find "$LOGS_DIR" -name "*.log.*" -mtime +7 2>/dev/null | wc -l)
        if [ $old_logs -gt 0 ]; then
            find "$LOGS_DIR" -name "*.log.*" -mtime +7 -delete 2>/dev/null
            cleaned=$((cleaned + old_logs))
            print_info "Removed $old_logs old log file(s)"
        fi
        
        # Compress large log files
        for logfile in "$LOGS_DIR"/*.log; do
            if [ -f "$logfile" ]; then
                local size=$(stat -c%s "$logfile" 2>/dev/null || stat -f%z "$logfile" 2>/dev/null || echo "0")
                if [ "$size" -gt 10485760 ]; then  # 10MB
                    print_info "Compressing large log: $(basename "$logfile")"
                    gzip -k "$logfile" 2>/dev/null && truncate -s 0 "$logfile" 2>/dev/null || true
                fi
            fi
        done
    fi
    
    # Clean Node.js cache
    if [ -d "$PROJECT_ROOT/apps/api" ]; then
        rm -rf "$PROJECT_ROOT/apps/api/.cache" 2>/dev/null || true
        rm -rf "$PROJECT_ROOT/apps/api/tsconfig.tsbuildinfo" 2>/dev/null || true
    fi
    
    if [ -d "$PROJECT_ROOT/apps/web" ]; then
        rm -rf "$PROJECT_ROOT/apps/web/.vite" 2>/dev/null || true
        rm -rf "$PROJECT_ROOT/apps/web/dist" 2>/dev/null || true
    fi
    
    if [ $cleaned -gt 0 ]; then
        print_success "Cleaned up $cleaned item(s)"
    else
        print_info "No cleanup needed"
    fi
}

# =============================================================================
# Verification Functions
# =============================================================================

verify_stopped() {
    print_step "Verifying servers are stopped..."
    
    local issues=0
    
    # Check API port
    if lsof -ti:3001 >/dev/null 2>&1; then
        local pid=$(lsof -ti:3001)
        print_error "API port 3001 still in use by PID: $pid"
        issues=$((issues + 1))
    else
        print_success "Port 3001 is free"
    fi
    
    # Check Web port
    if lsof -ti:3000 >/dev/null 2>&1; then
        local pid=$(lsof -ti:3000)
        print_error "Web port 3000 still in use by PID: $pid"
        issues=$((issues + 1))
    else
        print_success "Port 3000 is free"
    fi
    
    # Check for stray processes
    local stray_api=$(pgrep -f "nest.*start" 2>/dev/null | wc -l)
    local stray_web=$(pgrep -f "vite" 2>/dev/null | wc -l)
    
    if [ $stray_api -gt 0 ]; then
        print_warning "Found $stray_api stray API process(es)"
    fi
    
    if [ $stray_web -gt 0 ]; then
        print_warning "Found $stray_web stray Web process(es)"
    fi
    
    if [ $issues -gt 0 ]; then
        print_error "Verification failed with $issues issue(s)"
        return 1
    fi
    
    print_success "All servers verified stopped"
    return 0
}

# =============================================================================
# Final Report
# =============================================================================

show_shutdown_report() {
    local elapsed=$(get_elapsed_time)
    
    echo ""
    echo -e "${GREEN}╔══════════════════════════════════════════════════════════╗${NC}"
    echo -e "${GREEN}║${NC}  ${BLUE}✅ Servers Stopped Successfully${NC}                      ${GREEN}║${NC}"
    echo -e "${GREEN}╚══════════════════════════════════════════════════════════╝${NC}"
    echo ""
    echo -e "${BLUE}📊 Shutdown Report:${NC}"
    echo -e "   Time elapsed:  ${CYAN}$elapsed${NC}"
    echo -e "   Graceful timeout: ${CYAN}${GRACEFUL_TIMEOUT}s${NC}"
    echo -e "   Force mode:  ${CYAN}$FORCE${NC}"
    echo -e "   State saved: ${CYAN}$SAVE_STATE${NC}"
    echo -e "   Cleanup:     ${CYAN}$CLEANUP_TEMP${NC}"
    echo ""
    
    if [ "$SAVE_STATE" = true ]; then
        echo -e "${BLUE}📁 State Location:${NC}"
        echo -e "   $STATE_DIR"
        echo ""
    fi
    
    echo -e "${BLUE}📝 Quick Commands:${NC}"
    echo -e "   Start:   ${GREEN}./run.sh${NC}"
    echo -e "   Status:  ${CYAN}./status.sh${NC}"
    echo -e "   Restart: ${YELLOW}./restart.sh${NC}"
    echo ""
    echo -e "${GREEN}Shutdown complete!${NC}"
    echo ""
}

# =============================================================================
# Main Script
# =============================================================================

print_header

# Create state directory
mkdir -p "$STATE_DIR"
mkdir -p "$LOGS_DIR"
mkdir -p "$PID_DIR"

# Step 1: Save state
save_state

# Step 2: Stop servers
echo ""
print_step "Stopping servers..."

stop_api
stop_web

# Step 3: Cleanup
echo ""
cleanup_temp_files

# Step 4: Verify
echo ""
if ! verify_stopped; then
    print_warning "Some processes may still be running"
    print_info "Use --force to force kill all processes"
fi

# Step 5: Show report
show_shutdown_report

exit 0
