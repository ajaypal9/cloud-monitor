import React from 'react';
import {
  Box, Typography, Select, MenuItem, Chip, OutlinedInput,
  FormControl, InputLabel, Button,
} from '@mui/material';
import { Close, FilterList } from '@mui/icons-material';

const selectSx = {
  background: 'rgba(255,255,255,0.04)',
  border: '1px solid rgba(255,255,255,0.1)',
  borderRadius: '8px',
  color: '#ccc',
  fontFamily: "'DM Sans', sans-serif",
  fontSize: '13px',
  '.MuiOutlinedInput-notchedOutline': { border: 'none' },
  '&:hover': { background: 'rgba(255,255,255,0.07)' },
  '.MuiSelect-icon': { color: '#667' },
};

const menuSx = {
  '& .MuiPaper-root': {
    background: '#1a1f2e',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '8px',
    boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
  },
  '& .MuiMenuItem-root': {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    color: '#ccc',
    '&:hover': { background: 'rgba(255,255,255,0.06)' },
    '&.Mui-selected': { background: 'rgba(66,165,245,0.15)' },
  },
};

/**
 * FilterBar
 * Fully config-driven. Each filter in dashboardConfig.filters renders here.
 * Supports multiSelect and singleSelect types.
 */
const FilterBar = ({ filterConfig, filters, onChange, services = [] }) => {
  const hasActiveFilters = Object.values(filters).some((v) =>
    Array.isArray(v) ? v.length > 0 : !!v
  );

  const handleClearAll = () => {
    const cleared = {};
    filterConfig.forEach((f) => {
      cleared[f.id] = f.type === 'multiSelect' ? [] : '';
    });
    onChange(cleared);
  };

  const handleRemoveChip = (filterId, value) => {
    const current = filters[filterId];
    if (Array.isArray(current)) {
      onChange({ ...filters, [filterId]: current.filter((v) => v !== value) });
    } else {
      onChange({ ...filters, [filterId]: '' });
    }
  };

  return (
    <Box>
      {/* Filter controls */}
      <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center', flexWrap: 'wrap' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8, mr: 1 }}>
          <FilterList sx={{ fontSize: 16, color: '#667' }} />
          <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: '12px', color: '#667788', fontWeight: 500 }}>
            FILTERS
          </Typography>
        </Box>

        {filterConfig.map((filter) => {
          const options =
            filter.optionsSource === 'services'
              ? services.map((s) => ({ value: s.name, label: s.name }))
              : filter.options || [];

          const value = filters[filter.id] ?? (filter.type === 'multiSelect' ? [] : '');

          if (filter.type === 'multiSelect') {
            return (
              <FormControl key={filter.id} size="small" sx={{ minWidth: 140 }}>
                <Select
                  multiple
                  displayEmpty
                  value={value}
                  onChange={(e) => onChange({ ...filters, [filter.id]: e.target.value })}
                  input={<OutlinedInput />}
                  renderValue={(selected) =>
                    selected.length === 0 ? (
                      <span style={{ color: '#556' }}>{filter.label}</span>
                    ) : (
                      <span style={{ color: '#aabbcc' }}>
                        {filter.label} ({selected.length})
                      </span>
                    )
                  }
                  sx={selectSx}
                  MenuProps={{ sx: menuSx }}
                >
                  {options.map((opt) => (
                    <MenuItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            );
          }

          // singleSelect
          return (
            <FormControl key={filter.id} size="small" sx={{ minWidth: 140 }}>
              <Select
                displayEmpty
                value={value}
                onChange={(e) => onChange({ ...filters, [filter.id]: e.target.value })}
                sx={selectSx}
                MenuProps={{ sx: menuSx }}
              >
                <MenuItem value=""><em style={{ color: '#556', fontStyle: 'normal' }}>All {filter.label}s</em></MenuItem>
                {options.map((opt) => (
                  <MenuItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          );
        })}

        {hasActiveFilters && (
          <Button
            size="small"
            onClick={handleClearAll}
            sx={{
              fontFamily: "'DM Sans', sans-serif",
              fontSize: '12px',
              color: '#ff6d6d',
              textTransform: 'none',
              border: '1px solid rgba(255,109,109,0.25)',
              borderRadius: '6px',
              px: 1.5,
              py: 0.5,
              '&:hover': { background: 'rgba(255,109,109,0.08)' },
            }}
          >
            Clear All
          </Button>
        )}
      </Box>

      {/* Active filter chips */}
      {hasActiveFilters && (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.8, mt: 1.5 }}>
          {filterConfig.map((filter) => {
            const value = filters[filter.id];
            const values = Array.isArray(value) ? value : value ? [value] : [];
            return values.map((v) => (
              <Chip
                key={`${filter.id}-${v}`}
                label={v}
                size="small"
                onDelete={() => handleRemoveChip(filter.id, v)}
                deleteIcon={<Close sx={{ fontSize: '12px !important' }} />}
                sx={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: '11px',
                  height: 24,
                  background: 'rgba(66,165,245,0.12)',
                  border: '1px solid rgba(66,165,245,0.25)',
                  color: '#64b5f6',
                  '& .MuiChip-deleteIcon': { color: '#64b5f6', '&:hover': { color: '#90caf9' } },
                }}
              />
            ));
          })}
        </Box>
      )}
    </Box>
  );
};

export default FilterBar;
