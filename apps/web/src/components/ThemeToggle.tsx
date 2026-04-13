import React from 'react';
import { IconButton, Tooltip, useMediaQuery } from '@mui/material';
import { Brightness4, Brightness5, Computer } from '@mui/icons-material';
import { useThemeContext } from '../contexts/ThemeContext';
import { useLocale } from '../contexts/LocaleContext';

interface ThemeToggleProps {
  color?: 'inherit' | 'default' | 'primary' | 'secondary';
  size?: 'small' | 'medium' | 'large';
  showTooltip?: boolean;
}

export default function ThemeToggle({
  color = 'inherit',
  size = 'medium',
  showTooltip = true,
}: ThemeToggleProps) {
  const { mode, toggleMode } = useThemeContext();
  const { locale } = useLocale();
  const isDark = mode === 'dark';
  
  // Get appropriate icon based on mode
  const Icon = isDark ? Brightness5 : Brightness4;
  
  // Get tooltip text based on current mode
  const tooltipText = isDark 
    ? 'Switch to Light Mode' 
    : 'Switch to Dark Mode';

  const handleClick = () => {
    toggleMode();
  };

  return (
    <Tooltip 
      title={showTooltip ? tooltipText : ''} 
      disableHoverListener={!showTooltip}
      arrow
    >
      <IconButton
        onClick={handleClick}
        color={color}
        size={size}
        aria-label={tooltipText}
        sx={{
          transition: 'transform 0.2s ease-in-out',
          '&:hover': {
            transform: 'rotate(15deg)',
          },
        }}
      >
        <Icon />
      </IconButton>
    </Tooltip>
  );
}
