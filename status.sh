#!/bin/bash

# =============================================================================
# PC Shop Management System - Comprehensive Status Script
# =============================================================================
# Shows detailed status of all servers, resources, and system information
# Features: Color-coded output, JSON/HTML export, real-time metrics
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
PID_DIR="/tmp/pcshop"
API_PID_FILE="$PID_DIR/api.pid"
WEB_PID_FILE="$PID_DIR/web.pid"
DB_PATH="$PROJECT_ROOT/apps/api/data"

# =============================================================================
# Helper Functions
# =============================================================================

print_header() {
    echo ""
    echo -e "${BLUE}╔══════════════════════════════════════════════════════════╗${NC}"
    echo -e "${BLUE}║${NC}  ${GREEN}PC Shop Management System - Status${NC}               ${BLUE}║${NC}"
    echo -e "${BLUE}╚══════════════════════════════════════════════════════════╝${NC}"
    echo ""
}

print_section() {
    echo ""
    echo -e "${CYAN}─────────────────────────────────────────────────────────────${NC}"
    echo -e "${CYAN} $1${NC}"
    echo -e "${CYAN}─────────────────────────────────────────────────────────────${NC}"
}

print_status() {
    local name=$1
    local status=$2
    local extra=$3
    
    if [ "$status" = "OK" ] || [ "$status" = "RUNNING" ] || [ "$status" = "YES" ]; then
        echo -e "  ${GREEN}✓${NC} $name: ${GREEN}$status${NC}${extra:+ - $extra}"
    elif [ "$status" = "ERROR" ] || [ "$status" = "FAILED" ] || [ "$status" = "NO" ]; then
        echo -e "  ${RED}✗${NC} $name: ${RED}$status${NC}${extra:+ - $extra}"
    else
        echo -e "  ${YELLOW}⚠${NC} $name: ${YELLOW}$status${NC}${extra:+ - $extra}"
    fi
}

print_info() {
    echo -e "  ${CYAN}ℹ${NC} $1"
}

# =============================================================================
# Status Check Functions
# =============================================================================

check_process_by_pid() {
    local pid_file=$1
    if [ -f "$pid_file" ]; then
        local pid=$(cat "$pid_file" 2>/dev/null)
        if [ -n "$pid" ] && kill -0 "$pid" 2>/dev/null; then
            echo "$pid"
            return 0
        fi
    fi
    echo ""
    return 1
}

check_port() {
    local port=$1
    if lsof -ti:$port >/dev/null 2>&1; then
        local pid=$(lsof -ti:$port | head -1)
        echo "RUNNING:$pid"
        return 0
    fi
    echo "STOPPED"
    return 1
}

check_url() {
    local url=$1
    local timeout=${2:-3}
    if curl -s --max-time "$timeout" "$url" >/dev/null 2>&1; then
        echo "OK"
        return 0
    fi
    echo "FAILED"
    return 1
}

get_process_memory() {
    local pid=$1
    if [ -n "$pid" ] && kill -0 "$pid" 2>/dev/null; then
        local mem=$(ps -o rss= -p "$pid" 2>/dev/null | tr -d ' ')
        if [ -n "$mem" ]; then
            echo "$((mem / 1024)) MB"
            return 0
        fi
    fi
    echo "N/A"
}

get_process_cpu() {
    local pid=$1
    if [ -n "$pid" ] && kill -0 "$pid" 2>/dev/null; then
        local cpu=$(ps -o %cpu= -p "$pid" 2>/dev/null | tr -d ' ')
        if [ -n "$cpu" ]; then
            echo "${cpu}%"
            return 0
        fi
    fi
    echo "N/A"
}

get_process_uptime() {
    local pid=$1
    if [ -n "$pid" ] && kill -0 "$pid" 2>/dev/null; then
        local etime=$(ps -o etime= -p "$pid" 2>/dev/null | tr -d ' ')
        if [ -n "$etime" ]; then
            echo "$etime"
            return 0
        fi
    fi
    echo "N/A"
}

# =============================================================================
# Main Status Checks
# =============================================================================

check_api_server() {
    print_section "API Server (Port 3001)"
    
    local api_pid=$(check_process_by_pid "$API_PID_FILE")
    local port_status=$(check_port 3001)
    local health_status=$(check_url "$API_URL/health")
    
    if [ -n "$api_pid" ]; then
        print_status "Process" "RUNNING" "PID: $api_pid"
        print_status "Memory" "$(get_process_memory $api_pid)"
        print_status "CPU" "$(get_process_cpu $api_pid)"
        print_status "Uptime" "$(get_process_uptime $api_pid)"
    else
        print_status "Process" "STOPPED"
    fi
    
    if [[ "$port_status" == RUNNING:* ]]; then
        local port_pid=${port_status#RUNNING:}
        print_status "Port 3001" "RUNNING" "PID: $port_pid"
    else
        print_status "Port 3001" "FREE"
    fi
    
    print_status "Health Endpoint" "$health_status" "$API_URL/health"
    
    # Check API specific endpoints
    if [ "$health_status" = "OK" ]; then
        local products_status=$(check_url "$API_URL/api/products")
        print_status "Products API" "$products_status" "$API_URL/api/products"
    fi
}

check_web_server() {
    print_section "Web Server (Port 3000)"
    
    local web_pid=$(check_process_by_pid "$WEB_PID_FILE")
    local port_status=$(check_port 3000)
    local web_status=$(check_url "$WEB_URL")
    
    if [ -n "$web_pid" ]; then
        print_status "Process" "RUNNING" "PID: $web_pid"
        print_status "Memory" "$(get_process_memory $web_pid)"
        print_status "CPU" "$(get_process_cpu $web_pid)"
        print_status "Uptime" "$(get_process_uptime $web_pid)"
    else
        print_status "Process" "STOPPED"
    fi
    
    if [[ "$port_status" == RUNNING:* ]]; then
        local port_pid=${port_status#RUNNING:}
        print_status "Port 3000" "RUNNING" "PID: $port_pid"
    else
        print_status "Port 3000" "FREE"
    fi
    
    print_status "Web Frontend" "$web_status" "$WEB_URL"
}

check_database() {
    print_section "Database Status"
    
    # Check for SQLite database
    local db_file="$DB_PATH/pcshop.db"
    if [ -f "$db_file" ]; then
        local db_size=$(du -h "$db_file" 2>/dev/null | cut -f1)
        print_status "Database File" "EXISTS" "$db_file"
        print_status "Database Size" "$db_size"
        
        # Try to get table count if sqlite3 is available
        if command -v sqlite3 &>/dev/null; then
            local table_count=$(sqlite3 "$db_file" "SELECT COUNT(*) FROM sqlite_master WHERE type='table';" 2>/dev/null || echo "0")
            print_status "Tables" "$table_count"
        fi
    else
        # Check for other database types
        if [ -d "$DB_PATH" ]; then
            print_status "Database Directory" "EXISTS" "$DB_PATH"
            local file_count=$(find "$DB_PATH" -type f 2>/dev/null | wc -l)
            print_status "Database Files" "$file_count"
        else
            print_status "Database" "NOT FOUND"
        fi
    fi
}

check_system_resources() {
    print_section "System Resources"
    
    # CPU Usage
    local cpu_usage=$(top -bn1 | grep "Cpu(s)" | awk '{print $2}' | cut -d'%' -f1 2>/dev/null || echo "N/A")
    if [ "$cpu_usage" != "N/A" ]; then
        cpu_usage=$(printf "%.1f" "$cpu_usage" 2>/dev/null || echo "$cpu_usage")
    fi
    print_status "CPU Usage" "${cpu_usage}%"
    
    # Memory Usage
    local mem_info=$(free -m | grep "Mem:")
    local mem_total=$(echo "$mem_info" | awk '{print $2}')
    local mem_used=$(echo "$mem_info" | awk '{print $3}')
    local mem_percent=$((mem_used * 100 / mem_total))
    print_status "Memory" "${mem_used}MB / ${mem_total}MB (${mem_percent}%)"
    
    # Disk Usage
    local disk_info=$(df -h "$PROJECT_ROOT" | tail -1)
    local disk_used=$(echo "$disk_info" | awk '{print $3}')
    local disk_total=$(echo "$disk_info" | awk '{print $2}')
    local disk_percent=$(echo "$disk_info" | awk '{print $5}' | tr -d '%')
    print_status "Disk" "${disk_used} / ${disk_total} (${disk_percent}%)"
    
    # Load Average
    local load_avg=$(cat /proc/loadavg 2>/dev/null | awk '{print $1, $2, $3}')
    if [ -n "$load_avg" ]; then
        print_info "Load Average: $load_avg"
    fi
}

check_project_info() {
    print_section "Project Information"
    
    # Node.js version
    if command -v node &>/dev/null; then
        local node_version=$(node --version)
        print_status "Node.js" "$node_version"
    else
        print_status "Node.js" "NOT INSTALLED"
    fi
    
    # npm version
    if command -v npm &>/dev/null; then
        local npm_version=$(npm --version)
        print_status "npm" "$npm_version"
    else
        print_status "npm" "NOT INSTALLED"
    fi
    
    # Project path
    print_status "Project Root" "EXISTS" "$PROJECT_ROOT"
    
    # Check if dependencies are installed
    if [ -d "$API_PATH/node_modules" ]; then
        local api_modules=$(find "$API_PATH/node_modules" -maxdepth 1 -type d | wc -l)
        print_status "API Dependencies" "INSTALLED" "$((api_modules - 1)) packages"
    else
        print_status "API Dependencies" "NOT INSTALLED"
    fi
    
    if [ -d "$WEB_PATH/node_modules" ]; then
        local web_modules=$(find "$WEB_PATH/node_modules" -maxdepth 1 -type d | wc -l)
        print_status "Web Dependencies" "INSTALLED" "$((web_modules - 1)) packages"
    else
        print_status "Web Dependencies" "NOT INSTALLED"
    fi
    
    # Count features
    if [ -d "$PROJECT_ROOT/apps/api/src" ]; then
        local module_count=$(find "$PROJECT_ROOT/apps/api/src" -name "*.module.ts" 2>/dev/null | wc -l)
        print_status "API Modules" "$module_count"
    fi
    
    if [ -d "$PROJECT_ROOT/apps/web/src" ]; then
        local component_count=$(find "$PROJECT_ROOT/apps/web/src" -name "*.vue" 2>/dev/null | wc -l)
        print_status "Vue Components" "$component_count"
    fi
}

check_logs() {
    print_section "Log Files"
    
    if [ -f "$LOGS_DIR/api.log" ]; then
        local api_log_size=$(du -h "$LOGS_DIR/api.log" 2>/dev/null | cut -f1)
        local api_log_lines=$(wc -l < "$LOGS_DIR/api.log" 2>/dev/null)
        print_status "API Log" "$api_log_lines lines" "$api_log_size"
    else
        print_status "API Log" "NOT FOUND"
    fi
    
    if [ -f "$LOGS_DIR/web.log" ]; then
        local web_log_size=$(du -h "$LOGS_DIR/web.log" 2>/dev/null | cut -f1)
        local web_log_lines=$(wc -l < "$LOGS_DIR/web.log" 2>/dev/null)
        print_status "Web Log" "$web_log_lines lines" "$web_log_size"
    else
        print_status "Web Log" "NOT FOUND"
    fi
    
    # Recent errors
    if [ -f "$LOGS_DIR/api.log" ]; then
        local error_count=$(grep -c -i "error\|exception" "$LOGS_DIR/api.log" 2>/dev/null || echo "0")
        if [ "$error_count" -gt 0 ]; then
            print_info "API Errors in log: $error_count"
        fi
    fi
}

# =============================================================================
# Export Functions
# =============================================================================

export_json() {
    local output_file="${1:-$PROJECT_ROOT/status-$(date +%Y%m%d-%H%M%S).json}"
    
    local api_pid=$(check_process_by_pid "$API_PID_FILE" || echo "")
    local web_pid=$(check_process_by_pid "$WEB_PID_FILE" || echo "")
    local api_port_status=$(check_port 3001 || echo "STOPPED")
    local web_port_status=$(check_port 3000 || echo "STOPPED")
    
    cat > "$output_file" << EOF
{
  "timestamp": "$(date -Iseconds)",
  "servers": {
    "api": {
      "pid": ${api_pid:-null},
      "port": 3001,
      "status": "$([[ "$api_port_status" == RUNNING:* ]] && echo "running" || echo "stopped")",
      "health": "$(check_url "$API_URL/health" || echo "unknown")"
    },
    "web": {
      "pid": ${web_pid:-null},
      "port": 3000,
      "status": "$([[ "$web_port_status" == RUNNING:* ]] && echo "running" || echo "stopped")",
      "health": "$(check_url "$WEB_URL" || echo "unknown")"
    }
  },
  "project": {
    "root": "$PROJECT_ROOT",
    "node_version": "$(node --version 2>/dev/null || echo "unknown")",
    "npm_version": "$(npm --version 2>/dev/null || echo "unknown")"
  }
}
EOF
    
    print_success "Status exported to: $output_file"
}

export_html() {
    local output_file="${1:-$PROJECT_ROOT/status-$(date +%Y%m%d-%H%M%S).html}"
    
    cat > "$output_file" << 'HTMLHEADER'
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>PC Shop Management System - Status</title>
    <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 40px; background: #1a1a2e; color: #eee; }
        h1 { color: #00d9ff; text-align: center; }
        .section { background: #16213e; margin: 20px 0; padding: 20px; border-radius: 8px; }
        .section h2 { color: #0f3460; background: #00d9ff; padding: 10px; border-radius: 4px; margin-top: 0; }
        .status { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #0f3460; }
        .status:last-child { border-bottom: none; }
        .status-label { color: #aaa; }
        .status-value { font-weight: bold; }
        .ok { color: #00ff88; }
        .error { color: #ff4757; }
        .warning { color: #ffa502; }
        .timestamp { text-align: center; color: #666; margin-top: 30px; }
    </style>
</head>
<body>
    <h1>🖥️ PC Shop Management System - Status</h1>
HTMLHEADER

    # Add sections to HTML
    echo "    <div class=\"section\"><h2>API Server</h2>" >> "$output_file"
    echo "        <div class=\"status\"><span class=\"status-label\">Status:</span><span class=\"status-value $( [[ "$(check_url "$API_URL/health")" == "OK" ]] && echo "ok" || echo "error" )\">$(check_url "$API_URL/health")</span></div>" >> "$output_file"
    echo "        <div class=\"status\"><span class=\"status-label\">URL:</span><span class=\"status-value\">$API_URL</span></div>" >> "$output_file"
    echo "    </div>" >> "$output_file"
    
    echo "    <div class=\"section\"><h2>Web Server</h2>" >> "$output_file"
    echo "        <div class=\"status\"><span class=\"status-label\">Status:</span><span class=\"status-value $( [[ "$(check_url "$WEB_URL")" == "OK" ]] && echo "ok" || echo "error" )\">$(check_url "$WEB_URL")</span></div>" >> "$output_file"
    echo "        <div class=\"status\"><span class=\"status-label\">URL:</span><span class=\"status-value\">$WEB_URL</span></div>" >> "$output_file"
    echo "    </div>" >> "$output_file"
    
    echo "    <div class=\"section\"><h2>System Resources</h2>" >> "$output_file"
    echo "        <div class=\"status\"><span class=\"status-label\">CPU:</span><span class=\"status-value\">${cpu_usage}%</span></div>" >> "$output_file"
    echo "        <div class=\"status\"><span class=\"status-label\">Memory:</span><span class=\"status-value\">${mem_used}MB / ${mem_total}MB</span></div>" >> "$output_file"
    echo "        <div class=\"status\"><span class=\"status-label\">Disk:</span><span class=\"status-value\">${disk_used} / ${disk_total}</span></div>" >> "$output_file"
    echo "    </div>" >> "$output_file"
    
    echo "    <p class=\"timestamp\">Generated: $(date)</p>" >> "$output_file"
    echo "</body></html>" >> "$output_file"
    
    print_success "Status exported to: $output_file"
}

# =============================================================================
# Main Script
# =============================================================================

# Parse arguments
EXPORT_FORMAT=""
EXPORT_FILE=""

while [[ $# -gt 0 ]]; do
    case $1 in
        --json)
            EXPORT_FORMAT="json"
            shift
            ;;
        --html)
            EXPORT_FORMAT="html"
            shift
            ;;
        --output)
            EXPORT_FILE="$2"
            shift 2
            ;;
        --help|-h)
            echo "Usage: $0 [OPTIONS]"
            echo ""
            echo "Options:"
            echo "  --json     Export status as JSON"
            echo "  --html     Export status as HTML"
            echo "  --output   Specify output file (default: status-TIMESTAMP.json/html)"
            echo "  --help     Show this help message"
            exit 0
            ;;
        *)
            echo "Unknown option: $1"
            exit 1
            ;;
    esac
done

print_header

# Run all checks
check_api_server
check_web_server
check_database
check_system_resources
check_project_info
check_logs

# Summary
print_section "Summary"

api_health=$(check_url "$API_URL/health" 2>/dev/null || echo "FAILED")
web_health=$(check_url "$WEB_URL" 2>/dev/null || echo "FAILED")

if [ "$api_health" = "OK" ] && [ "$web_health" = "OK" ]; then
    echo -e "  ${GREEN}╭────────────────────────────────────────────────────────────╮${NC}"
    echo -e "  ${GREEN}│${NC}  ${GREEN}✓ ALL SYSTEMS OPERATIONAL${NC}                              ${GREEN}│${NC}"
    echo -e "  ${GREEN}╰────────────────────────────────────────────────────────────╯${NC}"
elif [ "$api_health" = "OK" ] || [ "$web_health" = "OK" ]; then
    echo -e "  ${YELLOW}╭────────────────────────────────────────────────────────────╮${NC}"
    echo -e "  ${YELLOW}│${NC}  ${YELLOW}⚠ PARTIAL SERVICE - Some components down${NC}              ${YELLOW}│${NC}"
    echo -e "  ${YELLOW}╰────────────────────────────────────────────────────────────╯${NC}"
else
    echo -e "  ${RED}╭────────────────────────────────────────────────────────────╮${NC}"
    echo -e "  ${RED}│${NC}  ${RED}✗ SERVICE DOWN - All components offline${NC}                 ${RED}│${NC}"
    echo -e "  ${RED}╰────────────────────────────────────────────────────────────╯${NC}"
fi

# Export if requested
if [ -n "$EXPORT_FORMAT" ]; then
    print_section "Export"
    if [ "$EXPORT_FORMAT" = "json" ]; then
        export_json "$EXPORT_FILE"
    elif [ "$EXPORT_FORMAT" = "html" ]; then
        export_html "$EXPORT_FILE"
    fi
fi

echo ""
echo -e "${CYAN}Quick Actions:${NC}"
echo -e "  Start:  ${GREEN}./run.sh${NC}"
echo -e "  Stop:   ${RED}./stop.sh${NC}"
echo -e "  Restart:${YELLOW}./restart.sh${NC}"
echo -e "  Control:${MAGENTA}python3 pcshop-control.py${NC}"
echo ""
