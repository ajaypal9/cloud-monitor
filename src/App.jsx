import React, { useState, useCallback } from 'react';
import { useQuery } from '@apollo/client';
import {
  Box, Typography, IconButton, Switch, Tooltip, Snackbar, Alert,
  Select, MenuItem, Chip,
} from '@mui/material';
import {
  Cloud, Refresh, AutorenewOutlined, Warning,
} from '@mui/icons-material';
import { GET_SERVICES } from './graphql/queries.js';
import { dashboardConfig } from './config/dashboardConfig.js';
import { getVisibleTabs } from './roles/roleConfig.js';
import { ROLES, DEFAULT_ROLE } from './roles/roleConfig.js';
import ServicesPage from './pages/ServicesPage.jsx';
import IncidentsPage from './pages/IncidentsPage.jsx';
import OnboardingPage from './pages/OnboardingPage.jsx';

const App = () => {
  const [activeTab, setActiveTab] = useState('services');
  const [autoRefresh, setAutoRefresh] = useState(dashboardConfig.autoRefresh.defaultEnabled);
  const [userRole, setUserRole] = useState(DEFAULT_ROLE);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  const { data: servicesData, refetch: refetchServices } = useQuery(GET_SERVICES);
  const services = servicesData?.services || [];

  const visibleTabs = getVisibleTabs(dashboardConfig.tabs, userRole);

  // If active tab becomes hidden after role change, switch to first visible
  React.useEffect(() => {
    if (!visibleTabs.find((t) => t.id === activeTab)) {
      setActiveTab(visibleTabs[0]?.id || 'services');
    }
  }, [userRole]);

  const handleSnackbar = useCallback((message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  }, []);

  const handleManualRefresh = () => {
    refetchServices();
    handleSnackbar('Refreshed', 'info');
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: '#0a0e1a',
        fontFamily: "'DM Sans', sans-serif",
      }}
    >
      {/* Header */}
      <Box
        sx={{
          borderBottom: '1px solid rgba(255,255,255,0.07)',
          background: 'rgba(255,255,255,0.02)',
          backdropFilter: 'blur(12px)',
          position: 'sticky',
          top: 0,
          zIndex: 100,
        }}
      >
        <Box
          sx={{
            maxWidth: 1400,
            mx: 'auto',
            px: 3,
            py: 2,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 2,
          }}
        >
          {/* Logo + Title */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box
              sx={{
                width: 36,
                height: 36,
                borderRadius: '9px',
                background: 'linear-gradient(135deg, #1a3a6e, #0d6efd30)',
                border: '1px solid rgba(100,181,246,0.3)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Cloud sx={{ fontSize: 18, color: '#64b5f6' }} />
            </Box>
            <Box>
              <Typography
                sx={{
                  fontFamily: "'DM Sans', sans-serif",
                  fontWeight: 700,
                  fontSize: '15px',
                  color: '#e0e8f0',
                  lineHeight: 1.1,
                }}
              >
                CloudMonitor
              </Typography>
              <Typography sx={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px', color: '#445566', letterSpacing: '0.08em' }}>
                INFRASTRUCTURE DASHBOARD
              </Typography>
            </Box>
          </Box>

          {/* Tab Navigation */}
          <Box sx={{ display: 'flex', gap: 0.5 }}>
            {visibleTabs.map((tab) => (
              <Box
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                sx={{
                  px: 2.5,
                  py: 1,
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontFamily: "'DM Sans', sans-serif",
                  fontSize: '13px',
                  fontWeight: activeTab === tab.id ? 600 : 400,
                  color: activeTab === tab.id ? '#64b5f6' : '#667788',
                  background: activeTab === tab.id ? 'rgba(66,165,245,0.1)' : 'transparent',
                  border: `1px solid ${activeTab === tab.id ? 'rgba(66,165,245,0.25)' : 'transparent'}`,
                  transition: 'all 0.15s',
                  '&:hover': {
                    color: '#90caf9',
                    background: 'rgba(66,165,245,0.06)',
                  },
                }}
              >
                {tab.label}
              </Box>
            ))}
          </Box>

          {/* Right controls */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            {/* Role selector */}
            <Select
              value={userRole}
              onChange={(e) => setUserRole(e.target.value)}
              size="small"
              sx={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: '11px',
                color: '#aabbcc',
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '7px',
                height: 32,
                '.MuiOutlinedInput-notchedOutline': { border: 'none' },
                '.MuiSelect-icon': { color: '#556' },
              }}
              MenuProps={{
                sx: {
                  '& .MuiPaper-root': {
                    background: '#1a1f2e',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '8px',
                  },
                  '& .MuiMenuItem-root': {
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: '12px',
                    color: '#aabbcc',
                    '&:hover': { background: 'rgba(255,255,255,0.06)' },
                  },
                },
              }}
            >
              {Object.values(ROLES).map((role) => (
                <MenuItem key={role} value={role}>{role}</MenuItem>
              ))}
            </Select>

            {/* Auto-refresh toggle */}
            <Tooltip title={`Auto-refresh ${autoRefresh ? 'ON' : 'OFF'} (30s)`}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <AutorenewOutlined
                  sx={{
                    fontSize: 14,
                    color: autoRefresh ? '#66bb6a' : '#445',
                    animation: autoRefresh ? 'spin 3s linear infinite' : 'none',
                    '@keyframes spin': { '100%': { transform: 'rotate(360deg)' } },
                  }}
                />
                <Switch
                  size="small"
                  checked={autoRefresh}
                  onChange={(e) => setAutoRefresh(e.target.checked)}
                  sx={{
                    '& .MuiSwitch-thumb': { width: 12, height: 12 },
                    '& .MuiSwitch-switchBase': { p: '7px' },
                    '& .MuiSwitch-track': { borderRadius: 8 },
                    '&& .Mui-checked + .MuiSwitch-track': { opacity: 1, background: '#388e3c' },
                  }}
                />
              </Box>
            </Tooltip>

            {/* Manual refresh */}
            <Tooltip title="Refresh now">
              <IconButton
                size="small"
                onClick={handleManualRefresh}
                sx={{
                  color: '#556677',
                  border: '1px solid rgba(255,255,255,0.08)',
                  borderRadius: '7px',
                  width: 32,
                  height: 32,
                  '&:hover': { color: '#64b5f6', background: 'rgba(66,165,245,0.1)' },
                }}
              >
                <Refresh sx={{ fontSize: 16 }} />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>
      </Box>

      {/* Main Content */}
      <Box sx={{ maxWidth: 1400, mx: 'auto', px: 3, py: 3 }}>
        {activeTab === 'services' && (
          <ServicesPage
            autoRefreshEnabled={autoRefresh}
            refreshInterval={dashboardConfig.autoRefresh.intervalMs}
          />
        )}
        {activeTab === 'incidents' && (
          <IncidentsPage
            autoRefreshEnabled={autoRefresh}
            refreshInterval={dashboardConfig.autoRefresh.intervalMs}
            userRole={userRole}
            services={services}
            onSnackbar={handleSnackbar}
          />
        )}
        {activeTab === 'onboarding' && (
          <OnboardingPage
            onSnackbar={handleSnackbar}
            onComplete={() => setActiveTab('services')}
          />
        )}
      </Box>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          severity={snackbar.severity}
          onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
          sx={{
            fontFamily: "'DM Sans', sans-serif",
            fontSize: '13px',
            background: snackbar.severity === 'success'
              ? 'rgba(102,187,106,0.15)'
              : snackbar.severity === 'error'
              ? 'rgba(255,109,109,0.15)'
              : 'rgba(66,165,245,0.15)',
            border: `1px solid ${snackbar.severity === 'success' ? 'rgba(102,187,106,0.3)' : snackbar.severity === 'error' ? 'rgba(255,109,109,0.3)' : 'rgba(66,165,245,0.3)'}`,
            color: '#e0e0e0',
            backdropFilter: 'blur(8px)',
          }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default App;
