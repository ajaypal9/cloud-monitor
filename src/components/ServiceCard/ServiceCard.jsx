import React from 'react';
import { Box, Skeleton, Typography } from '@mui/material';
import { Cloud, ErrorOutline, Warning } from '@mui/icons-material';
import { StatusChip, RelativeTime } from '../shared/StatusChip.jsx';
import { STATUS_CONFIG } from '../../config/dashboardConfig.js';

const statusIcons = {
  healthy: Cloud,
  degraded: Warning,
  down: ErrorOutline,
};

export const ServiceCardSkeleton = () => (
  <Box
    sx={{
      background: 'rgba(255,255,255,0.03)',
      border: '1px solid rgba(255,255,255,0.07)',
      borderRadius: '12px',
      p: 3,
    }}
  >
    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
      <Skeleton variant="text" width={140} height={24} sx={{ bgcolor: 'rgba(255,255,255,0.06)' }} />
      <Skeleton variant="rounded" width={80} height={24} sx={{ bgcolor: 'rgba(255,255,255,0.06)' }} />
    </Box>
    {[1, 2, 3].map((i) => (
      <Box key={i} sx={{ display: 'flex', justifyContent: 'space-between', mb: 1.5 }}>
        <Skeleton variant="text" width={80} height={18} sx={{ bgcolor: 'rgba(255,255,255,0.04)' }} />
        <Skeleton variant="text" width={100} height={18} sx={{ bgcolor: 'rgba(255,255,255,0.04)' }} />
      </Box>
    ))}
  </Box>
);

export const ServiceCard = ({ service }) => {
  const { name, status, uptime, lastChecked, openIncidents } = service;
  const statusConfig = STATUS_CONFIG[status] || {};
  const Icon = statusIcons[status] || Cloud;

  return (
    <Box
      sx={{
        background: 'rgba(255,255,255,0.03)',
        border: `1px solid ${statusConfig.dotColor || '#333'}28`,
        borderTop: `2px solid ${statusConfig.dotColor || '#333'}`,
        borderRadius: '12px',
        p: 3,
        transition: 'all 0.2s ease',
        cursor: 'default',
        '&:hover': {
          background: 'rgba(255,255,255,0.05)',
          transform: 'translateY(-2px)',
          boxShadow: `0 8px 32px ${statusConfig.dotColor || '#333'}18`,
        },
      }}
    >
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box
            sx={{
              width: 36,
              height: 36,
              borderRadius: '8px',
              background: `${statusConfig.dotColor || '#333'}15`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon sx={{ fontSize: 18, color: statusConfig.dotColor || '#888' }} />
          </Box>
          <Typography
            sx={{
              fontFamily: "'DM Sans', sans-serif",
              fontWeight: 600,
              fontSize: '14px',
              color: '#e0e0e0',
            }}
          >
            {name}
          </Typography>
        </Box>
        <StatusChip value={status} />
      </Box>

      {/* Metrics */}
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.2 }}>
        <MetricRow label="Uptime" value={`${uptime.toFixed(2)}%`} highlight={uptime < 99} />
        <MetricRow
          label="Last Checked"
          value={<RelativeTime value={lastChecked} />}
        />
        <MetricRow
          label="Open Incidents"
          value={
            <Box
              sx={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: '13px',
                fontWeight: 600,
                color: openIncidents > 0 ? '#ff6d00' : '#66bb6a',
              }}
            >
              {openIncidents}
            </Box>
          }
        />
      </Box>
    </Box>
  );
};

const MetricRow = ({ label, value, highlight }) => (
  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
    <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: '12px', color: '#667788', fontWeight: 400 }}>
      {label}
    </Typography>
    <Box sx={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '12px', color: highlight ? '#ff6d00' : '#aabbcc', fontWeight: 500 }}>
      {value}
    </Box>
  </Box>
);
