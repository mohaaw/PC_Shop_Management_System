import { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { authService } from '../services/authService';
import {
  Box,
  Drawer,
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemButton,
  Avatar,
  Menu,
  MenuItem,
  Divider,
  Badge,
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  PointOfSale,
  Inventory,
  ShoppingCart,
  People,
  Badge as BadgeIcon,
  Assessment,
  AccountBalance,
  Settings,
  Menu as MenuIcon,
  Notifications,
  Logout,
  AccountCircle,
} from '@mui/icons-material';
import ThemeToggle from './ThemeToggle';
import LanguageSwitcher from './LanguageSwitcher';
import { useAppTranslation } from '../contexts/LocaleContext';

const drawerWidth = 240;

const menuItems = [
  { text: 'Dashboard', icon: DashboardIcon, path: '/', translationKey: 'navigation.dashboard' },
  { text: 'POS', icon: PointOfSale, path: '/pos', translationKey: 'navigation.pos' },
  { text: 'Products', icon: Inventory, path: '/products', translationKey: 'navigation.products' },
  { text: 'Sales', icon: ShoppingCart, path: '/sales', translationKey: 'navigation.sales' },
  { text: 'Customers', icon: People, path: '/customers', translationKey: 'navigation.customers' },
  { text: 'Employees', icon: BadgeIcon, path: '/employees', translationKey: 'navigation.employees' },
  { text: 'Reports', icon: Assessment, path: '/reports', translationKey: 'navigation.reports' },
  { text: 'Accounting', icon: AccountBalance, path: '/accounting', translationKey: 'navigation.accounting' },
  { text: 'Settings', icon: Settings, path: '/settings', translationKey: 'navigation.settings' },
];

export default function Layout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useAppTranslation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = async () => {
    try {
      // Properly logout using authService - clears tokens and invalidates refresh token
      await authService.logout();
    } catch (error) {
      // Continue with navigation even if API call fails
      console.error('Logout API call failed, but clearing local tokens:', error);
    } finally {
      // Always navigate to login
      navigate('/login', { replace: true });
    }
    handleMenuClose();
  };

  const drawer = (
    <Box>
      <Toolbar>
        <Typography variant="h6" noWrap component="div" sx={{ fontWeight: 'bold' }}>
          {t('app.title')}
        </Typography>
      </Toolbar>
      <Divider />
      <List>
        {menuItems.map((item) => (
          <ListItem key={item.text} disablePadding>
            <ListItemButton
              selected={location.pathname === item.path}
              onClick={() => navigate(item.path)}
            >
              <ListItemIcon>
                <item.icon />
              </ListItemIcon>
              <ListItemText primary={t(item.translationKey)} />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex' }}>
      <AppBar
        position="fixed"
        sx={{
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          ml: { sm: `${drawerWidth}px` },
        }}
      >
        <Toolbar>
          <IconButton
            color="inherit"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: 2, display: { sm: 'none' } }}
          >
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1 }}>
            {t(menuItems.find((item) => item.path === location.pathname)?.translationKey || 'navigation.dashboard')}
          </Typography>
          
          {/* Theme Toggle */}
          <ThemeToggle color="inherit" size="medium" />
          
          {/* Language Switcher */}
          <LanguageSwitcher color="inherit" size="medium" variant="menu" />
          
          <IconButton color="inherit">
            <Badge badgeContent={3} color="error">
              <Notifications />
            </Badge>
          </IconButton>
          <IconButton color="inherit" onClick={handleMenuOpen}>
            <Avatar sx={{ width: 32, height: 32, bgcolor: 'secondary.main' }}>
              <AccountCircle />
            </Avatar>
          </IconButton>
          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleMenuClose}
            transformOrigin={{ horizontal: 'right', vertical: 'top' }}
            anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
          >
            <MenuItem onClick={handleMenuClose}>{t('userMenu.profile')}</MenuItem>
            <MenuItem onClick={handleMenuClose}>{t('userMenu.settings')}</MenuItem>
            <Divider />
            <MenuItem onClick={handleLogout}>
              <ListItemIcon>
                <Logout fontSize="small" />
              </ListItemIcon>
              {t('userMenu.logout')}
            </MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>

      <Box
        component="nav"
        sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}
      >
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: 'block', sm: 'none' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
          }}
        >
          {drawer}
        </Drawer>
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: 'none', sm: 'block' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
          }}
          open
        >
          {drawer}
        </Drawer>
      </Box>

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          mt: 8,
        }}
      >
        <Outlet />
      </Box>
    </Box>
  );
}
