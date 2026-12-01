import { Clock } from '../../../src/shared/application/clock';

export class FixedClock implements Clock {
  constructor(private current: Date = new Date('2026-01-15T12:00:00Z')) {}

  now(): Date {
    return new Date(this.current);
  }

  travelTo(date: Date) {
    this.current = date;
  }
}
