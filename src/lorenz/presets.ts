import type { LorenzParams } from './types';

export type Preset = {
  name: string;
  params: Partial<LorenzParams>;
};

export const PRESETS: Preset[] = [
  {
    name: 'Classic Lorenz',
    params: {
      sigma: 10,
      rho: 28,
      beta: 8 / 3,
      x0: 1,
      y0: 1,
      z0: 1,
    },
  },
  {
    name: 'Wide Wings',
    params: {
      sigma: 14,
      rho: 28,
      beta: 2.5,
      x0: 0.1,
      y0: 0.1,
      z0: 0.1,
    },
  },
  {
    name: 'High Rho',
    params: {
      sigma: 10,
      rho: 45,
      beta: 8 / 3,
      x0: 1,
      y0: 1,
      z0: 1,
    },
  },
  {
    name: 'Tight Spiral',
    params: {
      sigma: 16,
      rho: 35,
      beta: 4,
      x0: 0.5,
      y0: 0.5,
      z0: 20,
    },
  },
  {
    name: 'Chaotic Dance',
    params: {
      sigma: 12,
      rho: 32,
      beta: 2,
      x0: 5,
      y0: 5,
      z0: 5,
    },
  },
];

export function randomLorenzParams(): Partial<LorenzParams> {
  return {
    sigma: 5 + Math.random() * 25,
    rho: 15 + Math.random() * 35,
    beta: 1 + Math.random() * 6,
    x0: -10 + Math.random() * 20,
    y0: -10 + Math.random() * 20,
    z0: Math.random() * 30,
  };
}

export function randomSafeParams(): Partial<LorenzParams> {
  // Parameters more likely to produce aesthetically pleasing results
  return {
    sigma: 8 + Math.random() * 8,
    rho: 24 + Math.random() * 12,
    beta: 2 + Math.random() * 2,
    x0: -2 + Math.random() * 4,
    y0: -2 + Math.random() * 4,
    z0: 20 + Math.random() * 10,
  };
}
