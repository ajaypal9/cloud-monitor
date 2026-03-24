/**
 * Mock GraphQL Client
 * Uses Apollo Client with a custom link that intercepts queries
 * and returns mock data. No backend required.
 */

import { ApolloClient, InMemoryCache, ApolloLink, Observable } from '@apollo/client';
import { mockServices, mockIncidents } from './mockData.js';

// In-memory mutable store so mutations persist during session
let servicesStore = [...mockServices];
let incidentsStore = mockIncidents.map((i) => ({ ...i }));

const delay = (ms) => new Promise((res) => setTimeout(res, ms));

// Resolver map: operationName → async function returning data shape
const resolvers = {
  GetServices: async () => {
    await delay(600);
    return { data: { services: servicesStore } };
  },

  GetIncidents: async ({ variables }) => {
    await delay(500);
    const { severity, status, serviceName, page = 1, pageSize = 10 } = variables || {};

    let filtered = [...incidentsStore];

    if (severity && severity.length > 0) {
      filtered = filtered.filter((i) => severity.includes(i.severity));
    }
    if (status && status.length > 0) {
      filtered = filtered.filter((i) => status.includes(i.status));
    }
    if (serviceName) {
      filtered = filtered.filter((i) => i.serviceName === serviceName);
    }

    const total = filtered.length;
    const start = (page - 1) * pageSize;
    const items = filtered.slice(start, start + pageSize);

    return { data: { incidents: { items, total, page, pageSize } } };
  },

  UpdateIncidentStatus: async ({ variables }) => {
    await delay(400);
    const { id, status } = variables;
    const idx = incidentsStore.findIndex((i) => i.id === id);
    if (idx !== -1) {
      incidentsStore[idx] = {
        ...incidentsStore[idx],
        status,
        updatedAt: new Date().toISOString(),
      };
      return { data: { updateIncidentStatus: { ...incidentsStore[idx] } } };
    }
    return { errors: [{ message: 'Incident not found' }] };
  },

  UpdateIncidentNotes: async ({ variables }) => {
    await delay(300);
    const { id, notes } = variables;
    const idx = incidentsStore.findIndex((i) => i.id === id);
    if (idx !== -1) {
      incidentsStore[idx] = {
        ...incidentsStore[idx],
        notes,
        updatedAt: new Date().toISOString(),
      };
      return { data: { updateIncidentNotes: { ...incidentsStore[idx] } } };
    }
    return { errors: [{ message: 'Incident not found' }] };
  },
};

// Custom Apollo link that routes to mock resolvers
const mockLink = new ApolloLink((operation) => {
  return new Observable((observer) => {
    const { operationName, variables } = operation;
    const resolver = resolvers[operationName];

    if (!resolver) {
      observer.error(new Error(`No mock resolver for operation: ${operationName}`));
      return;
    }

    resolver({ variables })
      .then((result) => {
        observer.next(result);
        observer.complete();
      })
      .catch((err) => observer.error(err));
  });
});

export const apolloClient = new ApolloClient({
  link: mockLink,
  cache: new InMemoryCache({
    typePolicies: {
      Query: {
        fields: {
          incidents: {
            merge(existing, incoming) {
              return incoming;
            },
          },
        },
      },
    },
  }),
  defaultOptions: {
    watchQuery: { fetchPolicy: 'network-only' },
    query: { fetchPolicy: 'network-only' },
  },
});
