import { useState, useEffect, useCallback, useRef } from 'react';
import { LorenzCanvas } from './components/LorenzCanvas';
import { LorenzControls } from './components/LorenzControls';
import { generateLorenzPoints } from './lorenz';
import {
  DEFAULT_LORENZ_PARAMS,
  DEFAULT_PROJECTION,
  DEFAULT_RENDER,
} from './lorenz';
import type { LorenzParams, ProjectionSettings, RenderSettings } from './lorenz';
import { downloadSVG, pointsToSVGPath } from './lorenz';

const WORKER_THRESHOLD = 200000;

function App() {
  const [lorenz, setLorenz] = useState<LorenzParams>(DEFAULT_LORENZ_PARAMS);
  const [projection, setProjection] = useState<ProjectionSettings>(DEFAULT_PROJECTION);
  const [render, setRender] = useState<RenderSettings>(DEFAULT_RENDER);
  const [points3D, setPoints3D] = useState<Float32Array | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  const workerRef = useRef<Worker | null>(null);
  const debounceRef = useRef<number | null>(null);
  const projectedPointsRef = useRef<Float32Array | null>(null);

  // Generate points
  const generatePoints = useCallback((params: LorenzParams) => {
    // Clear previous debounce
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    debounceRef.current = window.setTimeout(() => {
      if (params.steps >= WORKER_THRESHOLD) {
        // Use Web Worker for heavy computation
        setIsLoading(true);
        setProgress(0);

        if (workerRef.current) {
          workerRef.current.terminate();
        }

        const worker = new Worker(
          new URL('./lorenz/worker.ts', import.meta.url),
          { type: 'module' }
        );

        worker.onmessage = (e) => {
          if (e.data.type === 'progress') {
            setProgress(e.data.progress);
          } else if (e.data.type === 'done') {
            setPoints3D(e.data.points);
            setIsLoading(false);
            setProgress(1);
          }
        };

        worker.postMessage(params);
        workerRef.current = worker;
      } else {
        // Direct computation for smaller datasets
        setIsLoading(true);
        requestAnimationFrame(() => {
          const points = generateLorenzPoints(params);
          setPoints3D(points);
          setIsLoading(false);
          setProgress(1);
        });
      }
    }, 150);
  }, []);

  // Initial generation
  useEffect(() => {
    generatePoints(lorenz);
    return () => {
      if (workerRef.current) {
        workerRef.current.terminate();
      }
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, []);

  // Regenerate on lorenz params change
  const handleLorenzChange = useCallback(
    (params: Partial<LorenzParams>) => {
      const newLorenz = { ...lorenz, ...params };
      setLorenz(newLorenz);
      generatePoints(newLorenz);
    },
    [lorenz, generatePoints]
  );

  const handleProjectionChange = useCallback(
    (settings: Partial<ProjectionSettings>) => {
      setProjection((prev) => ({ ...prev, ...settings }));
    },
    []
  );

  const handleRenderChange = useCallback(
    (settings: Partial<RenderSettings>) => {
      setRender((prev) => ({ ...prev, ...settings }));
    },
    []
  );

  const handleProjectedPoints = useCallback((points: Float32Array) => {
    projectedPointsRef.current = points;
  }, []);

  const handleExport = useCallback(() => {
    const canvas = document.querySelector('canvas');
    if (!canvas) return;

    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const now = new Date();
      const timestamp = now
        .toISOString()
        .replace(/[-:]/g, '')
        .replace('T', '-')
        .slice(0, 15);
      a.download = `lorenz-${timestamp}.png`;
      a.href = url;
      a.click();
      URL.revokeObjectURL(url);
    }, 'image/png');
  }, []);

  const handleExportSvg = useCallback(() => {
    const points2D = projectedPointsRef.current;
    if (!points2D) return;

    const canvas = document.querySelector('canvas');
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();

    const svg = pointsToSVGPath(points2D, rect.width, rect.height, {
      stroke: render.colorMode === 'fixed' ? render.baseColor : render.gradientEndColor,
      strokeWidth: render.lineWidth,
      background: render.backgroundColor,
      sampleStep: render.smoothFactor ?? 1,
    });

    downloadSVG(svg, 'lorenz-attractor.svg');
  }, [render]);

  return (
    <div className="flex h-screen w-screen bg-gray-950">
      <LorenzControls
        lorenz={lorenz}
        projection={projection}
        render={render}
        isLoading={isLoading}
        progress={progress}
        onLorenzChange={handleLorenzChange}
        onProjectionChange={handleProjectionChange}
        onRenderChange={handleRenderChange}
        onExport={handleExport}
        onExportSvg={handleExportSvg}
      />
      <LorenzCanvas
        points3D={points3D}
        projection={projection}
        render={render}
        onProjectionChange={handleProjectionChange}
        onPoints2DChange={handleProjectedPoints}
      />
    </div>
  );
}

export default App;
