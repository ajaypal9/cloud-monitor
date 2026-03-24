/**
 * IncidentTable
 *
 * Thin domain wrapper around the shared ConfigTable.
 * Sets incident-specific defaults (sort by createdAt desc).
 * All rendering logic lives in ConfigTable — nothing duplicated here.
 *
 * To create a LogsTable, AlertsTable, etc: copy this pattern,
 * pass different defaultSortId/defaultSortDir. Done.
 */
import React from 'react';
import ConfigTable from '../shared/ConfigTable.jsx';

const IncidentTable = ({ columns, rows, loading, onRowClick, isRefreshing, hasFilters }) => (
  <ConfigTable
    columns={columns}
    rows={rows}
    loading={loading}
    onRowClick={onRowClick}
    isRefreshing={isRefreshing}
    hasFilters={hasFilters}
    defaultSortId="createdAt"
    defaultSortDir="desc"
    skeletonRows={5}
  />
);

export default IncidentTable;
