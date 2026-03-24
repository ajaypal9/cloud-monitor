import React from 'react';
import { useQuery } from '@apollo/client';
import { Box, Typography, Alert, Button } from '@mui/material';
import { Refresh } from '@mui/icons-material';
import { GET_SERVICES } from '../graphql/queries.js';
import { ServiceCard, ServiceCardSkeleton } from '../components/ServiceCard/ServiceCard.jsx';
import { useAutoRefresh } from '../hooks/useAutoRefresh.js';

const ServicesPage = ({ autoRefreshEnabled, refreshInterval }) => {
  const { data, loading, error, refetch } = useQuery(GET_SERVICES);

  useAutoRefresh({
    enabled: autoRefreshEnabled,
    intervalMs: refreshInterval,
    onRefresh: refetch,
  });

  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert
          severity="error"
          action={<Button onClick={refetch} size="small" startIcon={<Refresh />}>Retry</Button>}
          sx={{ background: 'rgba(255,23,68,0.1)', color: '#ff6d6d', border: '1px solid rgba(255,23,68,0.2)' }}
        >
          Failed to load services. {error.message}
        </Alert>
      </Box>
    );
  }

  const services = data?.services || [];

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: '16px', fontWeight: 600, color: '#e0e0e0' }}>
            Service Health
          </Typography>
          {!loading && (
            <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: '12px', color: '#556677', mt: 0.3 }}>
              {services.filter((s) => s.status === 'healthy').length} healthy ·{' '}
              {services.filter((s) => s.status === 'degraded').length} degraded ·{' '}
              {services.filter((s) => s.status === 'down').length} down
            </Typography>
          )}
        </Box>
      </Box>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: 2,
        }}
      >
        {loading
          ? Array.from({ length: 6 }).map((_, i) => <ServiceCardSkeleton key={i} />)
          : services.map((service) => <ServiceCard key={service.id} service={service} />)}
      </Box>
    </Box>
  );
};

export default ServicesPage;
