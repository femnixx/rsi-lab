// Clock service — injectable for testable time (PC-SP-03/05/07)
export class Clock {
  now() {
    return new Date();
  }
}

export const defaultClock = new Clock();
