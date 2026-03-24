import { describe, it, expect } from 'vitest';
import { dashboardConfig, SEVERITY_CONFIG, STATUS_CONFIG } from '../config/dashboardConfig.js';

describe('dashboardConfig structure', () => {
  it('has tabs with required fields', () => {
    expect(dashboardConfig.tabs.length).toBeGreaterThan(0);
    dashboardConfig.tabs.forEach((tab) => {
      expect(tab).toHaveProperty('id');
      expect(tab).toHaveProperty('label');
      expect(tab).toHaveProperty('roles');
      expect(Array.isArray(tab.roles)).toBe(true);
    });
  });

  it('incident table columns all have required fields', () => {
    dashboardConfig.incidentTable.columns.forEach((col) => {
      expect(col).toHaveProperty('id');
      expect(col).toHaveProperty('label');
      expect(col).toHaveProperty('field');
      expect(col).toHaveProperty('type');
    });
  });

  it('has all 7 required column types from assessment', () => {
    const cols = dashboardConfig.incidentTable.columns;
    expect(cols.find((c) => c.field === 'id' && c.type === 'text')).toBeTruthy();
    expect(cols.find((c) => c.field === 'title' && c.type === 'link')).toBeTruthy();
    expect(cols.find((c) => c.field === 'serviceName' && c.type === 'chip')).toBeTruthy();
    expect(cols.find((c) => c.field === 'severity' && c.type === 'badge')).toBeTruthy();
    expect(cols.find((c) => c.field === 'status' && c.type === 'statusChip')).toBeTruthy();
    expect(cols.find((c) => c.field === 'assignee' && c.type === 'text')).toBeTruthy();
    expect(cols.find((c) => c.field === 'createdAt' && c.type === 'relativeTime')).toBeTruthy();
  });

  it('filters have required fields and correct types', () => {
    dashboardConfig.filters.forEach((filter) => {
      expect(filter).toHaveProperty('id');
      expect(filter).toHaveProperty('label');
      expect(filter).toHaveProperty('type');
      expect(['multiSelect', 'singleSelect']).toContain(filter.type);
    });
  });

  it('has severity, status, service filters as required', () => {
    const ids = dashboardConfig.filters.map((f) => f.id);
    expect(ids).toContain('severity');
    expect(ids).toContain('status');
    expect(ids).toContain('service');
  });

  it('severity filter is multiSelect with correct options', () => {
    const sev = dashboardConfig.filters.find((f) => f.id === 'severity');
    expect(sev.type).toBe('multiSelect');
    const values = sev.options.map((o) => o.value);
    expect(values).toContain('critical');
    expect(values).toContain('high');
    expect(values).toContain('medium');
    expect(values).toContain('low');
  });

  it('actions have required fields', () => {
    dashboardConfig.actions.forEach((action) => {
      expect(action).toHaveProperty('id');
      expect(action).toHaveProperty('roles');
      expect(action).toHaveProperty('applicableStatuses');
      expect(action).toHaveProperty('mutation');
      expect(action).toHaveProperty('mutationPayload');
      expect(action).toHaveProperty('successMessage');
    });
  });

  it('side panel sections cover header, details, and notes', () => {
    const ids = dashboardConfig.sidePanel.sections.map((s) => s.id);
    expect(ids).toContain('header');
    expect(ids).toContain('details');
    expect(ids).toContain('notes');
  });

  it('notes section has debounceMs set', () => {
    const notes = dashboardConfig.sidePanel.sections.find((s) => s.id === 'notes');
    expect(notes.debounceMs).toBe(2000);
  });
});

describe('SEVERITY_CONFIG', () => {
  it('has entries for all four severity levels', () => {
    ['critical', 'high', 'medium', 'low'].forEach((level) => {
      expect(SEVERITY_CONFIG[level]).toBeDefined();
      expect(SEVERITY_CONFIG[level]).toHaveProperty('label');
      expect(SEVERITY_CONFIG[level]).toHaveProperty('color');
      expect(SEVERITY_CONFIG[level]).toHaveProperty('bg');
    });
  });
});

describe('STATUS_CONFIG', () => {
  it('has entries for all service and incident statuses', () => {
    ['healthy', 'degraded', 'down', 'open', 'acknowledged', 'resolved'].forEach((status) => {
      expect(STATUS_CONFIG[status]).toBeDefined();
      expect(STATUS_CONFIG[status]).toHaveProperty('label');
      expect(STATUS_CONFIG[status]).toHaveProperty('dotColor');
    });
  });
});
