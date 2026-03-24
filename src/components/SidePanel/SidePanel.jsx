import React, { useState, useEffect, useCallback } from 'react';
import {
  Box, Drawer, Typography, IconButton, Divider,
  CircularProgress, Tooltip,
} from '@mui/material';
import { Close, CheckCircleOutline, ErrorOutline } from '@mui/icons-material';
import { useMutation } from '@apollo/client';
import { StatusChip, SeverityBadge, ServiceChip, RelativeTime } from '../shared/StatusChip.jsx';
import { useNotesSave } from '../../hooks/useNotesSave.js';
import { getAvailableActions } from '../../roles/roleConfig.js';
import { UPDATE_INCIDENT_NOTES, UPDATE_INCIDENT_STATUS } from '../../graphql/queries.js';
import { dashboardConfig } from '../../config/dashboardConfig.js';

const PANEL_WIDTH = 460;

const fieldRenderers = {
  text: (value) => (
    <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '13px', color: '#aabbcc' }}>
      {value ?? '—'}
    </span>
  ),
  chip: (value) => <ServiceChip value={value} />,
  badge: (value) => <SeverityBadge value={value} size="medium" />,
  statusChip: (value) => <StatusChip value={value} size="medium" />,
  relativeTime: (value) => <RelativeTime value={value} />,
};

const SaveIndicator = ({ status }) => {
  const map = {
    idle: null,
    typing: <span style={{ color: '#667', fontSize: '11px', fontFamily: "'DM Sans', sans-serif" }}>Unsaved changes</span>,
    saving: (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.6 }}>
        <CircularProgress size={10} thickness={5} sx={{ color: '#42a5f5' }} />
        <span style={{ color: '#42a5f5', fontSize: '11px', fontFamily: "'DM Sans', sans-serif" }}>Saving...</span>
      </Box>
    ),
    saved: (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
        <CheckCircleOutline sx={{ fontSize: 12, color: '#66bb6a' }} />
        <span style={{ color: '#66bb6a', fontSize: '11px', fontFamily: "'DM Sans', sans-serif" }}>Saved</span>
      </Box>
    ),
    error: (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
        <ErrorOutline sx={{ fontSize: 12, color: '#ff6d6d' }} />
        <span style={{ color: '#ff6d6d', fontSize: '11px', fontFamily: "'DM Sans', sans-serif" }}>Save failed</span>
      </Box>
    ),
  };
  return map[status] || null;
};

const SidePanel = ({ open, incident, onClose, userRole, onIncidentUpdate, onSnackbar }) => {
  const [localNotes, setLocalNotes] = useState('');
  const [updateNotesMutation] = useMutation(UPDATE_INCIDENT_NOTES);
  const [updateStatusMutation] = useMutation(UPDATE_INCIDENT_STATUS);

  const handleSaveNotes = useCallback(
    async (notes) => {
      await updateNotesMutation({ variables: { id: incident?.id, notes } });
      onIncidentUpdate?.({ ...incident, notes });
    },
    [incident, updateNotesMutation, onIncidentUpdate]
  );

  const { saveStatus, handleChange, reset } = useNotesSave({
    onSave: handleSaveNotes,
    debounceMs: dashboardConfig.sidePanel.sections.find((s) => s.id === 'notes')?.debounceMs || 2000,
  });

  useEffect(() => {
    if (incident) {
      setLocalNotes(incident.notes || '');
      reset();
    }
  }, [incident?.id]);

  const handleAction = async (action) => {
    try {
      const { data } = await updateStatusMutation({
        variables: { id: incident.id, status: action.mutationPayload.status },
      });
      if (data?.updateIncidentStatus) {
        onIncidentUpdate?.({ ...incident, ...data.updateIncidentStatus });
        onSnackbar?.(action.successMessage, 'success');
      }
    } catch {
      onSnackbar?.('Action failed. Please try again.', 'error');
    }
  };

  const availableActions = incident
    ? getAvailableActions(dashboardConfig.actions, userRole, incident.status)
    : [];

  const actionColorMap = {
    warning: { bg: 'rgba(255,167,38,0.1)', border: 'rgba(255,167,38,0.3)', color: '#ffa726', hover: 'rgba(255,167,38,0.18)' },
    success: { bg: 'rgba(102,187,106,0.1)', border: 'rgba(102,187,106,0.3)', color: '#66bb6a', hover: 'rgba(102,187,106,0.18)' },
    error: { bg: 'rgba(255,109,109,0.08)', border: 'rgba(255,109,109,0.25)', color: '#ff6d6d', hover: 'rgba(255,109,109,0.15)' },
  };

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          width: PANEL_WIDTH,
          background: '#0f1419',
          borderLeft: '1px solid rgba(255,255,255,0.08)',
          boxShadow: '-24px 0 64px rgba(0,0,0,0.6)',
          overflow: 'hidden',
        },
      }}
    >
      {!incident ? null : (
        <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
          {/* Header */}
          <Box sx={{ p: 3, borderBottom: '1px solid rgba(255,255,255,0.07)', flexShrink: 0 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
              <Typography
                sx={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: '11px',
                  color: '#42a5f5',
                  letterSpacing: '0.1em',
                  fontWeight: 600,
                }}
              >
                {incident.id}
              </Typography>
              <IconButton onClick={onClose} size="small" sx={{ color: '#556', p: 0.5 }}>
                <Close fontSize="small" />
              </IconButton>
            </Box>
            <Typography
              sx={{
                fontFamily: "'DM Sans', sans-serif",
                fontSize: '15px',
                fontWeight: 600,
                color: '#e0e0e0',
                lineHeight: 1.4,
                mb: 2,
              }}
            >
              {incident.title}
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              <SeverityBadge value={incident.severity} />
              <StatusChip value={incident.status} />
            </Box>
          </Box>

          {/* Details section */}
          <Box sx={{ p: 3, borderBottom: '1px solid rgba(255,255,255,0.05)', flexShrink: 0 }}>
            <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: '11px', color: '#445566', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', mb: 2 }}>
              Details
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              {dashboardConfig.sidePanel.sections
                .find((s) => s.id === 'details')
                ?.fields.map((field) => {
                  const renderer = fieldRenderers[field.type] || fieldRenderers.text;
                  return (
                    <Box key={field.id} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: '12px', color: '#556677' }}>
                        {field.label}
                      </Typography>
                      {renderer(incident[field.id])}
                    </Box>
                  );
                })}
            </Box>
          </Box>

          {/* Actions */}
          {availableActions.length > 0 && (
            <Box sx={{ px: 3, py: 2, borderBottom: '1px solid rgba(255,255,255,0.05)', flexShrink: 0 }}>
              <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: '11px', color: '#445566', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', mb: 1.5 }}>
                Actions
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                {availableActions.map((action) => {
                  const colors = actionColorMap[action.color] || actionColorMap.success;
                  return (
                    <Box
                      key={action.id}
                      onClick={() => handleAction(action)}
                      sx={{
                        px: 2,
                        py: 0.8,
                        borderRadius: '6px',
                        background: colors.bg,
                        border: `1px solid ${colors.border}`,
                        color: colors.color,
                        fontFamily: "'DM Sans', sans-serif",
                        fontSize: '12px',
                        fontWeight: 500,
                        cursor: 'pointer',
                        transition: 'all 0.15s',
                        '&:hover': { background: colors.hover },
                      }}
                    >
                      {action.label}
                    </Box>
                  );
                })}
              </Box>
            </Box>
          )}

          {/* Notes */}
          <Box sx={{ flex: 1, p: 3, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
              <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: '11px', color: '#445566', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                Notes
              </Typography>
              <SaveIndicator status={saveStatus} />
            </Box>
            <Box
              component="textarea"
              value={localNotes}
              onChange={(e) => {
                setLocalNotes(e.target.value);
                handleChange(e.target.value);
              }}
              placeholder="Add notes about this incident… (auto-saves after 2 seconds)"
              sx={{
                flex: 1,
                width: '100%',
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '8px',
                p: 2,
                color: '#c0ccd8',
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: '12px',
                lineHeight: 1.7,
                resize: 'none',
                outline: 'none',
                boxSizing: 'border-box',
                transition: 'border-color 0.15s',
                '&:focus': { borderColor: 'rgba(66,165,245,0.4)' },
                '&::placeholder': { color: '#334455' },
              }}
            />
          </Box>
        </Box>
      )}
    </Drawer>
  );
};

export default SidePanel;
