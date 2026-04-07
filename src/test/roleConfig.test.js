import { describe, it, expect } from 'vitest';
import { canAccess, getVisibleTabs, getAvailableActions, ROLES } from '../roles/roleConfig.js';
import { dashboardConfig } from '../config/dashboardConfig.js';

describe('canAccess', () => {
  it('returns true when role is in allowedRoles', () => {
    expect(canAccess(ROLES.ADMIN, ['admin', 'operator'])).toBe(true);
  });

  it('returns false when role is not in allowedRoles', () => {
    expect(canAccess(ROLES.VIEWER, ['admin', 'operator'])).toBe(false);
  });

  it('returns true when allowedRoles is empty (open access)', () => {
    expect(canAccess(ROLES.VIEWER, [])).toBe(true);
  });

  it('returns true when allowedRoles is undefined', () => {
    expect(canAccess(ROLES.VIEWER, undefined)).toBe(true);
  });
});

describe('getVisibleTabs', () => {
  const tabs = dashboardConfig.tabs;

  it('admin sees all tabs', () => {
    const visible = getVisibleTabs(tabs, ROLES.ADMIN);
    expect(visible.map((t) => t.id)).toEqual(['services', 'incidents', 'onboarding']);
  });

  it('operator sees all tabs', () => {
    const visible = getVisibleTabs(tabs, ROLES.OPERATOR);
    expect(visible.map((t) => t.id)).toEqual(['services', 'incidents', 'onboarding']);
  });

  it('viewer only sees services tab', () => {
    const visible = getVisibleTabs(tabs, ROLES.VIEWER);
    expect(visible.map((t) => t.id)).toEqual(['services']);
    expect(visible.find((t) => t.id === 'incidents')).toBeUndefined();
  });
});

describe('getAvailableActions', () => {
  const actions = dashboardConfig.actions;

  it('admin can acknowledge an open incident', () => {
    const available = getAvailableActions(actions, ROLES.ADMIN, 'open');
    const ids = available.map((a) => a.id);
    expect(ids).toContain('acknowledge');
    expect(ids).toContain('resolve');
  });

  it('admin can reopen a resolved incident', () => {
    const available = getAvailableActions(actions, ROLES.ADMIN, 'resolved');
    expect(available.map((a) => a.id)).toContain('reopen');
  });

  it('viewer gets no actions', () => {
    const available = getAvailableActions(actions, ROLES.VIEWER, 'open');
    expect(available).toHaveLength(0);
  });

  it('operator cannot reopen (admin only)', () => {
    const available = getAvailableActions(actions, ROLES.OPERATOR, 'resolved');
    expect(available.find((a) => a.id === 'reopen')).toBeUndefined();
  });

  it('acknowledge not available on resolved incidents', () => {
    const available = getAvailableActions(actions, ROLES.ADMIN, 'resolved');
    expect(available.find((a) => a.id === 'acknowledge')).toBeUndefined();
  });
});
