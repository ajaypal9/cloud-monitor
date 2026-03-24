import { gql } from '@apollo/client';

export const GET_SERVICES = gql`
  query GetServices {
    services {
      id
      name
      status
      uptime
      lastChecked
      openIncidents
    }
  }
`;

export const GET_INCIDENTS = gql`
  query GetIncidents(
    $severity: [String]
    $status: [String]
    $serviceName: String
    $page: Int
    $pageSize: Int
  ) {
    incidents(
      severity: $severity
      status: $status
      serviceName: $serviceName
      page: $page
      pageSize: $pageSize
    ) {
      items {
        id
        title
        serviceName
        severity
        status
        assignee
        createdAt
        updatedAt
        notes
        description
      }
      total
      page
      pageSize
    }
  }
`;

export const UPDATE_INCIDENT_STATUS = gql`
  mutation UpdateIncidentStatus($id: String!, $status: String!) {
    updateIncidentStatus(id: $id, status: $status) {
      id
      status
      updatedAt
    }
  }
`;

export const UPDATE_INCIDENT_NOTES = gql`
  mutation UpdateIncidentNotes($id: String!, $notes: String!) {
    updateIncidentNotes(id: $id, notes: $notes) {
      id
      notes
      updatedAt
    }
  }
`;
