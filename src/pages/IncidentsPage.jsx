import React, { useState, useCallback, useRef } from 'react';
import { useQuery, useMutation } from '@apollo/client';
import { Box, Typography, Alert, Button, Pagination } from '@mui/material';
import { Refresh } from '@mui/icons-material';
import { GET_INCIDENTS, UPDATE_INCIDENT_STATUS } from '../graphql/queries.js';
import IncidentTable from '../components/IncidentTable/IncidentTable.jsx';
import FilterBar from '../components/FilterBar/FilterBar.jsx';
import SidePanel from '../components/SidePanel/SidePanel.jsx';
import { dashboardConfig } from '../config/dashboardConfig.js';
import { useAutoRefresh } from '../hooks/useAutoRefresh.js';

const initialFilters = {
  severity: [],
  status: [],
  service: '',
};

const IncidentsPage = ({ autoRefreshEnabled, refreshInterval, userRole, services, onSnackbar }) => {
  const [filters, setFilters] = useState(initialFilters);
  const [page, setPage] = useState(1);
  const [selectedIncident, setSelectedIncident] = useState(null);
  const [panelOpen, setPanelOpen] = useState(false);

  // Keep a local copy of incidents for optimistic updates
  const [localOverrides, setLocalOverrides] = useState({});

  const variables = {
    severity: filters.severity.length > 0 ? filters.severity : undefined,
    status: filters.status.length > 0 ? filters.status : undefined,
    serviceName: filters.service || undefined,
    page,
    pageSize: dashboardConfig.incidentTable.pageSize,
  };

  const { data, loading, error, refetch, networkStatus } = useQuery(GET_INCIDENTS, {
    variables,
    notifyOnNetworkStatusChange: true,
  });

  const isRefreshing = networkStatus === 4; // networkStatus 4 = refetch in progress

  useAutoRefresh({
    enabled: autoRefreshEnabled,
    intervalMs: refreshInterval,
    onRefresh: refetch,
  });

  const handleFilterChange = useCallback((newFilters) => {
    setFilters(newFilters);
    setPage(1); // Reset pagination on filter change
  }, []);

  const handleRowClick = useCallback((incident) => {
    // Apply any local overrides
    const merged = localOverrides[incident.id]
      ? { ...incident, ...localOverrides[incident.id] }
      : incident;
    setSelectedIncident(merged);
    setPanelOpen(true);
  }, [localOverrides]);

  const handleIncidentUpdate = useCallback((updated) => {
    // Optimistic update — no re-fetch needed
    setLocalOverrides((prev) => ({ ...prev, [updated.id]: updated }));
    setSelectedIncident(updated);
  }, []);

  // Merge server data with local optimistic overrides
  const rawItems = data?.incidents?.items || [];
  const rows = rawItems.map((row) =>
    localOverrides[row.id] ? { ...row, ...localOverrides[row.id] } : row
  );
  const total = data?.incidents?.total || 0;
  const totalPages = Math.ceil(total / dashboardConfig.incidentTable.pageSize);

  if (error) {
    return (
      <Box>
        <Alert
          severity="error"
          action={<Button onClick={refetch} size="small" startIcon={<Refresh />}>Retry</Button>}
          sx={{ background: 'rgba(255,23,68,0.1)', color: '#ff6d6d', border: '1px solid rgba(255,23,68,0.2)' }}
        >
          Failed to load incidents. {error.message}
        </Alert>
      </Box>
    );
  }

  return (
    <Box>
      {/* Filters */}
      <Box sx={{ mb: 2.5, p: 2, background: 'rgba(255,255,255,0.02)', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.05)' }}>
        <FilterBar
          filterConfig={dashboardConfig.filters}
          filters={filters}
          onChange={handleFilterChange}
          services={services}
        />
      </Box>

      {/* Table header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
        <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: '13px', color: '#556677' }}>
          {loading ? 'Loading…' : `${total} incident${total !== 1 ? 's' : ''}`}
          {isRefreshing && !loading && (
            <span style={{ marginLeft: 8, color: '#42a5f5', fontSize: '11px' }}>• updating</span>
          )}
        </Typography>
      </Box>

      {/* Table — don't clear rows on background refresh */}
      <IncidentTable
        columns={dashboardConfig.incidentTable.columns}
        rows={loading && rows.length === 0 ? undefined : rows}
        loading={loading && rows.length === 0}
        onRowClick={handleRowClick}
        isRefreshing={isRefreshing && !loading}
        hasFilters={Object.values(filters).some((v) => (Array.isArray(v) ? v.length > 0 : !!v))}
      />

      {/* Pagination */}
      {totalPages > 1 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2.5 }}>
          <Pagination
            count={totalPages}
            page={page}
            onChange={(_, p) => setPage(p)}
            size="small"
            sx={{
              '& .MuiPaginationItem-root': {
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: '12px',
                color: '#667788',
                border: '1px solid rgba(255,255,255,0.08)',
                '&.Mui-selected': {
                  background: 'rgba(66,165,245,0.15)',
                  borderColor: 'rgba(66,165,245,0.4)',
                  color: '#42a5f5',
                },
                '&:hover': { background: 'rgba(255,255,255,0.06)' },
              },
            }}
          />
        </Box>
      )}

      {/* Side Panel */}
      <SidePanel
        open={panelOpen}
        incident={selectedIncident}
        onClose={() => setPanelOpen(false)}
        userRole={userRole}
        onIncidentUpdate={handleIncidentUpdate}
        onSnackbar={onSnackbar}
      />
    </Box>
  );
};

export default IncidentsPage;
