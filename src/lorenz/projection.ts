import type { ProjectionSettings } from './types';

export function projectPoints3DTo2D(
  points3D: Float32Array,
  settings: ProjectionSettings
): Float32Array {
  const { width, height, rotX, rotY, scale } = settings;
  const numPoints = points3D.length / 3;
  const points2D = new Float32Array(numPoints * 2);

  // Precompute rotation matrices
  const cosX = Math.cos(rotX);
  const sinX = Math.sin(rotX);
  const cosY = Math.cos(rotY);
  const sinY = Math.sin(rotY);

  // Center of canvas
  const cx = width / 2;
  const cy = height / 2;

  // Base scale factor (adjusted for typical Lorenz attractor size)
  const baseScale = Math.min(width, height) / 80;

  for (let i = 0; i < numPoints; i++) {
    let x = points3D[i * 3];
    let y = points3D[i * 3 + 1];
    let z = points3D[i * 3 + 2];

    // Center around typical Lorenz attractor center (0, 0, ~27)
    z -= 27;

    // Rotate around Y axis
    const x1 = x * cosY - z * sinY;
    const z1 = x * sinY + z * cosY;

    // Rotate around X axis
    const y1 = y * cosX - z1 * sinX;

    // Project to 2D (orthographic)
    points2D[i * 2] = cx + x1 * baseScale * scale;
    points2D[i * 2 + 1] = cy - y1 * baseScale * scale;
  }

  return points2D;
}
