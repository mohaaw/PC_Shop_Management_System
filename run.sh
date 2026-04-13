#!/bin/bash

# =============================================================================
# PC Shop Management System - Enhanced Quick Start Script
# =============================================================================
# Features:
# - Auto-dependency check
# - Auto-database migration
# - Auto-seeding if database empty
# - Progress bars
# - Sound notifications (optional)
# - Auto-open browser
# - QR code for mobile access
# - System resource monitoring
# =============================================================================

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
MAGENTA='\033[0;35m'
WHITE='\033[1;37m'
NC='\033[0m' # No Color

# Configuration
PROJECT_ROOT="/home/thedevil/PC_Shop_Management_System"
API_PATH="$PROJECT_ROOT/apps/api"
WEB_PATH="$PROJECT_ROOT/apps/web"
WEB_URL="http://localhost:3000"
API_URL="http://localhost:3001"
LOGS_DIR="$PROJECT_ROOT/logs"
DB_PATH="$PROJECT_ROOT/apps/api/data"
PID_DIR="/tmp/pcshop"

# Lock file for preventing multiple instances
LOCKFILE="/tmp/pcshop_$$.lock"
API_PID_FILE="$PID_DIR/api.pid"
WEB_PID_FILE="$PID_DIR/web.pid"

# Options
SKIP_DEPS=false
SKIP_MIGRATION=false
SKIP_SEEDING=false
NO_BROWSER=false
VERBOSE=false
SOUND_ENABLED=false

# =============================================================================
# Argument Parsing
# =============================================================================

while [[ $# -gt 0 ]]; do
    case $1 in
        --skip-deps)
            SKIP_DEPS=true
            shift
            ;;
        --skip-migration)
            SKIP_MIGRATION=true
            shift
            ;;
        --skip-seeding)
            SKIP_SEEDING=true
            shift
            ;;
        --no-browser)
            NO_BROWSER=true
            shift
            ;;
        --verbose|-v)
            VERBOSE=true
            shift
            ;;
        --sound)
            SOUND_ENABLED=true
            shift
            ;;
        --help|-h)
            echo "Usage: $0 [OPTIONS]"
            echo ""
            echo "Options:"
            echo "  --skip-deps      Skip dependency installation check"
            echo "  --skip-migration Skip database migration"
            echo "  --skip-seeding   Skip database seeding"
            echo "  --no-browser     Don't open browser automatically"
            echo "  --verbose, -v    Show verbose output"
            echo "  --sound          Enable sound notifications"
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
    echo -e "${BLUE}║${NC}  ${GREEN}PC Shop Management System - Quick Start${NC}              ${BLUE}║${NC}"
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

# Sound notification
play_sound() {
    local sound_type=$1
    if [ "$SOUND_ENABLED" = true ]; then
        if command -v paplay &>/dev/null; then
            case $sound_type in
                success)
                    paplay /usr/share/sounds/freedesktop/stereo/complete.oga 2>/dev/null &
                    ;;
                error)
                    paplay /usr/share/sounds/freedesktop/stereo/alarm-clock-elapsed.oga 2>/dev/null &
                    ;;
                startup)
                    paplay /usr/share/sounds/freedesktop/stereo/bell.oga 2>/dev/null &
                    ;;
            esac
        elif command -v aplay &>/dev/null; then
            # Fallback to console beep
            echo -ne '\a'
        fi
    fi
}

# Progress bar function
show_progress() {
    local current=$1
    local total=$2
    local message=$3
    local bar_width=40
    local percentage=$((current * 100 / total))
    local filled=$((current * bar_width / total))
    local empty=$((bar_width - filled))
    
    printf "\r${CYAN}[%-${bar_width}s]${NC} %3d%% %s" \
        "$(printf '#%.0s' $(seq 1 $filled))$(printf ' %.0s' $(seq 1 $empty))" \
        "$percentage" \
        "$message"
    
    if [ $current -eq $total ]; then
        echo ""
    fi
}

# Spinner for async operations
show_spinner() {
    local pid=$1
    local message=$2
    local spin='⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏'
    local i=0
    
    printf "\r${CYAN}⠋${NC} %s" "$message"
    while kill -0 $pid 2>/dev/null; do
        i=$(( (i + 1) % 10 ))
        printf "\r${CYAN}${spin:$i:1}${NC} %s" "$message"
        sleep 0.1
    done
    printf "\r${GREEN}✓${NC} %s\n" "$message"
}

# =============================================================================
# System Check Functions
# =============================================================================

check_dependencies() {
    print_step "Checking system dependencies..."
    
    local deps=("node" "npm" "curl" "lsof")
    local missing=()
    
    for dep in "${deps[@]}"; do
        if ! command -v "$dep" &>/dev/null; then
            missing+=("$dep")
        fi
    done
    
    if [ ${#missing[@]} -gt 0 ]; then
        print_error "Missing dependencies: ${missing[*]}"
        print_info "Install with: sudo pacman -S ${missing[*]}"
        exit 1
    fi
    
    print_success "All system dependencies found"
    print_info "Node.js: $(node --version)"
    print_info "npm: $(npm --version)"
    print_info "curl: $(curl --version | head -1)"
    print_info "lsof: $(lsof -v 2>&1 | head -1)"
}

check_system_resources() {
    print_step "Checking system resources..."
    
    # Check available memory
    local available_mem=$(free -m | awk '/^Mem:/{print $7}')
    if [ "$available_mem" -lt 512 ]; then
        print_warning "Low memory available: ${available_mem}MB (recommended: 512MB+)"
    else
        print_success "Memory available: ${available_mem}MB"
    fi
    
    # Check available disk space
    local available_disk=$(df -m "$PROJECT_ROOT" | awk 'NR==2{print $4}')
    if [ "$available_disk" -lt 1024 ]; then
        print_warning "Low disk space: ${available_disk}MB (recommended: 1GB+)"
    else
        print_success "Disk space available: ${available_disk}MB"
    fi
    
    # Check CPU load
    local load_avg=$(cat /proc/loadavg | awk '{print $1}')
    print_info "CPU Load Average: $load_avg"
}

# =============================================================================
# Process Management Functions
# =============================================================================

kill_port() {
    local port=$1
    local pids=$(lsof -ti:$port 2>/dev/null)
    if [ -n "$pids" ]; then
        echo -e "${YELLOW}  Killing processes on port $port...${NC}"
        echo "$pids" | xargs kill -9 2>/dev/null || true
        sleep 1
    fi
}

kill_existing_processes() {
    print_step "Stopping existing servers..."
    
    # Try to clean up from PIDs first
    if [ -f "$API_PID_FILE" ]; then
        local pid=$(cat "$API_PID_FILE" 2>/dev/null)
        if [ -n "$pid" ] && kill -0 "$pid" 2>/dev/null; then
            kill "$pid" 2>/dev/null || true
            sleep 1
            kill -9 "$pid" 2>/dev/null || true
        fi
        rm -f "$API_PID_FILE"
    fi
    
    if [ -f "$WEB_PID_FILE" ]; then
        local pid=$(cat "$WEB_PID_FILE" 2>/dev/null)
        if [ -n "$pid" ] && kill -0 "$pid" 2>/dev/null; then
            kill "$pid" 2>/dev/null || true
            sleep 1
            kill -9 "$pid" 2>/dev/null || true
        fi
        rm -f "$WEB_PID_FILE"
    fi
    
    # Kill processes on specific ports
    kill_port 3001
    kill_port 3000
    
    # Kill by process name as backup
    pkill -TERM -f "nest.*start" 2>/dev/null || true
    pkill -TERM -f "vite" 2>/dev/null || true
    sleep 1
    pkill -9 -f "nest.*start" 2>/dev/null || true
    pkill -9 -f "vite" 2>/dev/null || true
    
    # Wait for ports to be released
    sleep 2
    
    # Verify ports are free
    if lsof -ti:3001 >/dev/null 2>&1; then
        log_error "Port 3001 is still in use. Manual intervention may be required."
        lsof -i:3001
        exit 1
    fi
    
    if lsof -ti:3000 >/dev/null 2>&1; then
        log_error "Port 3000 is still in use. Manual intervention may be required."
        lsof -i:3000
        exit 1
    fi
    
    print_success "Cleaned up existing processes"
}

check_lock_file() {
    for lockfile in /tmp/pcshop_*.lock; do
        if [ -f "$lockfile" ] && [ "$lockfile" != "$LOCKFILE" ]; then
            local old_pid=$(cat "$lockfile" 2>/dev/null)
            if [ -n "$old_pid" ] && kill -0 "$old_pid" 2>/dev/null; then
                echo -e "${YELLOW}Another instance is running (PID: $old_pid). Stopping it...${NC}"
                pkill -P "$old_pid" 2>/dev/null || true
                kill "$old_pid" 2>/dev/null || true
                sleep 2
            fi
            rm -f "$lockfile"
        fi
    done
}

# =============================================================================
# Dependency Installation
# =============================================================================

install_dependencies() {
    print_step "Checking and installing dependencies..."
    
    # API dependencies
    if [ ! -d "$API_PATH/node_modules" ] || [ ! -f "$API_PATH/node_modules/.package-lock.json" ]; then
        print_info "Installing API dependencies..."
        cd "$API_PATH"
        
        local total_steps=5
        local current_step=0
        
        show_progress $current_step $total_steps "Preparing..."
        npm install --silent 2>&1 | while read -r line; do
            current_step=$((current_step + 1))
            show_progress $current_step $total_steps "Installing: $line"
        done &
        local npm_pid=$!
        
        wait $npm_pid
        show_progress $total_steps $total_steps "API dependencies installed"
        print_success "API dependencies installed"
    else
        print_success "API dependencies already installed"
    fi
    
    # Web dependencies
    if [ ! -d "$WEB_PATH/node_modules" ] || [ ! -f "$WEB_PATH/node_modules/.package-lock.json" ]; then
        print_info "Installing Web dependencies..."
        cd "$WEB_PATH"
        
        local total_steps=5
        local current_step=0
        
        show_progress $current_step $total_steps "Preparing..."
        npm install --silent 2>&1 | while read -r line; do
            current_step=$((current_step + 1))
            show_progress $current_step $total_steps "Installing: $line"
        done &
        local npm_pid=$!
        
        wait $npm_pid
        show_progress $total_steps $total_steps "Web dependencies installed"
        print_success "Web dependencies installed"
    else
        print_success "Web dependencies already installed"
    fi
}

# =============================================================================
# Database Management
# =============================================================================

check_database() {
    local db_file="$DB_PATH/pcshop.db"
    
    if [ -f "$db_file" ]; then
        return 0
    fi
    return 1
}

database_is_empty() {
    local db_file="$DB_PATH/pcshop.db"
    
    if ! command -v sqlite3 &>/dev/null; then
        # If sqlite3 not available, check file size
        local db_size=$(stat -f%z "$db_file" 2>/dev/null || stat -c%s "$db_file" 2>/dev/null || echo "0")
        if [ "$db_size" -lt 1024 ]; then
            return 0  # Consider empty if very small
        fi
        return 1
    fi
    
    local table_count=$(sqlite3 "$db_file" "SELECT COUNT(*) FROM sqlite_master WHERE type='table';" 2>/dev/null || echo "0")
    if [ "$table_count" -eq 0 ]; then
        return 0  # Empty
    fi
    
    # Check if products table has data
    local product_count=$(sqlite3 "$db_file" "SELECT COUNT(*) FROM products;" 2>/dev/null || echo "0")
    if [ "$product_count" -eq 0 ]; then
        return 0  # Empty
    fi
    
    return 1  # Has data
}

run_database_migration() {
    if [ "$SKIP_MIGRATION" = true ]; then
        print_info "Skipping database migration (--skip-migration)"
        return 0
    fi
    
    print_step "Running database migration..."
    
    cd "$API_PATH"
    
    # Check if migration script exists
    if [ -f "scripts/migrate.sh" ]; then
        ./scripts/migrate.sh
        print_success "Database migration completed"
    elif [ -f "src/database/migrate.ts" ]; then
        # Run TypeScript migration
        npx ts-node src/database/migrate.ts 2>/dev/null || print_warning "Migration script found but failed"
        print_success "Database migration attempted"
    else
        # Check for npm migration script
        if npm run --silent migrate 2>/dev/null; then
            print_success "Database migration completed via npm"
        else
            print_info "No migration script found, skipping..."
        fi
    fi
}

seed_database() {
    if [ "$SKIP_SEEDING" = true ]; then
        print_info "Skipping database seeding (--skip-seeding)"
        return 0
    fi
    
    if ! check_database; then
        print_info "Database doesn't exist, will seed after migration"
    elif ! database_is_empty; then
        print_info "Database already has data, skipping seeding"
        return 0
    fi
    
    print_step "Seeding database..."
    
    cd "$API_PATH"
    
    # Check if seed script exists
    if [ -f "scripts/seed.sh" ]; then
        ./scripts/seed.sh
        print_success "Database seeding completed"
    elif [ -f "src/database/seed.ts" ]; then
        npx ts-node src/database/seed.ts 2>/dev/null || print_warning "Seed script found but failed"
        print_success "Database seeding attempted"
    else
        # Check for npm seed script
        if npm run --silent seed 2>/dev/null; then
            print_success "Database seeding completed via npm"
        else
            print_info "No seed script found, skipping..."
        fi
    fi
}

# =============================================================================
# Health Check Functions
# =============================================================================

wait_for_api() {
    local max_attempts=${1:-60}
    local attempt=1
    
    print_info "Waiting for API to start (up to $max_attempts seconds)..."
    
    while [ $attempt -le $max_attempts ]; do
        if curl -s --max-time 5 "$API_URL/health" 2>/dev/null | grep -qi "ok"; then
            print_success "API Server is ready at $API_URL (attempt $attempt)"
            return 0
        fi
        
        # Show progress every 5 seconds
        if [ $((attempt % 5)) -eq 0 ]; then
            echo -e "${CYAN}  Still waiting for API... ($attempt/$max_attempts)${NC}"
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
    
    print_info "Waiting for Web to start (up to $max_attempts seconds)..."
    
    while [ $attempt -le $max_attempts ]; do
        if curl -s --max-time 5 "$WEB_URL" 2>/dev/null | grep -qi "html\|root"; then
            print_success "Web Server is ready at $WEB_URL (attempt $attempt)"
            return 0
        fi
        
        if [ $((attempt % 5)) -eq 0 ]; then
            echo -e "${CYAN}  Still waiting for Web... ($attempt/$max_attempts)${NC}"
        fi
        
        sleep 1
        attempt=$((attempt + 1))
    done
    
    log_error "Web failed to start within $max_attempts seconds"
    return 1
}

verify_endpoints() {
    print_step "Verifying critical endpoints..."
    
    local all_ok=true
    
    # Check API health
    if ! curl -s --max-time 5 "$API_URL/health" 2>/dev/null | grep -qi "ok"; then
        log_error "API health check failed"
        all_ok=false
    else
        print_success "API health endpoint OK"
    fi
    
    # Check API products endpoint
    if ! curl -s --max-time 5 "$API_URL/api/products" 2>/dev/null | grep -q "\["; then
        echo -e "${YELLOW}⚠ Products endpoint not ready yet (may initialize on first request)${NC}"
    else
        print_success "Products endpoint OK"
    fi
    
    # Check web frontend
    if ! curl -s --max-time 5 "$WEB_URL" 2>/dev/null | grep -qi "html\|root"; then
        log_error "Web frontend check failed"
        all_ok=false
    else
        print_success "Web frontend OK"
    fi
    
    if [ "$all_ok" = false ]; then
        return 1
    fi
    
    print_success "All endpoints verified"
    return 0
}

# =============================================================================
# QR Code Generation
# =============================================================================

generate_qr_codes() {
    print_step "Generating QR codes for mobile access..."
    
    local qr_dir="$PROJECT_ROOT/logs/qr"
    mkdir -p "$qr_dir"
    
    # Check if qrencode is available
    if command -v qrencode &>/dev/null; then
        # Generate QR for Web
        qrencode -o "$qr_dir/web-qr.png" "$WEB_URL" 2>/dev/null
        print_success "Web QR code: $qr_dir/web-qr.png"
        
        # Generate QR for API
        qrencode -o "$qr_dir/api-qr.png" "$API_URL" 2>/dev/null
        print_success "API QR code: $qr_dir/api-qr.png"
        
        # Generate combined QR with both URLs
        local combined_info="PC Shop Management System
Web: $WEB_URL
API: $API_URL
Login: admin@pcshop.com / admin123"
        qrencode -o "$qr_dir/combined-qr.png" "$combined_info" 2>/dev/null
        print_success "Combined QR code: $qr_dir/combined-qr.png"
    else
        print_info "qrencode not installed. Install with: sudo pacman -S qrencode"
        print_info "Web URL: $WEB_URL"
        print_info "API URL: $API_URL"
    fi
}

# =============================================================================
# Browser Opening
# =============================================================================

open_browser() {
    if [ "$NO_BROWSER" = true ]; then
        print_info "Skipping browser open (--no-browser)"
        return 0
    fi
    
    print_step "Opening web browser..."
    sleep 2
    
    local browser_opened=false
    
    if command -v google-chrome &>/dev/null; then
        google-chrome "$WEB_URL" &>/dev/null &
        print_success "Opened Google Chrome"
        browser_opened=true
    elif command -v chromium &>/dev/null; then
        chromium "$WEB_URL" &>/dev/null &
        print_success "Opened Chromium"
        browser_opened=true
    elif command -v firefox &>/dev/null; then
        firefox "$WEB_URL" &>/dev/null &
        print_success "Opened Firefox"
        browser_opened=true
    elif command -v xdg-open &>/dev/null; then
        xdg-open "$WEB_URL" &>/dev/null &
        print_success "Opened default browser"
        browser_opened=true
    fi
    
    if [ "$browser_opened" = false ]; then
        print_info "Please open $WEB_URL in your browser"
    fi
}

# =============================================================================
# Log Functions
# =============================================================================

show_api_logs() {
    local lines=${1:-30}
    if [ -f "$LOGS_DIR/api.log" ]; then
        echo -e "${YELLOW}Last $lines lines of API logs:${NC}"
        tail -"$lines" "$LOGS_DIR/api.log"
    else
        echo -e "${YELLOW}API log file not found${NC}"
    fi
}

show_web_logs() {
    local lines=${1:-30}
    if [ -f "$LOGS_DIR/web.log" ]; then
        echo -e "${YELLOW}Last $lines lines of Web logs:${NC}"
        tail -"$lines" "$LOGS_DIR/web.log"
    else
        echo -e "${YELLOW}Web log file not found${NC}"
    fi
}

# =============================================================================
# Cleanup Handler
# =============================================================================

cleanup() {
    echo -e "${YELLOW}Cleaning up...${NC}"
    
    # Remove lock file
    rm -f "$LOCKFILE"
    
    echo -e "${GREEN}Cleanup complete.${NC}"
}

trap cleanup EXIT INT TERM

# =============================================================================
# Main Script
# =============================================================================

print_header
play_sound startup

# Create directories
mkdir -p "$LOGS_DIR"
mkdir -p "$PID_DIR"
mkdir -p "$DB_PATH"

# Create lock file and check for existing instances
print_step "Checking for existing instances..."
check_lock_file
echo $$ > "$LOCKFILE"
print_success "Lock file created: $LOCKFILE"

# System checks
check_dependencies
check_system_resources

# Kill any existing processes
kill_existing_processes

# Install dependencies if needed
if [ "$SKIP_DEPS" = false ]; then
    install_dependencies
else
    print_info "Skipping dependency check (--skip-deps)"
fi

# Database operations
run_database_migration
seed_database

# Start API Server in background
print_step "Starting API Server..."
cd "$API_PATH"

# Clear old log file
> "$LOGS_DIR/api.log"

# Start API with proper error handling
npm run dev >> "$LOGS_DIR/api.log" 2>&1 &
API_DAEMON_PID=$!
sleep 2

# Try to find the actual node child
API_NODE_PID=$(pgrep -f "nest.*start" | head -n 1)
if [ -n "$API_NODE_PID" ]; then
    API_PID=$API_NODE_PID
else
    API_PID=$API_DAEMON_PID
fi
echo $API_PID > "$API_PID_FILE"
print_success "API Server started (PID: $API_PID)"

# Wait for API to be ready
if ! wait_for_api 60; then
    print_error "API startup failed. Checking logs..."
    show_api_logs 50
    play_sound error
    exit 1
fi

# Start Web Server in background
print_step "Starting Web Server..."
cd "$WEB_PATH"

# Clear old log file
> "$LOGS_DIR/web.log"

# Start Web with proper error handling
npm run dev >> "$LOGS_DIR/web.log" 2>&1 &
WEB_DAEMON_PID=$!
sleep 2

# Try to find the actual node child
WEB_NODE_PID=$(pgrep -f "vite" | head -n 1)
if [ -n "$WEB_NODE_PID" ]; then
    WEB_PID=$WEB_NODE_PID
else
    WEB_PID=$WEB_DAEMON_PID
fi
echo $WEB_PID > "$WEB_PID_FILE"
print_success "Web Server started (PID: $WEB_PID)"

# Wait for Web to be ready
if ! wait_for_web 60; then
    print_error "Web startup failed. Checking logs..."
    show_web_logs 50
    play_sound error
    exit 1
fi

# Verify all endpoints are working
print_step "Running endpoint verification..."
if ! verify_endpoints; then
    print_error "Endpoint verification failed. Checking logs..."
    echo ""
    show_api_logs 30
    echo ""
    show_web_logs 30
    play_sound error
    exit 1
fi

# Generate QR codes
generate_qr_codes

# Open browser
open_browser

# Wait a moment for browser to open
sleep 2

play_sound success

# =============================================================================
# Summary
# =============================================================================

echo ""
echo -e "${GREEN}╔══════════════════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║${NC}  ${BLUE}✅ All Servers Started Successfully!${NC}                  ${GREEN}║${NC}"
echo -e "${GREEN}╚══════════════════════════════════════════════════════════╝${NC}"
echo ""
echo -e "${BLUE}📋 Access Points:${NC}"
echo -e "   Web App:     ${GREEN}$WEB_URL${NC}"
echo -e "   API:         ${GREEN}$API_URL${NC}"
echo -e "   API Docs:    ${GREEN}$API_URL/api/docs${NC}"
echo ""
echo -e "${BLUE}🔐 Default Login:${NC}"
echo -e "   Email:    ${YELLOW}admin@pcshop.com${NC}"
echo -e "   Password: ${YELLOW}admin123${NC}"
echo ""
echo -e "${BLUE}📱 Mobile Access:${NC}"
echo -e "   Scan QR code in: ${CYAN}$PROJECT_ROOT/logs/qr/${NC}"
echo ""
echo -e "${BLUE}📝 Process Info:${NC}"
echo -e "   API PID:   ${GREEN}$API_PID${NC} (stored in $API_PID_FILE)"
echo -e "   Web PID:   ${GREEN}$WEB_PID${NC} (stored in $WEB_PID_FILE)"
echo ""
echo -e "${BLUE}📁 Log Files:${NC}"
echo -e "   API Logs:  $LOGS_DIR/api.log"
echo -e "   Web Logs:  $LOGS_DIR/web.log"
echo ""
echo -e "${BLUE}💻 System Resources:${NC}"
mem_info=$(free -m | grep "Mem:")
mem_used=$(echo "$mem_info" | awk '{print $3}')
mem_total=$(echo "$mem_info" | awk '{print $2}')
echo -e "   Memory:    ${mem_used}MB / ${mem_total}MB"
cpu_usage=$(top -bn1 | grep "Cpu(s)" | awk '{print $2}' | cut -d'%' -f1 2>/dev/null || echo "N/A")
echo -e "   CPU Load:  ${cpu_usage}%"
echo ""
echo -e "${YELLOW}To view logs in real-time:${NC}"
echo -e "   tail -f $LOGS_DIR/api.log"
echo -e "   tail -f $LOGS_DIR/web.log"
echo ""
echo -e "${YELLOW}To stop servers:${NC}"
echo -e "   ./stop.sh"
echo -e "   or: pkill -f 'nest.*start' && pkill -f 'vite'"
echo ""
echo -e "${GREEN}Happy coding! 🚀${NC}"
echo ""

# =============================================================================
# Keep Servers Running
# =============================================================================

echo -e "${CYAN}ℹ Servers are running in background${NC}"
echo -e "${CYAN}ℹ Use ./stop.sh to stop them${NC}"
echo -e "${CYAN}ℹ View logs: tail -f $LOGS_DIR/api.log${NC}"
echo -e "${CYAN}ℹ Check status: ./status.sh${NC}"
echo -e "${CYAN}ℹ Control panel: python3 pcshop-control.py${NC}"
echo ""

# Remove the cleanup trap so servers keep running
trap - EXIT INT TERM

sleep 3

exit 0
