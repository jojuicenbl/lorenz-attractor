import type { LorenzParams } from './types';

self.onmessage = (e: MessageEvent<LorenzParams>) => {
  const params = e.data;
  const { sigma, rho, beta, x0, y0, z0, dt, steps } = params;
  const points = new Float32Array(steps * 3);

  let x = x0;
  let y = y0;
  let z = z0;

  const progressInterval = Math.floor(steps / 10);

  for (let i = 0; i < steps; i++) {
    points[i * 3] = x;
    points[i * 3 + 1] = y;
    points[i * 3 + 2] = z;

    const dx = sigma * (y - x);
    const dy = x * (rho - z) - y;
    const dz = x * y - beta * z;

    x += dx * dt;
    y += dy * dt;
    z += dz * dt;

    // Report progress
    if (i % progressInterval === 0) {
      self.postMessage({ type: 'progress', progress: i / steps });
    }
  }

  self.postMessage({ type: 'done', points }, { transfer: [points.buffer] });
};
