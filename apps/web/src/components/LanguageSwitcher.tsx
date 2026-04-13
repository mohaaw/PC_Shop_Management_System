import React, { useState } from 'react';
import {
  IconButton,
  Tooltip,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Divider,
  Chip,
} from '@mui/material';
import { Language, Check, Translate } from '@mui/icons-material';
import { useLocale } from '../contexts/LocaleContext';
import { LOCALE_INFO, Locale } from '../i18n/config';

interface LanguageSwitcherProps {
  color?: 'inherit' | 'default' | 'primary' | 'secondary';
  size?: 'small' | 'medium' | 'large';
  showTooltip?: boolean;
  variant?: 'menu' | 'toggle';
}

export default function LanguageSwitcher({
  color = 'inherit',
  size = 'medium',
  showTooltip = true,
  variant = 'menu',
}: LanguageSwitcherProps) {
  const { locale, setLocale, toggleLocale } = useLocale();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleSelectLocale = (selectedLocale: Locale) => {
    setLocale(selectedLocale);
    handleClose();
  };

  const handleToggle = () => {
    toggleLocale();
  };

  const currentLocaleInfo = LOCALE_INFO[locale];
  const otherLocale: Locale = locale === 'en' ? 'ar' : 'en';
  const otherLocaleInfo = LOCALE_INFO[otherLocale];

  // Simple toggle variant
  if (variant === 'toggle') {
    return (
      <Tooltip 
        title={showTooltip ? `Switch to ${otherLocaleInfo.name}` : ''} 
        disableHoverListener={!showTooltip}
        arrow
      >
        <IconButton
          onClick={handleToggle}
          color={color}
          size={size}
          aria-label={`Switch to ${otherLocaleInfo.name}`}
          sx={{
            transition: 'transform 0.2s ease-in-out',
            '&:hover': {
              transform: 'scale(1.1)',
            },
          }}
        >
          <Language fontSize={size} />
          <Chip
            label={currentLocaleInfo.flag}
            size="small"
            sx={{
              position: 'absolute',
              bottom: 0,
              right: 0,
              width: 20,
              height: 20,
              minWidth: 20,
              fontSize: '12px',
            }}
          />
        </IconButton>
      </Tooltip>
    );
  }

  // Menu variant with all language options
  return (
    <>
      <Tooltip 
        title={showTooltip ? 'Select Language' : ''} 
        disableHoverListener={!showTooltip}
        arrow
      >
        <IconButton
          onClick={handleClick}
          color={color}
          size={size}
          aria-label="Select language"
          aria-controls={open ? 'language-menu' : undefined}
          aria-haspopup="true"
          aria-expanded={open ? 'true' : undefined}
          sx={{
            transition: 'transform 0.2s ease-in-out',
            '&:hover': {
              transform: 'scale(1.1)',
            },
          }}
        >
          <Translate fontSize={size} />
          <Chip
            label={currentLocaleInfo.flag}
            size="small"
            sx={{
              position: 'absolute',
              bottom: 0,
              right: 0,
              width: 20,
              height: 20,
              minWidth: 20,
              fontSize: '12px',
            }}
          />
        </IconButton>
      </Tooltip>

      <Menu
        id="language-menu"
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        MenuListProps={{
          'aria-labelledby': 'language-button',
        }}
        PaperProps={{
          sx: {
            minWidth: 200,
          },
        }}
      >
        <MenuItem onClick={() => handleSelectLocale('en')}>
          <ListItemIcon>
            <span style={{ fontSize: 24 }}>{LOCALE_INFO.en.flag}</span>
          </ListItemIcon>
          <ListItemText primary="English" secondary="Left to Right" />
          {locale === 'en' && (
            <ListItemIcon sx={{ justifyContent: 'flex-end' }}>
              <Check color="primary" />
            </ListItemIcon>
          )}
        </MenuItem>
        <MenuItem onClick={() => handleSelectLocale('ar')}>
          <ListItemIcon>
            <span style={{ fontSize: 24 }}>{LOCALE_INFO.ar.flag}</span>
          </ListItemIcon>
          <ListItemText primary="العربية" secondary="من اليمين إلى اليسار" />
          {locale === 'ar' && (
            <ListItemIcon sx={{ justifyContent: 'flex-end' }}>
              <Check color="primary" />
            </ListItemIcon>
          )}
        </MenuItem>
        <Divider />
        <MenuItem disabled>
          <ListItemText 
            primary="Current Direction" 
            secondary={currentLocaleInfo.direction === 'ltr' ? 'Left to Right' : 'Right to Left'} 
          />
        </MenuItem>
      </Menu>
    </>
  );
}
