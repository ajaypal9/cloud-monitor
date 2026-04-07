/**
 * Dashboard Configuration
 * Central config driving all UI rendering — tabs, columns, filters, actions, side panel.
 * Adding a new column/filter/action = edit here only. No component changes needed.
 */

export const dashboardConfig = {
  tabs: [
    { id: 'services', label: 'Services', icon: 'cloud', roles: ['admin', 'operator', 'viewer'] },
    { id: 'incidents', label: 'Incidents', icon: 'warning', roles: ['admin', 'operator'] },
    { id: 'onboarding', label: 'Onboarding', icon: 'person', roles: ['admin', 'operator'] },
  ],

  serviceCard: {
    fields: [
      { id: 'status', label: 'Status', type: 'statusBadge' },
      { id: 'uptime', label: 'Uptime', type: 'uptime' },
      { id: 'lastChecked', label: 'Last Checked', type: 'relativeTime' },
      { id: 'openIncidents', label: 'Open Incidents', type: 'incidentCount' },
    ],
  },

  incidentTable: {
    columns: [
      { id: 'id', label: 'ID', field: 'id', type: 'text', sortable: true, width: 90 },
      { id: 'title', label: 'Title', field: 'title', type: 'link', sortable: true, flex: 1 },
      { id: 'serviceName', label: 'Service', field: 'serviceName', type: 'chip', sortable: true, width: 140 },
      { id: 'severity', label: 'Severity', field: 'severity', type: 'badge', sortable: true, width: 110 },
      { id: 'status', label: 'Status', field: 'status', type: 'statusChip', sortable: true, width: 130 },
      { id: 'assignee', label: 'Assignee', field: 'assignee', type: 'text', sortable: false, width: 130 },
      { id: 'createdAt', label: 'Created', field: 'createdAt', type: 'relativeTime', sortable: true, width: 140 },
    ],
    pageSize: 10,
  },

  filters: [
    {
      id: 'severity',
      label: 'Severity',
      type: 'multiSelect',
      field: 'severity',
      options: [
        { value: 'critical', label: 'Critical' },
        { value: 'high', label: 'High' },
        { value: 'medium', label: 'Medium' },
        { value: 'low', label: 'Low' },
      ],
    },
    {
      id: 'status',
      label: 'Status',
      type: 'multiSelect',
      field: 'status',
      options: [
        { value: 'open', label: 'Open' },
        { value: 'acknowledged', label: 'Acknowledged' },
        { value: 'resolved', label: 'Resolved' },
      ],
    },
    {
      id: 'service',
      label: 'Service',
      type: 'singleSelect',
      field: 'serviceName',
      optionsSource: 'services', // dynamically populated from services data
    },
  ],

  actions: [
    {
      id: 'acknowledge',
      label: 'Acknowledge',
      icon: 'check',
      roles: ['admin', 'operator'],
      applicableStatuses: ['open'],
      mutation: 'updateIncidentStatus',
      mutationPayload: { status: 'acknowledged' },
      successMessage: 'Incident acknowledged',
      color: 'warning',
    },
    {
      id: 'resolve',
      label: 'Resolve',
      icon: 'checkCircle',
      roles: ['admin', 'operator'],
      applicableStatuses: ['open', 'acknowledged'],
      mutation: 'updateIncidentStatus',
      mutationPayload: { status: 'resolved' },
      successMessage: 'Incident resolved',
      color: 'success',
    },
    {
      id: 'reopen',
      label: 'Reopen',
      icon: 'refresh',
      roles: ['admin'],
      applicableStatuses: ['resolved'],
      mutation: 'updateIncidentStatus',
      mutationPayload: { status: 'open' },
      successMessage: 'Incident reopened',
      color: 'error',
    },
  ],

  sidePanel: {
    sections: [
      {
        id: 'header',
        type: 'header',
        fields: ['title', 'severity', 'status'],
      },
      {
        id: 'details',
        label: 'Details',
        type: 'keyValue',
        fields: [
          { id: 'id', label: 'Incident ID', type: 'text' },
          { id: 'serviceName', label: 'Service', type: 'chip' },
          { id: 'assignee', label: 'Assignee', type: 'text' },
          { id: 'createdAt', label: 'Created', type: 'relativeTime' },
          { id: 'updatedAt', label: 'Last Updated', type: 'relativeTime' },
        ],
      },
      {
        id: 'notes',
        label: 'Notes',
        type: 'autoSaveTextArea',
        field: 'notes',
        debounceMs: 2000,
        mutation: 'updateIncidentNotes',
      },
    ],
  },

  autoRefresh: {
    intervalMs: 30000,
    defaultEnabled: false,
  },

  onboardingForm: {
    steps: [
      {
        id: "personal",
        label: "Personal Info",
        fields: [
          { id: "fullName", label: "Full Name", type: "text", required: true },
          { id: "email", label: "Email", type: "email", required: true }
        ]
      },
      {
        id: "address",
        label: "Address",
        fields: [
          { id: "country", label: "Country", type: "autocomplete-async", endpoint: "countries", required: true }
        ]
      },
      {
        id: "review",
        label: "Review & Submit",
        type: "review"
      }
    ]
  },
};

// Centralized severity config — single source of truth for colors/labels
export const SEVERITY_CONFIG = {
  // Slightly stronger alpha to make severity badges pop on dark backgrounds.
  critical: { label: 'Critical', color: '#ff1744', bg: 'rgba(255,23,68,0.18)', textColor: '#ff1744' },
  high: { label: 'High', color: '#ff6d00', bg: 'rgba(255,109,0,0.18)', textColor: '#ff6d00' },
  medium: { label: 'Medium', color: '#ffd600', bg: 'rgba(255,214,0,0.18)', textColor: '#b8a000' },
  low: { label: 'Low', color: '#00e676', bg: 'rgba(0,230,118,0.16)', textColor: '#00a152' },
};

export const STATUS_CONFIG = {
  // Slightly stronger alpha to improve perceived color saturation.
  healthy: { label: 'Healthy', color: '#00e676', bg: 'rgba(0,230,118,0.16)', dotColor: '#00e676' },
  degraded: { label: 'Degraded', color: '#ffd600', bg: 'rgba(255,214,0,0.16)', dotColor: '#ffd600' },
  down: { label: 'Down', color: '#ff1744', bg: 'rgba(255,23,68,0.16)', dotColor: '#ff1744' },
  open: { label: 'Open', color: '#42a5f5', bg: 'rgba(66,165,245,0.16)', dotColor: '#42a5f5' },
  acknowledged: { label: 'Acknowledged', color: '#ffa726', bg: 'rgba(255,167,38,0.16)', dotColor: '#ffa726' },
  resolved: { label: 'Resolved', color: '#66bb6a', bg: 'rgba(102,187,106,0.16)', dotColor: '#66bb6a' },
};


export const REGEX = {
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
};

/** @returns {string | null} Error message or null if valid */
export const getFieldError = (value, field) => {
  const raw = value === undefined || value === null ? '' : String(value);
  const v = raw.trim();
  if (field.required && !v) {
    return `${field.label || field.id} is required`;
  }
  if (!field.required && !v) {
    return null;
  }
  switch (field.type) {
    case 'text':
      return v.length < 2 ? 'Must be at least 2 characters' : null;
    case 'email':
      return REGEX.email.test(v) ? null : 'Enter a valid email address';
    case 'autocomplete-async':
      return field.required && !v ? 'Please select a country' : null;
    default:
      return null;
  }
};

export const validateField = (value, field) => !getFieldError(value, field);
