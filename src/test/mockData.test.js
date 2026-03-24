import { describe, it, expect } from 'vitest';
import { mockServices, mockIncidents } from '../graphql/mockData.js';

describe('mockData', () => {
  describe('mockServices', () => {
    it('has at least one service', () => {
      expect(mockServices.length).toBeGreaterThan(0);
    });

    it('each service has required fields', () => {
      mockServices.forEach((service) => {
        expect(service).toHaveProperty('id');
        expect(service).toHaveProperty('name');
        expect(service).toHaveProperty('status');
        expect(service).toHaveProperty('uptime');
        expect(service).toHaveProperty('lastChecked');
        expect(service).toHaveProperty('openIncidents');
      });
    });

    it('service status values are valid', () => {
      const validStatuses = ['healthy', 'degraded', 'down'];
      mockServices.forEach((s) => {
        expect(validStatuses).toContain(s.status);
      });
    });

    it('uptime is between 0 and 100', () => {
      mockServices.forEach((s) => {
        expect(s.uptime).toBeGreaterThanOrEqual(0);
        expect(s.uptime).toBeLessThanOrEqual(100);
      });
    });
  });

  describe('mockIncidents', () => {
    it('has at least 10 incidents for pagination testing', () => {
      expect(mockIncidents.length).toBeGreaterThanOrEqual(10);
    });

    it('each incident has all required fields', () => {
      mockIncidents.forEach((inc) => {
        expect(inc).toHaveProperty('id');
        expect(inc).toHaveProperty('title');
        expect(inc).toHaveProperty('serviceName');
        expect(inc).toHaveProperty('severity');
        expect(inc).toHaveProperty('status');
        expect(inc).toHaveProperty('assignee');
        expect(inc).toHaveProperty('createdAt');
        expect(inc).toHaveProperty('updatedAt');
        expect(inc).toHaveProperty('notes');
      });
    });

    it('severity values are valid', () => {
      const valid = ['critical', 'high', 'medium', 'low'];
      mockIncidents.forEach((i) => {
        expect(valid).toContain(i.severity);
      });
    });

    it('status values are valid', () => {
      const valid = ['open', 'acknowledged', 'resolved'];
      mockIncidents.forEach((i) => {
        expect(valid).toContain(i.status);
      });
    });

    it('IDs follow INC-XXXX format', () => {
      mockIncidents.forEach((i) => {
        expect(i.id).toMatch(/^INC-\d{4}$/);
      });
    });

    it('has incidents across multiple services', () => {
      const services = new Set(mockIncidents.map((i) => i.serviceName));
      expect(services.size).toBeGreaterThan(1);
    });

    it('has mixed statuses for filter testing', () => {
      const statuses = new Set(mockIncidents.map((i) => i.status));
      expect(statuses.size).toBeGreaterThan(1);
    });
  });
});
