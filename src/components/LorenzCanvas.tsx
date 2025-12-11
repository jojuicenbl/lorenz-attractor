import { useRef, useEffect, useCallback } from 'react';
import { projectPoints3DTo2D, renderLorenz, setupCanvas } from '../lorenz';
import type { ProjectionSettings, RenderSettings } from '../lorenz';

type Props = {
  points3D: Float32Array | null;
  projection: ProjectionSettings;
  render: RenderSettings;
  onProjectionChange: (p: Partial<ProjectionSettings>) => void;
  onPoints2DChange?: (points: Float32Array) => void;
};

export function LorenzCanvas({
  points3D,
  projection,
  render,
  onProjectionChange,
  onPoints2DChange,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container || !points3D) return;

    const rect = container.getBoundingClientRect();
    const ctx = setupCanvas(canvas, { width: rect.width, height: rect.height });
    if (!ctx) return;

    const projectionWithSize = {
      ...projection,
      width: rect.width,
      height: rect.height,
    };

    const points2D = projectPoints3DTo2D(points3D, projectionWithSize);
    onPoints2DChange?.(points2D);
    renderLorenz(ctx, points2D, render);
  }, [points3D, projection, render, onPoints2DChange]);

  useEffect(() => {
    draw();

    const handleResize = () => draw();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [draw]);

  // Mouse drag for rotation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let isDragging = false;
    let lastX = 0;
    let lastY = 0;

    const handleMouseDown = (e: MouseEvent) => {
      isDragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;

      onProjectionChange({
        rotY: projection.rotY + dx * 0.01,
        rotX: projection.rotX + dy * 0.01,
      });
    };

    const handleMouseUp = () => {
      isDragging = false;
    };

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta = e.deltaY > 0 ? 0.9 : 1.1;
      onProjectionChange({
        scale: Math.max(0.1, Math.min(10, projection.scale * delta)),
      });
    };

    canvas.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    canvas.addEventListener('wheel', handleWheel, { passive: false });

    return () => {
      canvas.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      canvas.removeEventListener('wheel', handleWheel);
    };
  }, [projection, onProjectionChange]);

  return (
    <div ref={containerRef} className="flex-1 w-full h-full relative">
      <canvas
        ref={canvasRef}
        className="absolute inset-0 cursor-grab active:cursor-grabbing"
      />
    </div>
  );
}
