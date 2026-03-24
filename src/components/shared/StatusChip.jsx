import React from 'react';
import { Box } from '@mui/material';
import { STATUS_CONFIG, SEVERITY_CONFIG } from '../../config/dashboardConfig.js';

/**
 * StatusChip — consistent status/severity display across the app.
 * Single source of truth for all colored indicators.
 */
export const StatusChip = ({ value, size = 'small' }) => {
  const config = STATUS_CONFIG[value?.toLowerCase()] || {
    label: value || 'Unknown',
    color: '#888',
    bg: 'rgba(255,255,255,0.08)',
    dotColor: '#888',
  };

  const isSmall = size === 'small';

  return (
    <Box
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        px: isSmall ? '8px' : '12px',
        py: isSmall ? '3px' : '5px',
        borderRadius: '6px',
        background: `linear-gradient(135deg, ${config.bg}, rgba(255,255,255,0.02))`,
        border: `1px solid ${config.dotColor}55`,
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: isSmall ? '11px' : '12px',
        fontWeight: 500,
        color: config.color,
        whiteSpace: 'nowrap',
        letterSpacing: '0.02em',
      }}
    >
      <Box
        sx={{
          width: isSmall ? 6 : 7,
          height: isSmall ? 6 : 7,
          borderRadius: '50%',
          background: config.color,
          flexShrink: 0,
          boxShadow: `0 0 10px ${config.color}66`,
        }}
      />
      {config.label}
    </Box>
  );
};

export const SeverityBadge = ({ value, size = 'small' }) => {
  const config = SEVERITY_CONFIG[value?.toLowerCase()] || {
    label: value || 'Unknown',
    bg: 'rgba(255,255,255,0.08)',
    color: '#888',
    textColor: '#888',
  };

  const isSmall = size === 'small';

  return (
    <Box
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        px: isSmall ? '8px' : '12px',
        py: isSmall ? '3px' : '5px',
        borderRadius: '4px',
        background: config.bg,
        border: `1px solid ${config.color}40`,
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: isSmall ? '11px' : '12px',
        fontWeight: 600,
        color: config.textColor,
        textTransform: 'uppercase',
        letterSpacing: '0.06em',
        whiteSpace: 'nowrap',
      }}
    >
      {config.label}
    </Box>
  );
};

export const ServiceChip = ({ value }) => (
  <Box
    sx={{
      display: 'inline-flex',
      alignItems: 'center',
      px: '8px',
      py: '3px',
      borderRadius: '6px',
      background: 'linear-gradient(135deg, rgba(66,165,245,0.16), rgba(255,255,255,0.02))',
      border: '1px solid rgba(66,165,245,0.45)',
      fontFamily: "'JetBrains Mono', monospace",
      fontSize: '11px',
      fontWeight: 500,
      color: '#90caf9',
      whiteSpace: 'nowrap',
    }}
  >
    {value}
  </Box>
);

export const RelativeTime = ({ value }) => {
  if (!value) return <span style={{ color: '#555' }}>—</span>;
  const date = new Date(value);
  const now = Date.now();
  const diff = now - date.getTime();
  const secs = Math.floor(diff / 1000);
  const mins = Math.floor(secs / 60);
  const hours = Math.floor(mins / 60);
  const days = Math.floor(hours / 24);

  let label;
  if (secs < 60) label = `${secs}s ago`;
  else if (mins < 60) label = `${mins}m ago`;
  else if (hours < 24) label = `${hours}h ago`;
  else label = `${days}d ago`;

  return (
    <span
      title={date.toLocaleString()}
      style={{
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: '12px',
        color: '#8899aa',
      }}
    >
      {label}
    </span>
  );
};
