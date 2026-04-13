#!/usr/bin/env python3
# -*- coding: utf-8 -*-

"""
PC Shop Management System - Control Center
==========================================
A comprehensive Terminal UI for managing the PC Shop Management System.

Features:
- Real-time server status monitoring
- Quick actions (Start, Stop, Restart)
- Log viewer with search
- Database management
- System information
- Settings configuration
- Export reports

Requirements:
    pip install rich blessed

Usage:
    python3 pcshop-control.py
"""

import os
import sys
import subprocess
import json
import time
import signal
import socket
from datetime import datetime
from pathlib import Path
from typing import Optional, List, Dict, Any
from dataclasses import dataclass, field

# Try to import rich, provide fallback if not available
try:
    from rich.console import Console
    from rich.panel import Panel
    from rich.table import Table
    from rich.text import Text
    from rich.live import Live
    from rich.layout import Layout
    from rich.style import Style
    from rich import box
    from rich.progress import Progress, SpinnerColumn, TextColumn, BarColumn
    from rich.prompt import Prompt, Confirm
    from rich.menu import Menu
    from rich.align import Align
    from rich.columns import Columns
    from rich.syntax import Syntax
    RICH_AVAILABLE = True
except ImportError:
    RICH_AVAILABLE = False
    print("Error: 'rich' library not installed.")
    print("Install with: pip install rich")
    sys.exit(1)

# Try to import blessed for keyboard handling
try:
    from blessed import Terminal
    BLESSED_AVAILABLE = True
except ImportError:
    BLESSED_AVAILABLE = False


# =============================================================================
# Configuration
# =============================================================================

@dataclass
class Config:
    """Application configuration"""
    PROJECT_ROOT: str = "/home/thedevil/PC_Shop_Management_System"
    API_PATH: str = ""
    WEB_PATH: str = ""
    LOGS_DIR: str = ""
    BACKUP_DIR: str = ""
    STATE_DIR: str = ""
    PID_DIR: str = "/tmp/pcshop"
    WEB_URL: str = "http://localhost:3000"
    API_URL: str = "http://localhost:3001"
    API_PID_FILE: str = ""
    WEB_PID_FILE: str = ""
    REFRESH_INTERVAL: float = 2.0
    AUTO_REFRESH: bool = True
    
    def __post_init__(self):
        self.API_PATH = os.path.join(self.PROJECT_ROOT, "apps", "api")
        self.WEB_PATH = os.path.join(self.PROJECT_ROOT, "apps", "web")
        self.LOGS_DIR = os.path.join(self.PROJECT_ROOT, "logs")
        self.BACKUP_DIR = os.path.join(self.PROJECT_ROOT, "backups")
        self.STATE_DIR = os.path.join(self.PROJECT_ROOT, ".state")
        self.API_PID_FILE = os.path.join(self.PID_DIR, "api.pid")
        self.WEB_PID_FILE = os.path.join(self.PID_DIR, "web.pid")


# =============================================================================
# System Utilities
# =============================================================================

class SystemUtils:
    """Utility functions for system operations"""
    
    @staticmethod
    def check_port(port: int) -> bool:
        """Check if a port is in use"""
        try:
            sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
            sock.settimeout(1)
            result = sock.connect_ex(('127.0.0.1', port))
            sock.close()
            return result == 0
        except Exception:
            return False
    
    @staticmethod
    def get_port_pid(port: int) -> Optional[int]:
        """Get PID of process using a port"""
        try:
            result = subprocess.run(
                ['lsof', '-ti', f':{port}'],
                capture_output=True,
                text=True,
                timeout=5
            )
            if result.stdout.strip():
                return int(result.stdout.strip().split('\n')[0])
        except Exception:
            pass
        return None
    
    @staticmethod
    def check_process(pid: int) -> bool:
        """Check if a process is running"""
        try:
            os.kill(pid, 0)
            return True
        except (OSError, ProcessLookupError):
            return False
    
    @staticmethod
    def read_pid_file(filepath: str) -> Optional[int]:
        """Read PID from file"""
        try:
            if os.path.exists(filepath):
                with open(filepath, 'r') as f:
                    return int(f.read().strip())
        except Exception:
            pass
        return None
    
    @staticmethod
    def get_process_memory(pid: int) -> str:
        """Get memory usage of a process"""
        try:
            result = subprocess.run(
                ['ps', '-o', 'rss=', '-p', str(pid)],
                capture_output=True,
                text=True,
                timeout=5
            )
            if result.stdout.strip():
                rss = int(result.stdout.strip())
                return f"{rss // 1024} MB"
        except Exception:
            pass
        return "N/A"
    
    @staticmethod
    def get_process_cpu(pid: int) -> str:
        """Get CPU usage of a process"""
        try:
            result = subprocess.run(
                ['ps', '-o', '%cpu=', '-p', str(pid)],
                capture_output=True,
                text=True,
                timeout=5
            )
            if result.stdout.strip():
                return f"{result.stdout.strip()}%"
        except Exception:
            pass
        return "N/A"
    
    @staticmethod
    def get_process_uptime(pid: int) -> str:
        """Get uptime of a process"""
        try:
            result = subprocess.run(
                ['ps', '-o', 'etime=', '-p', str(pid)],
                capture_output=True,
                text=True,
                timeout=5
            )
            if result.stdout.strip():
                return result.stdout.strip()
        except Exception:
            pass
        return "N/A"
    
    @staticmethod
    def check_url(url: str, timeout: int = 3) -> bool:
        """Check if a URL is accessible"""
        try:
            result = subprocess.run(
                ['curl', '-s', '--max-time', str(timeout), url],
                capture_output=True,
                timeout=timeout + 2
            )
            return result.returncode == 0 and len(result.stdout) > 0
        except Exception:
            return False
    
    @staticmethod
    def get_system_resources() -> Dict[str, Any]:
        """Get system resource usage"""
        resources = {
            'cpu': 'N/A',
            'memory': 'N/A',
            'memory_percent': 'N/A',
            'disk': 'N/A',
            'disk_percent': 'N/A',
            'load_avg': 'N/A'
        }
        
        try:
            # CPU and Memory
            result = subprocess.run(['free', '-m'], capture_output=True, text=True, timeout=5)
            if result.returncode == 0:
                lines = result.stdout.split('\n')
                for line in lines:
                    if line.startswith('Mem:'):
                        parts = line.split()
                        total = int(parts[1])
                        used = int(parts[2])
                        resources['memory'] = f"{used}MB / {total}MB"
                        resources['memory_percent'] = f"{(used * 100) // total}%"
                        break
            
            # Disk
            result = subprocess.run(
                ['df', '-h', '/'],
                capture_output=True,
                text=True,
                timeout=5
            )
            if result.returncode == 0:
                lines = result.stdout.split('\n')
                if len(lines) > 1:
                    parts = lines[1].split()
                    resources['disk'] = f"{parts[2]} / {parts[1]}"
                    resources['disk_percent'] = parts[4]
            
            # Load Average
            try:
                with open('/proc/loadavg', 'r') as f:
                    load = f.read().split()[:3]
                    resources['load_avg'] = ' '.join(load)
            except Exception:
                pass
            
            # CPU Usage (from top)
            result = subprocess.run(
                ['top', '-bn1'],
                capture_output=True,
                text=True,
                timeout=5
            )
            if result.returncode == 0:
                for line in result.stdout.split('\n'):
                    if 'Cpu(s)' in line:
                        cpu = line.split(',')[0].split(':')[1].strip().split()[0]
                        resources['cpu'] = f"{cpu}%"
                        break
        except Exception:
            pass
        
        return resources
    
    @staticmethod
    def run_command(command: List[str], cwd: Optional[str] = None) -> tuple:
        """Run a shell command and return result"""
        try:
            result = subprocess.run(
                command,
                cwd=cwd,
                capture_output=True,
                text=True,
                timeout=300
            )
            return result.returncode, result.stdout, result.stderr
        except subprocess.TimeoutExpired:
            return -1, "", "Command timed out"
        except Exception as e:
            return -1, "", str(e)


# =============================================================================
# Server Status
# =============================================================================

@dataclass
class ServerStatus:
    """Server status information"""
    name: str
    port: int
    is_running: bool = False
    pid: Optional[int] = None
    pid_file: Optional[int] = None
    memory: str = "N/A"
    cpu: str = "N/A"
    uptime: str = "N/A"
    health: str = "unknown"
    
    def update(self, config: Config):
        """Update status information"""
        # Check PID file
        if self.name == "API":
            pid_file = config.API_PID_FILE
        else:
            pid_file = config.WEB_PID_FILE
        
        self.pid_file = SystemUtils.read_pid_file(pid_file)
        
        # Check if process is running
        if self.pid_file and SystemUtils.check_process(self.pid_file):
            self.pid = self.pid_file
            self.is_running = True
            self.memory = SystemUtils.get_process_memory(self.pid)
            self.cpu = SystemUtils.get_process_cpu(self.pid)
            self.uptime = SystemUtils.get_process_uptime(self.pid)
        else:
            # Check by port
            port_pid = SystemUtils.get_port_pid(self.port)
            if port_pid:
                self.pid = port_pid
                self.is_running = True
                self.memory = SystemUtils.get_process_memory(self.pid)
                self.cpu = SystemUtils.get_process_cpu(self.pid)
                self.uptime = SystemUtils.get_process_uptime(self.pid)
            else:
                self.is_running = False
                self.pid = None
        
        # Check health
        if self.is_running:
            url = config.API_URL if self.name == "API" else config.WEB_URL
            if self.name == "API":
                url += "/health"
            if SystemUtils.check_url(url):
                self.health = "healthy"
            else:
                self.health = "unhealthy"
        else:
            self.health = "stopped"


# =============================================================================
# UI Components
# =============================================================================

class UIComponents:
    """Reusable UI components"""
    
    @staticmethod
    def create_header(console: Console) -> Panel:
        """Create header panel"""
        title = Text()
        title.append("🖥️  PC Shop Management System", style="bold cyan")
        title.append("\nControl Center", style="dim")
        
        return Panel(
            Align.center(title),
            style="bold white on blue",
            padding=(1, 2)
        )
    
    @staticmethod
    def create_server_status_panel(api_status: ServerStatus, web_status: ServerStatus) -> Panel:
        """Create server status panel"""
        table = Table(show_header=False, box=box.SIMPLE, padding=(0, 2))
        table.add_column("Server", style="bold")
        table.add_column("Status")
        table.add_column("Port")
        table.add_column("PID")
        table.add_column("Memory")
        table.add_column("CPU")
        
        for status in [api_status, web_status]:
            status_style = "green" if status.is_running else "red"
            status_icon = "✓" if status.is_running else "✗"
            health_icon = "🟢" if status.health == "healthy" else "🔴" if status.health == "unhealthy" else "⚪"
            
            table.add_row(
                f"{status.name}",
                f"[{status_style}]{status_icon} {status.health}[/{status_style}]",
                f"{status.port}",
                f"{status.pid or '-'}",
                f"{status.memory}",
                f"{status.cpu} {health_icon}"
            )
        
        return Panel(
            table,
            title="📊 Server Status",
            style="cyan",
            border_style="cyan"
        )
    
    @staticmethod
    def create_system_resources_panel(resources: Dict[str, Any]) -> Panel:
        """Create system resources panel"""
        table = Table(show_header=False, box=box.SIMPLE, padding=(0, 2))
        table.add_column("Resource", style="bold")
        table.add_column("Usage")
        
        # CPU
        cpu_bar = UIComponents.create_progress_bar(resources.get('cpu', 'N/A'), 'yellow')
        table.add_row("CPU", cpu_bar)
        
        # Memory
        mem_bar = UIComponents.create_progress_bar(resources.get('memory_percent', 'N/A'), 'green')
        table.add_row("Memory", f"{resources.get('memory', 'N/A')} {mem_bar}")
        
        # Disk
        disk_bar = UIComponents.create_progress_bar(resources.get('disk_percent', 'N/A'), 'blue')
        table.add_row("Disk", f"{resources.get('disk', 'N/A')} {disk_bar}")
        
        # Load Average
        table.add_row("Load Avg", resources.get('load_avg', 'N/A'))
        
        return Panel(
            table,
            title="💻 System Resources",
            style="green",
            border_style="green"
        )
    
    @staticmethod
    def create_progress_bar(percent_str: str, color: str = "green") -> str:
        """Create a text progress bar"""
        try:
            percent = int(percent_str.replace('%', ''))
            filled = int(percent / 5)
            empty = 20 - filled
            bar = f"[{color}]{'█' * filled}{'░' * empty}[/{color}]"
            return f"{percent_str} {bar}"
        except Exception:
            return percent_str
    
    @staticmethod
    def create_menu_panel() -> Panel:
        """Create menu panel"""
        menu_items = [
            "[1] 🚀 Start Servers",
            "[2] 🛑 Stop Servers",
            "[3] 🔄 Restart Servers",
            "[4] 📋 View Status",
            "[5] 📜 View Logs",
            "[6] 🗄️  Database",
            "[7] ℹ️  System Info",
            "[8] ⚙️  Settings",
            "[0] 🚪 Exit"
        ]
        
        menu_text = "\n".join(menu_items)
        
        return Panel(
            Align.left(menu_text),
            title="📋 Menu",
            style="yellow",
            border_style="yellow"
        )
    
    @staticmethod
    def create_info_panel(message: str, title: str = "Info", style: str = "cyan") -> Panel:
        """Create info panel"""
        return Panel(
            message,
            title=title,
            style=style,
            border_style=style
        )
    
    @staticmethod
    def create_log_viewer(log_content: str, title: str = "Logs") -> Panel:
        """Create log viewer panel"""
        syntax = Syntax(
            log_content,
            "text",
            theme="monokai",
            line_numbers=True,
            word_wrap=True
        )
        
        return Panel(
            syntax,
            title=title,
            style="white",
            border_style="white"
        )
    
    @staticmethod
    def create_loading_panel(message: str = "Loading...") -> Panel:
        """Create loading panel"""
        return Panel(
            Align.center(f"[cyan]⏳ {message}[/cyan]"),
            style="dim",
            border_style="dim"
        )


# =============================================================================
# Main Application
# =============================================================================

class ControlCenter:
    """Main application class"""
    
    def __init__(self):
        self.console = Console()
        self.config = Config()
        self.api_status = ServerStatus("API", 3001)
        self.web_status = ServerStatus("Web", 3000)
        self.system_resources = {}
        self.message = ""
        self.message_style = "cyan"
        self.running = True
        self.current_view = "dashboard"
        self.log_filter = ""
        
        # Ensure directories exist
        os.makedirs(self.config.LOGS_DIR, exist_ok=True)
        os.makedirs(self.config.BACKUP_DIR, exist_ok=True)
        os.makedirs(self.config.STATE_DIR, exist_ok=True)
        os.makedirs(self.config.PID_DIR, exist_ok=True)
    
    def clear_screen(self):
        """Clear the terminal screen"""
        self.console.clear()
    
    def show_header(self):
        """Show application header"""
        self.console.print(UIComponents.create_header(self.console))
        self.console.print()
    
    def refresh_status(self):
        """Refresh all status information"""
        self.api_status.update(self.config)
        self.web_status.update(self.config)
        self.system_resources = SystemUtils.get_system_resources()
    
    def show_dashboard(self):
        """Show main dashboard"""
        self.refresh_status()
        
        # Create layout
        layout = Layout()
        layout.split_column(
            Layout(name="header", size=5),
            Layout(name="body"),
            Layout(name="footer", size=10)
        )
        
        # Header
        layout["header"].update(UIComponents.create_header(self.console))
        
        # Body - split into server status and system resources
        layout["body"].split_row(
            Layout(name="left"),
            Layout(name="right")
        )
        layout["left"].update(UIComponents.create_server_status_panel(
            self.api_status, self.web_status
        ))
        layout["right"].update(UIComponents.create_system_resources_panel(
            self.system_resources
        ))
        
        # Footer - menu and messages
        menu_panel = UIComponents.create_menu_panel()
        
        if self.message:
            message_panel = UIComponents.create_info_panel(
                self.message, "Message", self.message_style
            )
            footer_content = Columns([menu_panel, message_panel], equal=True)
        else:
            footer_content = menu_panel
        
        layout["footer"].update(Panel(
            footer_content,
            style="dim",
            border_style="dim"
        ))
        
        self.console.print(layout)
    
    def show_status_detail(self):
        """Show detailed status"""
        self.refresh_status()
        
        self.console.print(Panel(
            "[bold cyan]Detailed Server Status[/bold cyan]",
            style="cyan"
        ))
        self.console.print()
        
        # API Status
        self.console.print(f"[bold]API Server:[/bold]")
        self.console.print(f"  Port: {self.api_status.port}")
        self.console.print(f"  Status: {'[green]Running[/green]' if self.api_status.is_running else '[red]Stopped[/red]'}")
        self.console.print(f"  PID: {self.api_status.pid or 'N/A'}")
        self.console.print(f"  Memory: {self.api_status.memory}")
        self.console.print(f"  CPU: {self.api_status.cpu}")
        self.console.print(f"  Uptime: {self.api_status.uptime}")
        self.console.print(f"  Health: {self.api_status.health}")
        self.console.print()
        
        # Web Status
        self.console.print(f"[bold]Web Server:[/bold]")
        self.console.print(f"  Port: {self.web_status.port}")
        self.console.print(f"  Status: {'[green]Running[/green]' if self.web_status.is_running else '[red]Stopped[/red]'}")
        self.console.print(f"  PID: {self.web_status.pid or 'N/A'}")
        self.console.print(f"  Memory: {self.web_status.memory}")
        self.console.print(f"  CPU: {self.web_status.cpu}")
        self.console.print(f"  Uptime: {self.web_status.uptime}")
        self.console.print(f"  Health: {self.web_status.health}")
        self.console.print()
        
        # System Resources
        self.console.print(f"[bold]System Resources:[/bold]")
        for key, value in self.system_resources.items():
            self.console.print(f"  {key.replace('_', ' ').title()}: {value}")
        
        self.console.print()
        self.console.print("[dim]Press Enter to return...[/dim]")
        input()
    
    def show_logs(self):
        """Show log viewer"""
        while True:
            self.clear_screen()
            self.show_header()
            
            self.console.print(Panel(
                "[bold]Log Viewer[/bold]\n\nSelect log to view:",
                style="yellow"
            ))
            self.console.print()
            self.console.print("  [1] API Logs")
            self.console.print("  [2] Web Logs")
            self.console.print("  [3] API Logs (Live/Tail)")
            self.console.print("  [4] Web Logs (Live/Tail)")
            self.console.print("  [0] Back")
            self.console.print()
            
            choice = Prompt.ask("Select", choices=["0", "1", "2", "3", "4"], default="0")
            
            if choice == "0":
                break
            
            log_file = None
            log_name = ""
            
            if choice == "1":
                log_file = os.path.join(self.config.LOGS_DIR, "api.log")
                log_name = "API Logs"
            elif choice == "2":
                log_file = os.path.join(self.config.LOGS_DIR, "web.log")
                log_name = "Web Logs"
            elif choice == "3":
                log_file = os.path.join(self.config.LOGS_DIR, "api.log")
                log_name = "API Logs (Live)"
            elif choice == "4":
                log_file = os.path.join(self.config.LOGS_DIR, "web.log")
                log_name = "Web Logs (Live)"
            
            if log_file and os.path.exists(log_file):
                self.view_log_file(log_file, log_name, live=(choice in ["3", "4"]))
            else:
                self.message = f"Log file not found: {log_file}"
                self.message_style = "yellow"
    
    def view_log_file(self, log_file: str, log_name: str, live: bool = False):
        """View a log file"""
        try:
            if live:
                self.console.print(f"[cyan]Viewing {log_name} (Live - Press Ctrl+C to return)...[/cyan]")
                self.console.print()
                
                # Use tail -f
                process = subprocess.Popen(
                    ['tail', '-f', log_file],
                    stdout=subprocess.PIPE,
                    stderr=subprocess.PIPE,
                    text=True
                )
                
                try:
                    for line in process.stdout:
                        self.console.print(line.rstrip())
                except KeyboardInterrupt:
                    process.terminate()
            else:
                # Read last 100 lines
                with open(log_file, 'r') as f:
                    lines = f.readlines()[-100:]
                    content = ''.join(lines)
                
                self.console.print(UIComponents.create_log_viewer(content, log_name))
                self.console.print()
                self.console.print("[dim]Press Enter to return...[/dim]")
                input()
        except Exception as e:
            self.message = f"Error reading log: {e}"
            self.message_style = "red"
    
    def show_database_menu(self):
        """Show database management menu"""
        while True:
            self.clear_screen()
            self.show_header()
            
            self.console.print(Panel(
                "[bold]Database Management[/bold]",
                style="cyan"
            ))
            self.console.print()
            self.console.print("  [1] Check Database Status")
            self.console.print("  [2] Run Migration")
            self.console.print("  [3] Seed Database")
            self.console.print("  [4] Create Backup")
            self.console.print("  [5] View Backups")
            self.console.print("  [0] Back")
            self.console.print()
            
            choice = Prompt.ask("Select", choices=["0", "1", "2", "3", "4", "5"], default="0")
            
            if choice == "0":
                break
            
            if choice == "1":
                self.check_database_status()
            elif choice == "2":
                self.run_migration()
            elif choice == "3":
                self.seed_database()
            elif choice == "4":
                self.create_backup()
            elif choice == "5":
                self.view_backups()
    
    def check_database_status(self):
        """Check database status"""
        db_path = os.path.join(self.config.API_PATH, "data")
        
        self.console.print("[bold]Database Status:[/bold]")
        
        if os.path.exists(db_path):
            self.console.print(f"  [green]✓[/green] Database directory exists")
            self.console.print(f"  Path: {db_path}")
            
            # Count files
            files = list(Path(db_path).glob("*"))
            self.console.print(f"  Files: {len(files)}")
            
            # Check for SQLite database
            db_file = os.path.join(db_path, "pcshop.db")
            if os.path.exists(db_file):
                size = os.path.getsize(db_file)
                self.console.print(f"  [green]✓[/green] SQLite database found")
                self.console.print(f"  Size: {size / 1024:.2f} KB")
            else:
                self.console.print(f"  [yellow]⚠[/yellow] No SQLite database found")
        else:
            self.console.print(f"  [red]✗[/red] Database directory not found")
        
        self.console.print()
        self.console.print("[dim]Press Enter to continue...[/dim]")
        input()
    
    def run_migration(self):
        """Run database migration"""
        self.console.print("[bold]Running database migration...[/bold]")
        self.console.print()
        
        with Progress(
            SpinnerColumn(),
            TextColumn("[progress.description]{task.description}"),
            BarColumn(),
            console=self.console
        ) as progress:
            task = progress.add_task("Running migration...", total=None)
            
            returncode, stdout, stderr = SystemUtils.run_command(
                ['npm', 'run', 'migrate'],
                cwd=self.config.API_PATH
            )
            
            progress.update(task, completed=True)
        
        if returncode == 0:
            self.console.print("[green]✓ Migration completed successfully[/green]")
            self.message = "Migration completed"
            self.message_style = "green"
        else:
            self.console.print(f"[red]✗ Migration failed[/red]")
            if stderr:
                self.console.print(f"[dim]{stderr}[/dim]")
            self.message = "Migration failed"
            self.message_style = "red"
        
        self.console.print()
        self.console.print("[dim]Press Enter to continue...[/dim]")
        input()
    
    def seed_database(self):
        """Seed database"""
        self.console.print("[bold]Seeding database...[/bold]")
        self.console.print()
        
        if not Confirm.ask("This will add sample data. Continue?"):
            return
        
        with Progress(
            SpinnerColumn(),
            TextColumn("[progress.description]{task.description}"),
            console=self.console
        ) as progress:
            task = progress.add_task("Seeding...", total=None)
            
            returncode, stdout, stderr = SystemUtils.run_command(
                ['npm', 'run', 'seed'],
                cwd=self.config.API_PATH
            )
            
            progress.update(task, completed=True)
        
        if returncode == 0:
            self.console.print("[green]✓ Database seeded successfully[/green]")
            self.message = "Database seeded"
            self.message_style = "green"
        else:
            self.console.print(f"[red]✗ Seeding failed[/red]")
            if stderr:
                self.console.print(f"[dim]{stderr}[/dim]")
            self.message = "Seeding failed"
            self.message_style = "red"
        
        self.console.print()
        self.console.print("[dim]Press Enter to continue...[/dim]")
        input()
    
    def create_backup(self):
        """Create database backup"""
        self.console.print("[bold]Creating backup...[/bold]")
        
        timestamp = datetime.now().strftime("%Y%m%d-%H%M%S")
        backup_path = os.path.join(self.config.BACKUP_DIR, f"backup-{timestamp}")
        
        os.makedirs(backup_path, exist_ok=True)
        
        db_path = os.path.join(self.config.API_PATH, "data")
        if os.path.exists(db_path):
            import shutil
            shutil.copytree(db_path, os.path.join(backup_path, "data"))
            self.console.print(f"[green]✓ Backup created: {backup_path}[/green]")
            self.message = f"Backup created: {backup_path}"
            self.message_style = "green"
        else:
            self.console.print("[yellow]⚠ No data to backup[/yellow]")
            self.message = "No data to backup"
            self.message_style = "yellow"
        
        self.console.print()
        self.console.print("[dim]Press Enter to continue...[/dim]")
        input()
    
    def view_backups(self):
        """View available backups"""
        self.console.print("[bold]Available Backups:[/bold]")
        self.console.print()
        
        backups = sorted(Path(self.config.BACKUP_DIR).glob("backup-*"))
        
        if backups:
            table = Table()
            table.add_column("Backup", style="cyan")
            table.add_column("Created", style="green")
            table.add_column("Size", style="yellow")
            
            for backup in backups[-10:]:  # Last 10 backups
                stat = backup.stat()
                created = datetime.fromtimestamp(stat.st_ctime).strftime("%Y-%m-%d %H:%M")
                
                # Calculate size
                total_size = sum(f.stat().st_size for f in backup.rglob("*") if f.is_file())
                size = f"{total_size / 1024:.2f} KB" if total_size < 1048576 else f"{total_size / 1048576:.2f} MB"
                
                table.add_row(backup.name, created, size)
            
            self.console.print(table)
        else:
            self.console.print("[yellow]No backups found[/yellow]")
        
        self.console.print()
        self.console.print("[dim]Press Enter to continue...[/dim]")
        input()
    
    def show_system_info(self):
        """Show system information"""
        self.refresh_status()
        
        self.console.print(Panel(
            "[bold]System Information[/bold]",
            style="cyan"
        ))
        self.console.print()
        
        # Project Info
        self.console.print("[bold]Project:[/bold]")
        self.console.print(f"  Root: {self.config.PROJECT_ROOT}")
        self.console.print(f"  API: {self.config.API_PATH}")
        self.console.print(f"  Web: {self.config.WEB_PATH}")
        self.console.print()
        
        # Node.js Info
        self.console.print("[bold]Environment:[/bold]")
        returncode, stdout, stderr = SystemUtils.run_command(['node', '--version'])
        if returncode == 0:
            self.console.print(f"  Node.js: {stdout.strip()}")
        
        returncode, stdout, stderr = SystemUtils.run_command(['npm', '--version'])
        if returncode == 0:
            self.console.print(f"  npm: {stdout.strip()}")
        
        returncode, stdout, stderr = SystemUtils.run_command(['python3', '--version'])
        if returncode == 0:
            self.console.print(f"  Python: {stdout.strip()}")
        self.console.print()
        
        # System Info
        self.console.print("[bold]System:[/bold]")
        self.console.print(f"  Hostname: {socket.gethostname()}")
        self.console.print(f"  Platform: {sys.platform}")
        self.console.print(f"  CPU Load: {self.system_resources.get('load_avg', 'N/A')}")
        self.console.print()
        
        # Access URLs
        self.console.print("[bold]Access URLs:[/bold]")
        self.console.print(f"  Web: {self.config.WEB_URL}")
        self.console.print(f"  API: {self.config.API_URL}")
        self.console.print(f"  API Docs: {self.config.API_URL}/api/docs")
        
        self.console.print()
        self.console.print("[dim]Press Enter to continue...[/dim]")
        input()
    
    def show_settings(self):
        """Show settings"""
        while True:
            self.clear_screen()
            self.show_header()
            
            self.console.print(Panel(
                "[bold]Settings[/bold]",
                style="yellow"
            ))
            self.console.print()
            self.console.print(f"  Refresh Interval: {self.config.REFRESH_INTERVAL}s")
            self.console.print(f"  Auto Refresh: {'[green]On[/green]' if self.config.AUTO_REFRESH else '[red]Off[/red]'}")
            self.console.print()
            self.console.print("  [1] Change Refresh Interval")
            self.console.print("  [2] Toggle Auto Refresh")
            self.console.print("  [0] Back")
            self.console.print()
            
            choice = Prompt.ask("Select", choices=["0", "1", "2"], default="0")
            
            if choice == "0":
                break
            elif choice == "1":
                try:
                    interval = float(Prompt.ask("Enter refresh interval (seconds)", default=str(self.config.REFRESH_INTERVAL)))
                    self.config.REFRESH_INTERVAL = max(0.5, min(10.0, interval))
                    self.message = f"Refresh interval set to {self.config.REFRESH_INTERVAL}s"
                    self.message_style = "green"
                except ValueError:
                    self.message = "Invalid interval"
                    self.message_style = "red"
            elif choice == "2":
                self.config.AUTO_REFRESH = not self.config.AUTO_REFRESH
                self.message = f"Auto refresh {'enabled' if self.config.AUTO_REFRESH else 'disabled'}"
                self.message_style = "green"
    
    def start_servers(self):
        """Start servers"""
        self.console.print("[bold]Starting servers...[/bold]")
        self.console.print()
        
        if not Confirm.ask("Start both API and Web servers?"):
            return
        
        with Progress(
            SpinnerColumn(),
            TextColumn("[progress.description]{task.description}"),
            BarColumn(),
            console=self.console
        ) as progress:
            task = progress.add_task("Starting servers...", total=None)
            
            returncode, stdout, stderr = SystemUtils.run_command(
                ['./run.sh', '--no-browser'],
                cwd=self.config.PROJECT_ROOT
            )
            
            progress.update(task, completed=True)
        
        if returncode == 0:
            self.console.print("[green]✓ Servers started successfully[/green]")
            self.message = "Servers started"
            self.message_style = "green"
        else:
            self.console.print(f"[red]✗ Failed to start servers[/red]")
            if stderr:
                self.console.print(f"[dim]{stderr}[/dim]")
            self.message = "Failed to start servers"
            self.message_style = "red"
        
        # Refresh status
        time.sleep(2)
        self.refresh_status()
        
        self.console.print()
        self.console.print("[dim]Press Enter to continue...[/dim]")
        input()
    
    def stop_servers(self):
        """Stop servers"""
        self.console.print("[bold]Stopping servers...[/bold]")
        self.console.print()
        
        if not Confirm.ask("Stop both API and Web servers?"):
            return
        
        with Progress(
            SpinnerColumn(),
            TextColumn("[progress.description]{task.description}"),
            console=self.console
        ) as progress:
            task = progress.add_task("Stopping servers...", total=None)
            
            returncode, stdout, stderr = SystemUtils.run_command(
                ['./stop.sh'],
                cwd=self.config.PROJECT_ROOT
            )
            
            progress.update(task, completed=True)
        
        if returncode == 0:
            self.console.print("[green]✓ Servers stopped successfully[/green]")
            self.message = "Servers stopped"
            self.message_style = "green"
        else:
            self.console.print(f"[red]✗ Failed to stop servers[/red]")
            if stderr:
                self.console.print(f"[dim]{stderr}[/dim]")
            self.message = "Failed to stop servers"
            self.message_style = "red"
        
        # Refresh status
        time.sleep(1)
        self.refresh_status()
        
        self.console.print()
        self.console.print("[dim]Press Enter to continue...[/dim]")
        input()
    
    def restart_servers(self):
        """Restart servers"""
        self.console.print("[bold]Restarting servers...[/bold]")
        self.console.print()
        
        if not Confirm.ask("Restart both API and Web servers?"):
            return
        
        with Progress(
            SpinnerColumn(),
            TextColumn("[progress.description]{task.description}"),
            BarColumn(),
            console=self.console
        ) as progress:
            task = progress.add_task("Restarting servers...", total=None)
            
            returncode, stdout, stderr = SystemUtils.run_command(
                ['./restart.sh'],
                cwd=self.config.PROJECT_ROOT
            )
            
            progress.update(task, completed=True)
        
        if returncode == 0:
            self.console.print("[green]✓ Servers restarted successfully[/green]")
            self.message = "Servers restarted"
            self.message_style = "green"
        else:
            self.console.print(f"[red]✗ Failed to restart servers[/red]")
            if stderr:
                self.console.print(f"[dim]{stderr}[/dim]")
            self.message = "Failed to restart servers"
            self.message_style = "red"
        
        # Refresh status
        time.sleep(2)
        self.refresh_status()
        
        self.console.print()
        self.console.print("[dim]Press Enter to continue...[/dim]")
        input()
    
    def export_status(self):
        """Export status to JSON"""
        self.refresh_status()
        
        timestamp = datetime.now().strftime("%Y%m%d-%H%M%S")
        output_file = os.path.join(self.config.PROJECT_ROOT, f"status-{timestamp}.json")
        
        status_data = {
            "timestamp": datetime.now().isoformat(),
            "servers": {
                "api": {
                    "port": self.api_status.port,
                    "is_running": self.api_status.is_running,
                    "pid": self.api_status.pid,
                    "memory": self.api_status.memory,
                    "cpu": self.api_status.cpu,
                    "uptime": self.api_status.uptime,
                    "health": self.api_status.health
                },
                "web": {
                    "port": self.web_status.port,
                    "is_running": self.web_status.is_running,
                    "pid": self.web_status.pid,
                    "memory": self.web_status.memory,
                    "cpu": self.web_status.cpu,
                    "uptime": self.web_status.uptime,
                    "health": self.web_status.health
                }
            },
            "system": self.system_resources
        }
        
        with open(output_file, 'w') as f:
            json.dump(status_data, f, indent=2)
        
        self.console.print(f"[green]✓ Status exported to: {output_file}[/green]")
        self.message = f"Exported: {output_file}"
        self.message_style = "green"
        
        self.console.print()
        self.console.print("[dim]Press Enter to continue...[/dim]")
        input()
    
    def run(self):
        """Main application loop"""
        self.clear_screen()
        self.show_header()
        self.console.print("[cyan]Loading Control Center...[/cyan]")
        
        # Initial status refresh
        self.refresh_status()
        
        while self.running:
            try:
                self.clear_screen()
                self.show_dashboard()
                
                # Get user input
                choice = Prompt.ask(
                    "\n[bold yellow]Select action[/bold yellow]",
                    choices=["0", "1", "2", "3", "4", "5", "6", "7", "8"],
                    default=""
                )
                
                if choice == "0":
                    if Confirm.ask("Exit Control Center?", default=True):
                        self.running = False
                elif choice == "1":
                    self.start_servers()
                elif choice == "2":
                    self.stop_servers()
                elif choice == "3":
                    self.restart_servers()
                elif choice == "4":
                    self.show_status_detail()
                elif choice == "5":
                    self.show_logs()
                elif choice == "6":
                    self.show_database_menu()
                elif choice == "7":
                    self.show_system_info()
                elif choice == "8":
                    self.show_settings()
                
            except KeyboardInterrupt:
                if Confirm.ask("\nExit Control Center?", default=True):
                    self.running = False
        
        self.clear_screen()
        self.show_header()
        self.console.print("[green]✓ Control Center closed[/green]")
        self.console.print()
        self.console.print("Thank you for using PC Shop Management System Control Center!")
        self.console.print()


# =============================================================================
# Entry Point
# =============================================================================

def main():
    """Main entry point"""
    # Check for rich
    if not RICH_AVAILABLE:
        print("Error: 'rich' library is required.")
        print("Install with: pip install rich blessed")
        sys.exit(1)
    
    # Check for required shell scripts
    required_scripts = ['run.sh', 'stop.sh', 'restart.sh', 'status.sh']
    project_root = "/home/thedevil/PC_Shop_Management_System"
    
    missing_scripts = []
    for script in required_scripts:
        if not os.path.exists(os.path.join(project_root, script)):
            missing_scripts.append(script)
    
    if missing_scripts:
        print(f"Warning: Missing scripts: {', '.join(missing_scripts)}")
        print("Some features may not work correctly.")
        print()
    
    # Run application
    app = ControlCenter()
    app.run()


if __name__ == "__main__":
    main()
