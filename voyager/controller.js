// Coordinates on the floor are east and north. Yaw increases clockwise.
export const inputs = {w:[0,1], a:[-1,0], s:[0,-1], d:[1,0]};

export function step(key, yaw, corrected) {
  const [right, forward] = inputs[key];
  const theta = corrected ? yaw * Math.PI / 180 : 0;
  return [
    right * Math.cos(theta) + forward * Math.sin(theta),
    forward * Math.cos(theta) - right * Math.sin(theta)
  ];
}

// Project the actual displacement independently of the movement code.
export function view([east,north], yaw) {
  const bearing = Math.atan2(east,north) - yaw * Math.PI / 180;
  const distance = Math.hypot(east,north);
  return [distance * Math.sin(bearing), distance * Math.cos(bearing)];
}

export function check(delta, yaw, key) {
  const distance = Math.hypot(...delta);
  const [x,z] = view(delta,yaw);
  const [u,v] = inputs[key];
  const alignment = distance ? (x*u + z*v) / distance : 0;
  return { moved: distance > 1e-6, matches: alignment >= 1 - 1e-6, alignment };
}
