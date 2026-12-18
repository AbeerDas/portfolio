// Trackpads keep sending deltas long after the fingers leave the glass.
// Count a burst once. A reversal or a fresh flick can interrupt the tail.
export function createWheelStep() {
  let lastInput = -Infinity;
  let lastTurn = -Infinity;
  let taken = 0;
  let distance = 0;
  let slowest = Infinity;

  return (dy: number, now: number) => {
    const speed = Math.abs(dy);
    const direction = Math.sign(dy);
    const freshFlick =
      now - lastTurn > 260 && speed >= Math.max(12, slowest * 3);
    if (now - lastInput > 150 || freshFlick) {
      taken = 0;
      distance = 0;
      slowest = Infinity;
    }
    lastInput = now;
    if (direction === taken) {
      slowest = Math.min(slowest, speed);
      distance = 0;
      return 0;
    }

    if (Math.sign(distance) !== direction) distance = 0;
    distance += dy;
    if (Math.abs(distance) < 24) return 0;
    lastTurn = now;
    slowest = Infinity;
    taken = direction;
    distance = 0;
    return direction;
  };
}
