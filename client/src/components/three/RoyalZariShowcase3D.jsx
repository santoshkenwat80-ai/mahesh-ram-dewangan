import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Float,
  Lightformer,
  OrbitControls,
  Sparkles
} from "@react-three/drei";
import * as THREE from "three";
import { RotateCcw, Sparkles as SparklesIcon, Pause, Play } from "lucide-react";
function detectSoftwareWebGL() {
  if (typeof document === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
    if (!gl) return true;
    const debugInfo = gl.getExtension("WEBGL_debug_renderer_info");
    if (!debugInfo) return false;
    const renderer = String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || "");
    return /SwiftShader|llvmpipe|softpipe/i.test(renderer);
  } catch {
    return false;
  }
}
const HandloomHeritageArtifact = ({ autoSpin }) => {
  const groupRef = useRef(null);
  const outerRingRef = useRef(null);
  const innerShuttleRef = useRef(null);
  const shuttleGeometry = useMemo(() => {
    const points = [];
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      const y = (t - 0.5) * 2.1;
      const r = Math.sin(t * Math.PI) * 0.22;
      points.push(new THREE.Vector2(Math.max(4e-3, r), y));
    }
    return new THREE.LatheGeometry(points, 32);
  }, []);
  const beadPositions = useMemo(() => {
    const arr = [];
    const count = 24;
    for (let i = 0; i < count; i++) {
      const angle = i / count * Math.PI * 2;
      arr.push([Math.cos(angle) * 1.46, Math.sin(angle) * 1.46, 0]);
    }
    return arr;
  }, []);
  useEffect(() => {
    return () => {
      shuttleGeometry.dispose();
    };
  }, [shuttleGeometry]);
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (autoSpin && groupRef.current) {
      groupRef.current.rotation.y += dt * 0.38;
    }
    if (outerRingRef.current) {
      outerRingRef.current.rotation.z += dt * (autoSpin ? 0.14 : 0.04);
    }
    if (innerShuttleRef.current) {
      innerShuttleRef.current.rotation.z = Math.sin(performance.now() * 11e-4) * 0.16 + Math.PI / 6;
    }
  });
  return <Float speed={autoSpin ? 1.4 : 0.4} rotationIntensity={0.18} floatIntensity={0.28}>
      <group ref={groupRef} position={[0, 0.1, 0]}>
        {
    /* 1. Primary 24K Antique Gold Outer Crest Ring */
  }
        <mesh castShadow receiveShadow>
          <torusGeometry args={[1.46, 0.085, 24, 96]} />
          <meshPhysicalMaterial
    color="#D4AF37"
    metalness={0.94}
    roughness={0.19}
    clearcoat={0.4}
    clearcoatRoughness={0.15}
  />
        </mesh>

        {
    /* 2. Inner Twisted Zari Filigree Ring */
  }
        <mesh ref={outerRingRef} castShadow receiveShadow>
          <torusGeometry args={[1.22, 0.032, 16, 72]} />
          <meshStandardMaterial color="#E6C767" metalness={0.9} roughness={0.24} />
        </mesh>

        {
    /* 3. Outer Pearl / Gold Granule Filigree Beads (24 artisans crest) */
  }
        {beadPositions.map((pos, idx) => <mesh key={idx} position={pos} castShadow>
            <sphereGeometry args={[0.042, 14, 14]} />
            <meshStandardMaterial color="#F1D784" metalness={0.92} roughness={0.18} />
          </mesh>)}

        {
    /* 4. Royal Burgundy Satin Silk Medallion Core */
  }
        <mesh rotation={[Math.PI / 2, 0, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[1.18, 1.18, 0.08, 64]} />
          <meshPhysicalMaterial
    color="#641C32"
    roughness={0.52}
    metalness={0.12}
    sheen={0.85}
    sheenRoughness={0.42}
    sheenColor="#D4AF37"
  />
        </mesh>

        {
    /* 5. Deep Maroon Relief Ring Emboss on Front & Back */
  }
        <mesh position={[0, 0, 0.05]} castShadow>
          <torusGeometry args={[0.88, 0.022, 14, 64]} />
          <meshStandardMaterial color="#D4AF37" metalness={0.9} roughness={0.22} />
        </mesh>
        <mesh position={[0, 0, -0.05]} castShadow>
          <torusGeometry args={[0.88, 0.022, 14, 64]} />
          <meshStandardMaterial color="#D4AF37" metalness={0.9} roughness={0.22} />
        </mesh>

        {
    /* 6. Handloom Pitloom Shuttle (Dhongi) & Kosa Bobbin Spool Mounted on Front */
  }
        <group ref={innerShuttleRef} position={[0, 0, 0.14]} rotation={[0, 0, Math.PI / 6]}>
          {
    /* Carved Rosewood & Brass Shuttle Body */
  }
          <mesh geometry={shuttleGeometry} castShadow receiveShadow>
            <meshPhysicalMaterial
    color="#3B101F"
    roughness={0.34}
    metalness={0.18}
    clearcoat={0.55}
    clearcoatRoughness={0.2}
  />
          </mesh>

          {
    /* Gold Tipped Caps on Both Ends */
  }
          <mesh position={[0, 0.86, 0]} castShadow>
            <coneGeometry args={[0.09, 0.3, 24]} />
            <meshStandardMaterial color="#D4AF37" metalness={0.94} roughness={0.2} />
          </mesh>
          <mesh position={[0, -0.86, 0]} rotation={[Math.PI, 0, 0]} castShadow>
            <coneGeometry args={[0.09, 0.3, 24]} />
            <meshStandardMaterial color="#D4AF37" metalness={0.94} roughness={0.2} />
          </mesh>

          {
    /* Center Wound Raw Golden Kosa Yarn Pirn/Bobbin */
  }
          <mesh castShadow>
            <cylinderGeometry args={[0.15, 0.15, 0.56, 32]} />
            <meshPhysicalMaterial
    color="#E5C05C"
    roughness={0.42}
    metalness={0.35}
    sheen={0.9}
    sheenColor="#FFF8EE"
  />
          </mesh>

          {
    /* Brass Spindle Rod */
  }
          <mesh rotation={[0, 0, 0]} castShadow>
            <cylinderGeometry args={[0.025, 0.025, 0.92, 16]} />
            <meshStandardMaterial color="#D4AF37" metalness={0.95} roughness={0.18} />
          </mesh>
        </group>

        {
    /* 7. Subtle Gold Crest Monogram Crown */
  }
        <mesh position={[0, 1.59, 0]} castShadow>
          <octahedronGeometry args={[0.11, 0]} />
          <meshPhysicalMaterial
    color="#D4AF37"
    metalness={0.95}
    roughness={0.12}
    clearcoat={0.6}
  />
        </mesh>
      </group>
    </Float>;
};
class WebGLErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}
export const RoyalZariShowcase3D = () => {
  const [autoSpin, setAutoSpin] = useState(true);
  const [resetKey, setResetKey] = useState(0);
  const [hasWebGL, setHasWebGL] = useState(true);
  const isSoftwareGL = useMemo(() => detectSoftwareWebGL(), []);
  useEffect(() => {
    try {
      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
      if (!gl) setHasWebGL(false);
    } catch {
      setHasWebGL(false);
    }
  }, []);
  const fallbackView = <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#3B101F] to-[#641C32] text-[#FFF8EE]">
      <div className="w-24 h-24 rounded-full border-2 border-[#D4AF37] bg-[#2A0A15] flex items-center justify-center shadow-xl mb-4">
        <span className="font-serif text-3xl font-bold text-[#D4AF37]">MD</span>
      </div>
      <h4 className="font-serif text-lg font-bold text-[#D4AF37]">
        Silk Mark &amp; Zari Heritage Crest
      </h4>
      <p className="text-xs text-[#FFF8EE]/80 max-w-xs mt-1.5 leading-relaxed">
        Woven on authentic pitlooms in Champa, Chhattisgarh using pure Kosa cocoons and tested zari.
      </p>
    </div>;
  return <div className="relative w-full h-[360px] sm:h-[430px] rounded-2xl overflow-hidden bg-gradient-to-b from-[#2A0A15] via-[#3B101F] to-[#1D070F] border border-[#D4AF37]/45 shadow-2xl select-none">
      {
    /* Subtle decorative radial stage highlight */
  }
      <div
    className="pointer-events-none absolute inset-0"
    style={{
      background: "radial-gradient(circle at 50% 42%, rgba(212, 175, 55, 0.16), transparent 64%)"
    }}
    aria-hidden="true"
  />

      {!hasWebGL ? fallbackView : <WebGLErrorBoundary fallback={fallbackView}>
          <Canvas
    key={resetKey}
    shadows={!isSoftwareGL}
    dpr={isSoftwareGL ? [1, 1.25] : [1, 2]}
    camera={{ position: [0, 0.35, 4.7], fov: 38 }}
    gl={{ antialias: true, powerPreference: "high-performance", alpha: true }}
  >
            {
    /* Procedural GPU Lightformer Studio Environment (zero external network fetches) */
  }
            <Environment resolution={128} frames={1}>
              <Lightformer
    form="rect"
    intensity={2.4}
    color="#FFF3D1"
    scale={[6, 4, 1]}
    position={[3, 4, 3]}
    target={[0, 0, 0]}
  />
              <Lightformer
    form="ring"
    intensity={1.6}
    color="#D4AF37"
    scale={[4, 4, 1]}
    position={[-4, 2, 2]}
    target={[0, 0, 0]}
  />
              <Lightformer
    form="rect"
    intensity={1.2}
    color="#C7D2FE"
    scale={[5, 3, 1]}
    position={[-3, -2, -3]}
    target={[0, 0, 0]}
  />
            </Environment>

            <hemisphereLight args={["#FFF5DF", "#3B101F", 0.9]} />
            <directionalLight
    position={[4, 5, 4]}
    intensity={2.2}
    color="#FFF0CB"
    castShadow={!isSoftwareGL}
  />
            <pointLight position={[-3.5, -1.5, 2.5]} intensity={1.1} color="#D4AF37" />

            <HandloomHeritageArtifact autoSpin={autoSpin} />

            {!isSoftwareGL && <Sparkles
    count={26}
    scale={4.2}
    size={1.6}
    speed={0.28}
    opacity={0.55}
    color="#D4AF37"
  />}

            <ContactShadows
    position={[0, -1.78, 0]}
    opacity={0.5}
    scale={6.5}
    blur={2.4}
    far={4}
    color="#0D0307"
  />

            <OrbitControls
    enablePan={false}
    enableZoom={false}
    minPolarAngle={Math.PI / 4}
    maxPolarAngle={3 * Math.PI / 4}
  />
          </Canvas>
        </WebGLErrorBoundary>}

      {
    /* Clean Bottom Corner Dock (Never blocks the 3D centerpiece) */
  }
      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
        <div className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#241B1D]/85 border border-[#D4AF37]/40 text-[#FFF8EE] text-[11px] font-medium">
          <SparklesIcon className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
          <span className="truncate">Interactive 3D Pitloom Crest · Drag to rotate</span>
        </div>

        <div className="pointer-events-auto flex items-center gap-1.5">
          <button
    type="button"
    onClick={() => setAutoSpin((prev) => !prev)}
    className="p-2 rounded-lg bg-[#241B1D]/85 hover:bg-[#641C32] text-[#D4AF37] border border-[#D4AF37]/40 transition-colors cursor-pointer"
    title={autoSpin ? "Pause rotation" : "Resume rotation"}
    aria-label={autoSpin ? "Pause 3D rotation" : "Resume 3D rotation"}
  >
            {autoSpin ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          </button>
          <button
    type="button"
    onClick={() => setResetKey((k) => k + 1)}
    className="p-2 rounded-lg bg-[#241B1D]/85 hover:bg-[#641C32] text-[#D4AF37] border border-[#D4AF37]/40 transition-colors cursor-pointer"
    title="Reset 3D camera"
    aria-label="Reset 3D camera view"
  >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>;
};
export default RoyalZariShowcase3D;
