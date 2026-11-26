import { TestBed } from '@angular/core/testing';
import { TravelMemory } from './travel-memory';

describe('TravelMemory', () => {
  let service: TravelMemory;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TravelMemory);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
