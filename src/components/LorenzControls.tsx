import { Slider } from './Slider';
import {
  PRESETS,
  randomLorenzParams,
  randomSafeParams,
} from '../lorenz/presets';
import type {
  LorenzParams,
  ProjectionSettings,
  RenderSettings,
  ColorMode,
} from '../lorenz';

type Props = {
  lorenz: LorenzParams;
  projection: ProjectionSettings;
  render: RenderSettings;
  isLoading: boolean;
  progress: number;
  onLorenzChange: (params: Partial<LorenzParams>) => void;
  onProjectionChange: (settings: Partial<ProjectionSettings>) => void;
  onRenderChange: (settings: Partial<RenderSettings>) => void;
  onExport: () => void;
  onExportSvg: () => void;
};

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="border-b border-white/10 pb-4">
      <h3 className="text-xs uppercase tracking-wider text-gray-500 mb-3">
        {title}
      </h3>
      <div className="flex flex-col gap-3">{children}</div>
    </div>
  );
}

export function LorenzControls({
  lorenz,
  projection,
  render,
  isLoading,
  progress,
  onLorenzChange,
  onProjectionChange,
  onRenderChange,
  onExport,
  onExportSvg,
}: Props) {
  const handlePresetChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const preset = PRESETS.find((p) => p.name === e.target.value);
    if (preset) {
      onLorenzChange(preset.params);
    }
  };

  const handleRandom = () => {
    onLorenzChange(randomLorenzParams());
  };

  const handleRandomSafe = () => {
    onLorenzChange(randomSafeParams());
  };

  const formatSteps = (v: number) => {
    if (v >= 1000000) return `${(v / 1000000).toFixed(1)}M`;
    if (v >= 1000) return `${(v / 1000).toFixed(0)}K`;
    return v.toString();
  };

  return (
    <div className="sidebar w-72 h-full bg-gray-900/95 border-r border-white/10 flex flex-col overflow-y-auto">
      <div className="p-4 border-b border-white/10">
        <h1 className="text-lg font-semibold text-white">Lorenz Attractor</h1>
        <p className="text-xs text-gray-500 mt-1">
          {formatSteps(lorenz.steps)} points
          {isLoading && ` (${Math.round(progress * 100)}%)`}
        </p>
      </div>

      <div className="flex-1 p-4 flex flex-col gap-4">
        <Section title="Presets & Random">
          <select
            onChange={handlePresetChange}
            className="w-full bg-gray-800 text-gray-300 text-sm rounded px-2 py-1.5 border border-white/10"
            defaultValue=""
          >
            <option value="" disabled>
              Select preset...
            </option>
            {PRESETS.map((p) => (
              <option key={p.name} value={p.name}>
                {p.name}
              </option>
            ))}
          </select>
          <div className="flex gap-2">
            <button
              onClick={handleRandom}
              className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white text-sm rounded px-3 py-1.5 transition-colors"
            >
              Random
            </button>
            <button
              onClick={handleRandomSafe}
              className="flex-1 bg-gray-700 hover:bg-gray-600 text-white text-sm rounded px-3 py-1.5 transition-colors"
            >
              Safe Random
            </button>
          </div>
        </Section>

        <Section title="System Parameters">
          <Slider
            label="Sigma (σ)"
            value={lorenz.sigma}
            min={0}
            max={50}
            step={0.1}
            onChange={(v) => onLorenzChange({ sigma: v })}
          />
          <Slider
            label="Rho (ρ)"
            value={lorenz.rho}
            min={0}
            max={50}
            step={0.1}
            onChange={(v) => onLorenzChange({ rho: v })}
          />
          <Slider
            label="Beta (β)"
            value={lorenz.beta}
            min={0}
            max={10}
            step={0.01}
            onChange={(v) => onLorenzChange({ beta: v })}
          />
        </Section>

        <Section title="Initial Conditions">
          <Slider
            label="X₀"
            value={lorenz.x0}
            min={-20}
            max={20}
            step={0.1}
            onChange={(v) => onLorenzChange({ x0: v })}
          />
          <Slider
            label="Y₀"
            value={lorenz.y0}
            min={-20}
            max={20}
            step={0.1}
            onChange={(v) => onLorenzChange({ y0: v })}
          />
          <Slider
            label="Z₀"
            value={lorenz.z0}
            min={-20}
            max={20}
            step={0.1}
            onChange={(v) => onLorenzChange({ z0: v })}
          />
        </Section>

        <Section title="Integration">
          <Slider
            label="Time Step (dt)"
            value={lorenz.dt}
            min={0.001}
            max={0.05}
            step={0.001}
            onChange={(v) => onLorenzChange({ dt: v })}
            formatValue={(v) => v.toFixed(3)}
          />
          <Slider
            label="Iterations"
            value={lorenz.steps}
            min={10000}
            max={2000000}
            step={10000}
            onChange={(v) => onLorenzChange({ steps: v })}
            formatValue={formatSteps}
          />
        </Section>

        <Section title="View">
          <Slider
            label="Rotation X"
            value={(projection.rotX * 180) / Math.PI}
            min={0}
            max={180}
            step={1}
            onChange={(v) =>
              onProjectionChange({ rotX: (v * Math.PI) / 180 })
            }
            formatValue={(v) => `${Math.round(v)}°`}
          />
          <Slider
            label="Rotation Y"
            value={(projection.rotY * 180) / Math.PI}
            min={0}
            max={360}
            step={1}
            onChange={(v) =>
              onProjectionChange({ rotY: (v * Math.PI) / 180 })
            }
            formatValue={(v) => `${Math.round(v)}°`}
          />
          <Slider
            label="Scale"
            value={projection.scale}
            min={0.1}
            max={10}
            step={0.1}
            onChange={(v) => onProjectionChange({ scale: v })}
            formatValue={(v) => `${v.toFixed(1)}x`}
          />
        </Section>

        <Section title="Style">
          <div className="flex flex-col gap-2">
            <label className="text-xs text-gray-400">Color Mode</label>
            <select
              value={render.colorMode}
              onChange={(e) =>
                onRenderChange({ colorMode: e.target.value as ColorMode })
              }
              className="w-full bg-gray-800 text-gray-300 text-sm rounded px-2 py-1.5 border border-white/10"
            >
              <option value="fixed">Fixed Color</option>
              <option value="timeGradient">Time Gradient</option>
              <option value="positionGradient">Position Gradient</option>
            </select>
          </div>

          <Slider
            label="Line Width"
            value={render.lineWidth}
            min={0.1}
            max={5}
            step={0.1}
            onChange={(v) => onRenderChange({ lineWidth: v })}
          />

          <div className="grid grid-cols-2 gap-2">
            <div className="flex flex-col gap-1">
              <label className="text-xs text-gray-400">Background</label>
              <input
                type="color"
                value={render.backgroundColor}
                onChange={(e) =>
                  onRenderChange({ backgroundColor: e.target.value })
                }
                className="w-full h-8 rounded cursor-pointer bg-transparent"
              />
            </div>
            {render.colorMode === 'fixed' ? (
              <div className="flex flex-col gap-1">
                <label className="text-xs text-gray-400">Line Color</label>
                <input
                  type="color"
                  value={render.baseColor}
                  onChange={(e) =>
                    onRenderChange({ baseColor: e.target.value })
                  }
                  className="w-full h-8 rounded cursor-pointer bg-transparent"
                />
              </div>
            ) : (
              <>
                <div className="flex flex-col gap-1">
                  <label className="text-xs text-gray-400">Start Color</label>
                  <input
                    type="color"
                    value={render.gradientStartColor}
                    onChange={(e) =>
                      onRenderChange({ gradientStartColor: e.target.value })
                    }
                    className="w-full h-8 rounded cursor-pointer bg-transparent"
                  />
                </div>
                <div className="flex flex-col gap-1 col-span-2">
                  <label className="text-xs text-gray-400">End Color</label>
                  <input
                    type="color"
                    value={render.gradientEndColor}
                    onChange={(e) =>
                      onRenderChange({ gradientEndColor: e.target.value })
                    }
                    className="w-full h-8 rounded cursor-pointer bg-transparent"
                  />
                </div>
              </>
            )}
          </div>
        </Section>

        <Section title="Export">
          <button
            onClick={onExport}
            disabled={isLoading}
            className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm rounded px-3 py-2 transition-colors"
          >
            Export PNG
          </button>
          <button
            onClick={onExportSvg}
            disabled={isLoading}
            className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm rounded px-3 py-2 transition-colors"
          >
            Export SVG
          </button>
        </Section>
      </div>
    </div>
  );
}
