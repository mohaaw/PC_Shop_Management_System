#!/bin/bash

# =============================================================================
# PC Shop Management System - Enhanced Restart Script
# =============================================================================
# Features:
# - Graceful shutdown with timeout
# - Automatic backup before restart
# - Health checks after restart
# - Auto-recovery if restart fails
# - Progress indicators
# - State preservation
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
API_PATH="$PROJECT_ROOT/apps/api"
WEB_PATH="$PROJECT_ROOT/apps/web"
WEB_URL="http://localhost:3000"
API_URL="http://localhost:3001"
LOGS_DIR="$PROJECT_ROOT/logs"
BACKUP_DIR="$PROJECT_ROOT/backups"
PID_DIR="/tmp/pcshop"
API_PID_FILE="$PID_DIR/api.pid"
WEB_PID_FILE="$PID_DIR/web.pid"

# Options
SKIP_BACKUP=false
GRACEFUL_TIMEOUT=10
VERBOSE=false
QUICK_RESTART=false

# =============================================================================
# Argument Parsing
# =============================================================================

while [[ $# -gt 0 ]]; do
    case $1 in
        --skip-backup)
            SKIP_BACKUP=true
            shift
            ;;
        --quick)
            QUICK_RESTART=true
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
            echo "  --skip-backup    Skip backup before restart"
            echo "  --quick          Quick restart (no backup, shorter timeout)"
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

# Quick restart preset
if [ "$QUICK_RESTART" = true ]; then
    SKIP_BACKUP=true
    GRACEFUL_TIMEOUT=5
fi

# =============================================================================
# Helper Functions
# =============================================================================

print_header() {
    echo ""
    echo -e "${BLUE}╔══════════════════════════════════════════════════════════╗${NC}"
    echo -e "${BLUE}║${NC}  ${YELLOW}PC Shop Management System - Restart${NC}               ${BLUE}║${NC}"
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

# Progress bar
show_progress() {
    local current=$1
    local total=$2
    local message=$3
    local bar_width=40
    local percentage=$((current * 100 / total))
    local filled=$((current * bar_width / total))
    
    printf "\r${CYAN}[%-${bar_width}s]${NC} %3d%% %s" \
        "$(printf '#%.0s' $(seq 1 $filled))$(printf ' %.0s' $(seq 1 $((bar_width - filled))))" \
        "$percentage" \
        "$message"
    
    if [ $current -eq $total ]; then
        echo ""
    fi
}

# =============================================================================
# Backup Functions
# =============================================================================

create_backup() {
    if [ "$SKIP_BACKUP" = true ]; then
        print_info "Skipping backup (--skip-backup)"
        return 0
    fi
    
    print_step "Creating backup before restart..."
    
    mkdir -p "$BACKUP_DIR"
    
    local timestamp=$(date +%Y%m%d-%H%M%S)
    local backup_path="$BACKUP_DIR/backup-$timestamp"
    
    mkdir -p "$backup_path"
    
    local backup_items=0
    local total_backup_items=3
    
    # Backup database
    show_progress 0 $total_backup_items "Backing up database..."
    if [ -d "$PROJECT_ROOT/apps/api/data" ]; then
        cp -r "$PROJECT_ROOT/apps/api/data" "$backup_path/" 2>/dev/null || true
        backup_items=$((backup_items + 1))
        show_progress $backup_items $total_backup_items "Database backed up"
    fi
    
    # Backup configuration
    show_progress $backup_items $total_backup_items "Backing up configuration..."
    if [ -f "$PROJECT_ROOT/.env" ]; then
        cp "$PROJECT_ROOT/.env" "$backup_path/" 2>/dev/null || true
    fi
    if [ -f "$PROJECT_ROOT/.env.docker" ]; then
        cp "$PROJECT_ROOT/.env.docker" "$backup_path/" 2>/dev/null || true
    fi
    backup_items=$((backup_items + 1))
    show_progress $backup_items $total_backup_items "Configuration backed up"
    
    # Backup logs (recent only)
    show_progress $backup_items $total_backup_items "Backing up recent logs..."
    if [ -d "$LOGS_DIR" ]; then
        mkdir -p "$backup_path/logs"
        for logfile in "$LOGS_DIR"/*.log; do
            if [ -f "$logfile" ]; then
                tail -1000 "$logfile" > "$backup_path/logs/$(basename "$logfile")" 2>/dev/null || true
            fi
        done
        backup_items=$((backup_items + 1))
        show_progress $backup_items $total_backup_items "Logs backed up"
    fi
    
    # Create backup manifest
    cat > "$backup_path/MANIFEST.txt" << EOF
PC Shop Management System Backup
================================
Timestamp: $timestamp
Source: $PROJECT_ROOT

Contents:
- Database files
- Configuration files (.env, .env.docker)
- Recent log entries (last 1000 lines)

To restore:
1. Stop servers: ./stop.sh
2. Copy files from $backup_path to original locations
3. Start servers: ./run.sh
EOF
    
    print_success "Backup created: $backup_path"
    
    # Cleanup old backups (keep last 5)
    print_info "Cleaning up old backups..."
    cd "$BACKUP_DIR"
    ls -td backup-* 2>/dev/null | tail -n +6 | xargs rm -rf 2>/dev/null || true
    print_success "Old backups cleaned (keeping last 5)"
}

# =============================================================================
# Graceful Shutdown Functions
# =============================================================================

graceful_stop_api() {
    print_step "Gracefully stopping API server..."
    
    if [ -f "$API_PID_FILE" ]; then
        local pid=$(cat "$API_PID_FILE" 2>/dev/null)
        if [ -n "$pid" ] && kill -0 "$pid" 2>/dev/null; then
            print_info "Sending SIGTERM to API (PID: $pid)..."
            kill -TERM "$pid" 2>/dev/null || true
            
            # Wait for graceful shutdown
            local waited=0
            while kill -0 "$pid" 2>/dev/null && [ $waited -lt $GRACEFUL_TIMEOUT ]; do
                sleep 1
                waited=$((waited + 1))
                echo -ne "${CYAN}\r  Waiting for API to stop... $waited/$GRACEFUL_TIMEOUT${NC}   "
            done
            echo ""
            
            # Force kill if still running
            if kill -0 "$pid" 2>/dev/null; then
                print_warning "API didn't stop gracefully, force killing..."
                kill -9 "$pid" 2>/dev/null || true
            else
                print_success "API stopped gracefully"
            fi
        else
            print_info "API was not running"
        fi
        rm -f "$API_PID_FILE"
    else
        print_info "No API PID file found"
    fi
    
    # Also kill by port as backup
    local port_pids=$(lsof -ti:3001 2>/dev/null)
    if [ -n "$port_pids" ]; then
        print_info "Cleaning up port 3001..."
        echo "$port_pids" | xargs kill -9 2>/dev/null || true
        sleep 1
    fi
    
    # Final cleanup by pattern
    pkill -9 -f "nest.*start" 2>/dev/null || true
}

graceful_stop_web() {
    print_step "Gracefully stopping Web server..."
    
    if [ -f "$WEB_PID_FILE" ]; then
        local pid=$(cat "$WEB_PID_FILE" 2>/dev/null)
        if [ -n "$pid" ] && kill -0 "$pid" 2>/dev/null; then
            print_info "Sending SIGTERM to Web (PID: $pid)..."
            kill -TERM "$pid" 2>/dev/null || true
            
            # Wait for graceful shutdown
            local waited=0
            while kill -0 "$pid" 2>/dev/null && [ $waited -lt $GRACEFUL_TIMEOUT ]; do
                sleep 1
                waited=$((waited + 1))
                echo -ne "${CYAN}\r  Waiting for Web to stop... $waited/$GRACEFUL_TIMEOUT${NC}   "
            done
            echo ""
            
            # Force kill if still running
            if kill -0 "$pid" 2>/dev/null; then
                print_warning "Web didn't stop gracefully, force killing..."
                kill -9 "$pid" 2>/dev/null || true
            else
                print_success "Web stopped gracefully"
            fi
        else
            print_info "Web was not running"
        fi
        rm -f "$WEB_PID_FILE"
    else
        print_info "No Web PID file found"
    fi
    
    # Also kill by port as backup
    local port_pids=$(lsof -ti:3000 2>/dev/null)
    if [ -n "$port_pids" ]; then
        print_info "Cleaning up port 3000..."
        echo "$port_pids" | xargs kill -9 2>/dev/null || true
        sleep 1
    fi
    
    # Final cleanup by pattern
    pkill -9 -f "vite" 2>/dev/null || true
}

verify_stopped() {
    print_step "Verifying servers are stopped..."
    
    local api_running=false
    local web_running=false
    
    if lsof -ti:3001 >/dev/null 2>&1; then
        api_running=true
    fi
    
    if lsof -ti:3000 >/dev/null 2>&1; then
        web_running=true
    fi
    
    if [ "$api_running" = true ] || [ "$web_running" = true ]; then
        print_error "Some servers are still running:"
        [ "$api_running" = true ] && echo -e "  ${RED}✗ API (port 3001)${NC}"
        [ "$web_running" = true ] && echo -e "  ${RED}✗ Web (port 3000)${NC}"
        return 1
    fi
    
    print_success "All servers stopped"
    return 0
}

# =============================================================================
# Startup Functions
# =============================================================================

start_servers() {
    print_step "Starting servers..."
    
    cd "$PROJECT_ROOT"
    
    # Run the start script
    if [ -f "./run.sh" ]; then
        # Use run.sh with appropriate flags
        local run_flags="--no-browser"
        [ "$SKIP_BACKUP" = true ] && run_flags="$run_flags --skip-seeding"
        
        ./run.sh $run_flags
        return $?
    else
        log_error "run.sh not found!"
        return 1
    fi
}

# =============================================================================
# Health Check Functions
# =============================================================================

wait_for_api() {
    local max_attempts=${1:-60}
    local attempt=1
    
    print_info "Waiting for API to start..."
    
    while [ $attempt -le $max_attempts ]; do
        if curl -s --max-time 5 "$API_URL/health" 2>/dev/null | grep -qi "ok"; then
            print_success "API is ready (attempt $attempt)"
            return 0
        fi
        
        sleep 1
        attempt=$((attempt + 1))
    done
    
    log_error "API failed to start within $max_attempts seconds"
    return 1
}

wait_for_web() {
    local max_attempts=${1:-60}
    local attempt=1
    
    print_info "Waiting for Web to start..."
    
    while [ $attempt -le $max_attempts ]; do
        if curl -s --max-time 5 "$WEB_URL" 2>/dev/null | grep -qi "html\|root"; then
            print_success "Web is ready (attempt $attempt)"
            return 0
        fi
        
        sleep 1
        attempt=$((attempt + 1))
    done
    
    log_error "Web failed to start within $max_attempts seconds"
    return 1
}

verify_health() {
    print_step "Running health checks..."
    
    local all_ok=true
    
    # Check API
    if ! curl -s --max-time 5 "$API_URL/health" 2>/dev/null | grep -qi "ok"; then
        print_error "API health check failed"
        all_ok=false
    else
        print_success "API health check passed"
    fi
    
    # Check Web
    if ! curl -s --max-time 5 "$WEB_URL" 2>/dev/null | grep -qi "html\|root"; then
        print_error "Web health check failed"
        all_ok=false
    else
        print_success "Web health check passed"
    fi
    
    if [ "$all_ok" = false ]; then
        return 1
    fi
    
    print_success "All health checks passed"
    return 0
}

# =============================================================================
# Auto-Recovery
# =============================================================================

attempt_recovery() {
    print_warning "Restart failed, attempting recovery..."
    
    # Check if backup exists
    local latest_backup=$(ls -td "$BACKUP_DIR"/backup-* 2>/dev/null | head -1)
    
    if [ -n "$latest_backup" ] && [ -d "$latest_backup" ]; then
        print_info "Found backup: $latest_backup"
        print_info "To restore manually:"
        echo "  1. Stop servers: ./stop.sh"
        echo "  2. Copy backup files: cp -r $latest_backup/* $PROJECT_ROOT/"
        echo "  3. Start servers: ./run.sh"
    else
        print_warning "No backup available for recovery"
    fi
    
    # Try one more clean restart
    print_step "Attempting one more clean restart..."
    
    # Extra cleanup
    pkill -9 -f "nest.*start" 2>/dev/null || true
    pkill -9 -f "vite" 2>/dev/null || true
    fuser -k 3001/tcp 2>/dev/null || true
    fuser -k 3000/tcp 2>/dev/null || true
    sleep 2
    
    # Try starting again
    if start_servers; then
        if verify_health; then
            print_success "Recovery successful!"
            return 0
        fi
    fi
    
    print_error "Recovery failed. Manual intervention required."
    return 1
}

# =============================================================================
# Main Script
# =============================================================================

print_header

# Create directories
mkdir -p "$BACKUP_DIR"
mkdir -p "$LOGS_DIR"
mkdir -p "$PID_DIR"

# Step 1: Create backup
create_backup

# Step 2: Graceful shutdown
echo ""
print_step "Phase 1: Stopping servers..."
graceful_stop_api
graceful_stop_web

# Step 3: Verify stopped
if ! verify_stopped; then
    print_error "Failed to stop servers cleanly"
    print_info "Attempting force stop..."
    pkill -9 -f "nest.*start" 2>/dev/null || true
    pkill -9 -f "vite" 2>/dev/null || true
    fuser -k 3001/tcp 2>/dev/null || true
    fuser -k 3000/tcp 2>/dev/null || true
    sleep 2
fi

# Step 4: Start servers
echo ""
print_step "Phase 2: Starting servers..."

if ! start_servers; then
    print_error "Failed to start servers"
    attempt_recovery
    exit 1
fi

# Step 5: Health checks
echo ""
print_step "Phase 3: Running health checks..."

if ! verify_health; then
    print_error "Health checks failed"
    attempt_recovery
    exit 1
fi

# =============================================================================
# Summary
# =============================================================================

echo ""
echo -e "${GREEN}╔══════════════════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║${NC}  ${GREEN}✅ Restart Completed Successfully!${NC}                   ${GREEN}║${NC}"
echo -e "${GREEN}╚══════════════════════════════════════════════════════════╝${NC}"
echo ""
echo -e "${BLUE}📋 Access Points:${NC}"
echo -e "   Web App:  ${GREEN}$WEB_URL${NC}"
echo -e "   API:      ${GREEN}$API_URL${NC}"
echo ""
echo -e "${BLUE}📁 Backup Location:${NC}"
if [ "$SKIP_BACKUP" = false ]; then
    local latest_backup=$(ls -td "$BACKUP_DIR"/backup-* 2>/dev/null | head -1)
    echo -e "   ${CYAN}$latest_backup${NC}"
else
    echo -e "   ${YELLOW}Skipped (--skip-backup)${NC}"
fi
echo ""
echo -e "${BLUE}📝 Quick Commands:${NC}"
echo -e "   Status:  ${CYAN}./status.sh${NC}"
echo -e "   Stop:    ${RED}./stop.sh${NC}"
echo -e "   Logs:    ${YELLOW}tail -f $LOGS_DIR/api.log${NC}"
echo ""
echo -e "${GREEN}Servers are running! 🚀${NC}"
echo ""
