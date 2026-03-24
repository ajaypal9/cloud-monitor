/**
 * Role Configuration
 * All role-based visibility decisions are made here.
 * Components never hardcode role checks — they call these helpers.
 */

export const ROLES = {
  ADMIN: 'admin',
  OPERATOR: 'operator',
  VIEWER: 'viewer',
};

export const DEFAULT_ROLE = ROLES.ADMIN;

/**
 * Check if a role can access a feature
 * @param {string} userRole
 * @param {string[]} allowedRoles
 */
export const canAccess = (userRole, allowedRoles) => {
  if (!allowedRoles || allowedRoles.length === 0) return true;
  return allowedRoles.includes(userRole);
};

/**
 * Filter tabs visible to the current role
 */
export const getVisibleTabs = (tabs, userRole) =>
  tabs.filter((tab) => canAccess(userRole, tab.roles));

/**
 * Filter actions available for a given role and incident status
 */
export const getAvailableActions = (actions, userRole, incidentStatus) =>
  actions.filter(
    (action) =>
      canAccess(userRole, action.roles) &&
      action.applicableStatuses.includes(incidentStatus)
  );
