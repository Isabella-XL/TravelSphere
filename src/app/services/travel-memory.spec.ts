
import { TravelMemory } from './travel-memory';

describe('TravelMemory', () => {
  it('should have the expected properties', () => {
const memory: TravelMemory = {
  id: 1,
  placeName: 'Paris',
  latitude: 48.8566,
  longitude: 2.3522,
  memoryText: 'A wonderful trip.'
};

expect(memory.placeName).toBe('Paris');
expect(memory.latitude).toBe(48.8566);
  });
});
