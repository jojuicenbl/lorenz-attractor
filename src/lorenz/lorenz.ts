import type { LorenzParams } from './types';

export function generateLorenzPoints(params: LorenzParams): Float32Array {
  const { sigma, rho, beta, x0, y0, z0, dt, steps } = params;
  const points = new Float32Array(steps * 3);

  let x = x0;
  let y = y0;
  let z = z0;

  for (let i = 0; i < steps; i++) {
    points[i * 3] = x;
    points[i * 3 + 1] = y;
    points[i * 3 + 2] = z;

    // Lorenz equations (Euler integration)
    const dx = sigma * (y - x);
    const dy = x * (rho - z) - y;
    const dz = x * y - beta * z;

    x += dx * dt;
    y += dy * dt;
    z += dz * dt;
  }

  return points;
}
