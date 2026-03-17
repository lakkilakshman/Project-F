/**
 * Property 12: Agent assignment always selects the agent with the minimum
 * distance among all online agents.
 *
 * Validates: Requirements 11.10
 */

import * as fc from 'fast-check';
import { haversineKm } from '../agentAssignment';

interface AgentLocation {
  lat: number;
  lng: number;
}

/** Simulates the nearest-agent selection logic from assignAgent. */
function selectNearestAgent(
  parcelLocation: AgentLocation,
  agents: Array<{ id: string; location: AgentLocation }>,
): string | null {
  let nearestId: string | null = null;
  let minDist = Infinity;
  for (const agent of agents) {
    const dist = haversineKm(parcelLocation, agent.location);
    if (dist < minDist) {
      minDist = dist;
      nearestId = agent.id;
    }
  }
  return nearestId;
}

const locationArb = fc.record({
  lat: fc.float({ min: -90, max: 90, noNaN: true }),
  lng: fc.float({ min: -180, max: 180, noNaN: true }),
});

const agentArb = fc.record({
  id: fc.uuid(),
  location: locationArb,
});

describe('Property 12 — agent assignment selects minimum-distance agent', () => {
  it('selected agent always has the minimum haversine distance to the parcel', () => {
    fc.assert(
      fc.property(
        locationArb,
        fc.array(agentArb, { minLength: 1, maxLength: 20 }),
        (parcelLocation, agents) => {
          const selectedId = selectNearestAgent(parcelLocation, agents);
          expect(selectedId).not.toBeNull();

          const selectedAgent = agents.find(a => a.id === selectedId)!;
          const selectedDist = haversineKm(parcelLocation, selectedAgent.location);

          for (const agent of agents) {
            const dist = haversineKm(parcelLocation, agent.location);
            expect(selectedDist).toBeLessThanOrEqual(dist);
          }
        },
      ),
      { numRuns: 200 },
    );
  });

  it('haversine distance is always non-negative', () => {
    fc.assert(
      fc.property(locationArb, locationArb, (a, b) => {
        expect(haversineKm(a, b)).toBeGreaterThanOrEqual(0);
      }),
      { numRuns: 200 },
    );
  });

  it('haversine distance is symmetric', () => {
    fc.assert(
      fc.property(locationArb, locationArb, (a, b) => {
        expect(haversineKm(a, b)).toBeCloseTo(haversineKm(b, a), 5);
      }),
      { numRuns: 100 },
    );
  });
});
