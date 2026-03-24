import React from 'react';
import {
  Box, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Skeleton, Typography, TableSortLabel,
} from '@mui/material';
import { StatusChip, SeverityBadge, ServiceChip, RelativeTime } from './StatusChip.jsx';

/**
 * columnRenderers — maps config `type` → React renderer function.
 *
 * Signature: (value, row, onRowClick) => ReactNode
 *
 * To add a new column type to the entire app:
 *   1. Add an entry here.
 *   2. Add the type string to the column in dashboardConfig.js.
 *   No component changes needed anywhere else.
 */
export const columnRenderers = {
  text: (value) => (
    <span
      style={{
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: '12px',
        color: '#aabbcc',
      }}
    >
      {value ?? '—'}
    </span>
  ),

  link: (value, _row, onRowClick) => (
    <Box
      onClick={onRowClick}
      sx={{
        fontFamily: "'DM Sans', sans-serif",
        fontSize: '13px',
        fontWeight: 500,
        color: '#64b5f6',
        cursor: 'pointer',
        '&:hover': { color: '#90caf9', textDecoration: 'underline' },
        maxWidth: 320,
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
      }}
    >
      {value}
    </Box>
  ),

  chip: (value) => <ServiceChip value={value} />,
  badge: (value) => <SeverityBadge value={value} />,
  statusChip: (value) => <StatusChip value={value} />,
  relativeTime: (value) => <RelativeTime value={value} />,

  // Example of how to extend: add 'number', 'boolean', 'avatar', etc. here
};

// ─── Internal sub-components ────────────────────────────────────────────────

const cellSx = {
  borderBottom: '1px solid rgba(255,255,255,0.08)',
  py: 1.5,
  px: 2,
};

const SkeletonRow = ({ columns }) => (
  <TableRow>
    {columns.map((col) => (
      <TableCell key={col.id} sx={{ ...cellSx }}>
        <Skeleton
          variant="rounded"
          height={18}
          width="80%"
          sx={{ bgcolor: 'rgba(66,165,245,0.12)' }}
        />
      </TableCell>
    ))}
  </TableRow>
);

const EmptyState = ({ colSpan, hasFilters }) => (
  <TableRow>
    <TableCell colSpan={colSpan} sx={{ ...cellSx, textAlign: 'center', py: 8, border: 'none' }}>
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
        <Box sx={{ fontSize: 32, opacity: 0.15 }}>⚡</Box>
        <Typography
          sx={{
            fontFamily: "'DM Sans', sans-serif",
            color: '#556677',
            fontSize: '14px',
            fontWeight: 500,
          }}
        >
          {hasFilters ? 'No results match your filters' : 'No records found'}
        </Typography>
        <Typography
          sx={{ fontFamily: "'DM Sans', sans-serif", color: '#3a4a58', fontSize: '12px' }}
        >
          {hasFilters ? 'Try adjusting or clearing your filters' : 'All clear — nothing to show here'}
        </Typography>
      </Box>
    </TableCell>
  </TableRow>
);

// ─── ConfigTable ─────────────────────────────────────────────────────────────

/**
 * ConfigTable
 *
 * A fully generic, config-driven table. Knows nothing about incidents,
 * services, or any domain. Everything is determined by the `columns` prop
 * (from dashboardConfig) and the `rows` data array.
 *
 * Props:
 *   columns       — array of column config objects from dashboardConfig
 *   rows          — array of data row objects
 *   loading       — show skeleton rows instead of data
 *   isRefreshing  — show shimmer bar (background refetch, keeps existing rows)
 *   onRowClick    — (row) => void, called when a `link`-type cell is clicked
 *   defaultSortId — column id to sort by initially (defaults to first column)
 *   defaultSortDir— 'asc' | 'desc' (defaults to 'asc')
 *   hasFilters    — boolean, affects empty state message
 *   skeletonRows  — number of skeleton rows to show while loading (default 5)
 *   customRenderers — optional object to extend/override default columnRenderers
 *                     e.g. { myType: (value, row) => <span>{value}</span> }
 */
const ConfigTable = ({
  columns,
  rows,
  loading = false,
  isRefreshing = false,
  onRowClick,
  defaultSortId,
  defaultSortDir = 'asc',
  hasFilters = false,
  skeletonRows = 5,
  customRenderers = {},
}) => {
  const firstSortableCol = columns.find((c) => c.sortable)?.id;
  const [sortCol, setSortCol] = React.useState(defaultSortId ?? firstSortableCol ?? null);
  const [sortDir, setSortDir] = React.useState(defaultSortDir);

  // Merge default renderers with any caller-supplied overrides
  const renderers = React.useMemo(
    () => ({ ...columnRenderers, ...customRenderers }),
    [customRenderers]
  );

  const handleSort = (colId) => {
    setSortDir((prev) => (sortCol === colId ? (prev === 'asc' ? 'desc' : 'asc') : defaultSortDir));
    setSortCol(colId);
  };

  const sortedRows = React.useMemo(() => {
    if (!rows || rows.length === 0) return rows ?? [];
    if (!sortCol) return rows;
    const col = columns.find((c) => c.id === sortCol);
    if (!col?.sortable) return rows;
    return [...rows].sort((a, b) => {
      const va = a[col.field] ?? '';
      const vb = b[col.field] ?? '';
      const cmp = va < vb ? -1 : va > vb ? 1 : 0;
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [rows, sortCol, sortDir, columns]);

  return (
    <Box sx={{ position: 'relative' }}>
      {/* Background-refresh shimmer — does NOT clear rows */}
      {isRefreshing && (
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 2,
            background: 'linear-gradient(90deg, transparent, rgba(66,165,245,0.95), rgba(255,214,0,0.6), transparent)',
            backgroundSize: '200% 100%',
            animation: 'configTableShimmer 1.5s linear infinite',
            '@keyframes configTableShimmer': {
              '0%': { backgroundPosition: '-200% 0' },
              '100%': { backgroundPosition: '200% 0' },
            },
            zIndex: 2,
            borderRadius: '10px 10px 0 0',
          }}
        />
      )}

      <TableContainer
        sx={{
          borderRadius: '10px',
          border: '1px solid rgba(66,165,245,0.18)',
          background: 'linear-gradient(180deg, rgba(66,165,245,0.05), rgba(255,255,255,0.01))',
          overflow: 'hidden',
        }}
      >
        <Table size="small">
          {/* ── Header ── */}
          <TableHead>
            <TableRow sx={{ background: 'linear-gradient(90deg, rgba(66,165,245,0.20), rgba(255,23,68,0.10))' }}>
              {columns.map((col) => (
                <TableCell
                  key={col.id}
                  sx={{
                    ...cellSx,
                    width: col.width,
                    minWidth: col.width,
                    fontFamily: "'DM Sans', sans-serif",
                    fontSize: '11px',
                    fontWeight: 600,
                    color: '#d6e7ff',
                    textTransform: 'uppercase',
                    letterSpacing: '0.08em',
                    borderBottom: '1px solid rgba(255,255,255,0.12)',
                  }}
                >
                  {col.sortable ? (
                    <TableSortLabel
                      active={sortCol === col.id}
                      direction={sortCol === col.id ? sortDir : defaultSortDir}
                      onClick={() => handleSort(col.id)}
                      sx={{
                        color: 'inherit !important',
                        '& .MuiTableSortLabel-icon': { color: '#42a5f5 !important' },
                      }}
                    >
                      {col.label}
                    </TableSortLabel>
                  ) : (
                    col.label
                  )}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>

          {/* ── Body ── */}
          <TableBody>
            {loading ? (
              Array.from({ length: skeletonRows }).map((_, i) => (
                <SkeletonRow key={i} columns={columns} />
              ))
            ) : sortedRows.length === 0 ? (
              <EmptyState colSpan={columns.length} hasFilters={hasFilters} />
            ) : (
              sortedRows.map((row) => (
                <TableRow
                  key={row.id}
                  sx={{
                    transition: 'background 0.15s',
                    '&:hover': { background: 'rgba(66,165,245,0.10)' },
                    '&:last-child td': { borderBottom: 'none' },
                  }}
                >
                  {columns.map((col) => {
                    const renderer = renderers[col.type] ?? renderers.text;
                    const value = row[col.field];
                    return (
                      <TableCell
                        key={col.id}
                        sx={{ ...cellSx, width: col.width, minWidth: col.width }}
                      >
                        {renderer(value, row, () => onRowClick?.(row))}
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default ConfigTable;
