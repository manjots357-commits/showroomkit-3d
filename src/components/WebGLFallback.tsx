import { MonitorX } from 'lucide-react';

export default function WebGLFallback() {
  return (
    <div className="showroom-canvas webgl-fallback" role="img" aria-label="Static preview of the 3D showroom">
      <div className="webgl-fallback__monolith" aria-hidden="true" />
      <div className="webgl-fallback__note card">
        <MonitorX size={18} aria-hidden="true" />
        <p>
          <strong>3D preview unavailable.</strong> WebGL is disabled or unsupported in this browser. The controls, config
          export and prompts below still work.
        </p>
      </div>
    </div>
  );
}
