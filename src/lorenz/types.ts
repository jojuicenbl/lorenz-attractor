export type LorenzParams = {
  sigma: number;
  rho: number;
  beta: number;
  x0: number;
  y0: number;
  z0: number;
  dt: number;
  steps: number;
};

export type ProjectionSettings = {
  width: number;
  height: number;
  rotX: number;
  rotY: number;
  scale: number;
};

export type ColorMode = 'fixed' | 'timeGradient' | 'positionGradient';

export type RenderSettings = {
  lineWidth: number;
  backgroundColor: string;
  baseColor: string;
  colorMode: ColorMode;
  gradientStartColor: string;
  gradientEndColor: string;
  smoothFactor?: number;
};

export const DEFAULT_LORENZ_PARAMS: LorenzParams = {
  sigma: 10,
  rho: 28,
  beta: 8 / 3,
  x0: 1,
  y0: 1,
  z0: 1,
  dt: 0.01,
  steps: 100000,
};

export const DEFAULT_PROJECTION: ProjectionSettings = {
  width: 800,
  height: 600,
  rotX: 0.3,
  rotY: 0.8,
  scale: 1,
};

export const DEFAULT_RENDER: RenderSettings = {
  lineWidth: 0.5,
  backgroundColor: '#0a0a0f',
  baseColor: '#6366f1',
  colorMode: 'timeGradient',
  gradientStartColor: '#6366f1',
  gradientEndColor: '#ec4899',
  smoothFactor: 1,
};
