// Run with Node.js 22.7+ from this directory: node test.mjs
import assert from 'node:assert/strict';
import {step, check} from './controller.js';

for (let yaw = 0; yaw <= 360; yaw += 15) {
  for (const key of 'wasd') {
    for (const corrected of [false,true]) {
      const delta = step(key,yaw,corrected);
      const result = check(delta,yaw,key);
      assert.ok(result.moved);
      assert.equal(result.matches,corrected || yaw % 360 === 0);
      assert.ok(Math.abs(Math.hypot(...delta)-1) < 1e-9);
    }
  }
}
// Known world coordinates, independent of the projection function.
for (const [key, expected] of Object.entries({w:[1,0],a:[0,1],s:[-1,0],d:[0,-1]})) {
  const actual = step(key,90,true);
  assert.ok(actual.every((x,i)=> Math.abs(x-expected[i])<1e-9));
}
assert.equal(check([0,0],0,'w').matches,false);
console.log('Passed 100 controller pairs, four compass checks and the stationary case.');
