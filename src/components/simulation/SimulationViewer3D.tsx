import { Suspense, useRef, useState, useCallback } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { OrbitControls, Sphere, Text, Line, Environment } from "@react-three/drei";
import * as THREE from "three";
import { cn } from "@/lib/utils";
import {
  RotateCcw, Maximize2, Sun, Moon, Box,
  Eye, EyeOff, Camera
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

// --- Anatomical structures ---

const CRANIAL_BASE_VERTS: [number, number, number][] = [
  [0, 3.2, -0.5], [-1.8, 3, -0.8], [-2, 2, -0.3], [-1.5, 1.2, 0.2],
  [0, 1, 0.5], [1.5, 1.2, 0.2], [2, 2, -0.3], [1.8, 3, -0.8], [0, 3.2, -0.5],
];

const MAXILLA_SHAPE: [number, number, number][] = [
  [-1.2, 0.8, 1.5], [-0.8, 0.4, 1.8], [0, 0.2, 2],
  [0.8, 0.4, 1.8], [1.2, 0.8, 1.5],
];

const MANDIBLE_SHAPE: [number, number, number][] = [
  [-1.6, -0.2, 0.8], [-1.3, -0.6, 1.2], [-0.8, -0.9, 1.5],
  [0, -1, 1.6], [0.8, -0.9, 1.5], [1.3, -0.6, 1.2], [1.6, -0.2, 0.8],
];

interface Landmark3D {
  name: string;
  position: [number, number, number];
  category: string;
}

const DEFAULT_LANDMARKS: Landmark3D[] = [
  { name: "Sella (S)", position: [0, 2.5, 0], category: "skeletal" },
  { name: "Nasion (N)", position: [0.8, 2.8, 1.2], category: "skeletal" },
  { name: "A Point", position: [0.5, 1.5, 1.8], category: "skeletal" },
  { name: "B Point", position: [0.3, 0.5, 1.6], category: "skeletal" },
  { name: "Pogonion", position: [0.2, -0.2, 1.9], category: "skeletal" },
  { name: "Menton", position: [0, -0.8, 1.5], category: "skeletal" },
  { name: "Gonion", position: [-1.2, -0.3, 0.5], category: "skeletal" },
  { name: "ANS", position: [0.6, 1.2, 2], category: "skeletal" },
  { name: "PNS", position: [-0.4, 1.2, 0.8], category: "skeletal" },
  { name: "U1 Tip", position: [0.4, 0.9, 2.1], category: "dental" },
  { name: "L1 Tip", position: [0.3, 0.1, 2], category: "dental" },
  { name: "Soft Tissue N'", position: [1, 3, 1.8], category: "soft-tissue" },
  { name: "Pronasale", position: [1.2, 2, 2.5], category: "soft-tissue" },
  { name: "Subnasale", position: [0.8, 1.3, 2.3], category: "soft-tissue" },
  { name: "Upper Lip", position: [0.7, 0.9, 2.4], category: "soft-tissue" },
  { name: "Lower Lip", position: [0.5, 0.3, 2.3], category: "soft-tissue" },
  { name: "Soft Tissue Pog", position: [0.4, -0.3, 2.2], category: "soft-tissue" },
];

interface StructureConfig {
  id: string;
  label: string;
  visible: boolean;
  opacity: number;
  color: string;
}

interface SimulationParams {
  maxAdvance: number;
  mandAdvance: number;
  maxRotation: number;
  mandRotation: number;
  verticalChange: number;
  incisorInclination: number;
  archExpansion: number;
  lipProjection: number;
  chinProjection: number;
}

interface Props {
  structures: StructureConfig[];
  params: SimulationParams;
  compareMode: "before" | "after" | "overlay" | "split";
  showLandmarks: boolean;
  darkEnv: boolean;
  onLandmarkClick?: (lm: Landmark3D) => void;
}

function CranialBase({ opacity, color }: { opacity: number; color: string }) {
  return (
    <group>
      <mesh>
        <sphereGeometry args={[2.1, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.6]} />
        <meshPhysicalMaterial
          color={color}
          transparent
          opacity={opacity * 0.4}
          wireframe
          roughness={0.3}
        />
      </mesh>
      <Line points={CRANIAL_BASE_VERTS} color={color} lineWidth={2} transparent opacity={opacity} />
    </group>
  );
}

function Maxilla({ opacity, color, advance, rotation }: {
  opacity: number; color: string; advance: number; rotation: number;
}) {
  return (
    <group position={[0, advance * 0.02, advance * 0.05]} rotation={[rotation * 0.01, 0, 0]}>
      <mesh position={[0, 0.6, 1.6]}>
        <boxGeometry args={[2.2, 0.6, 1.2]} />
        <meshPhysicalMaterial color={color} transparent opacity={opacity * 0.5} roughness={0.4} />
      </mesh>
      <Line points={MAXILLA_SHAPE} color={color} lineWidth={2.5} transparent opacity={opacity} />
      {/* Teeth row */}
      {[-0.8, -0.4, 0, 0.4, 0.8].map((x, i) => (
        <mesh key={i} position={[x, 0.35, 1.9]}>
          <boxGeometry args={[0.3, 0.4, 0.25]} />
          <meshPhysicalMaterial color="#f0f0e8" transparent opacity={opacity * 0.7} roughness={0.2} />
        </mesh>
      ))}
    </group>
  );
}

function Mandible({ opacity, color, advance, rotation }: {
  opacity: number; color: string; advance: number; rotation: number;
}) {
  return (
    <group position={[0, advance * 0.02, advance * 0.05]} rotation={[rotation * 0.01, 0, 0]}>
      <mesh position={[0, -0.5, 1.2]}>
        <boxGeometry args={[2.6, 0.5, 1.4]} />
        <meshPhysicalMaterial color={color} transparent opacity={opacity * 0.45} roughness={0.4} />
      </mesh>
      <Line points={MANDIBLE_SHAPE} color={color} lineWidth={2.5} transparent opacity={opacity} />
      {[-0.8, -0.4, 0, 0.4, 0.8].map((x, i) => (
        <mesh key={i} position={[x, -0.2, 1.8]}>
          <boxGeometry args={[0.3, 0.35, 0.25]} />
          <meshPhysicalMaterial color="#f0f0e8" transparent opacity={opacity * 0.7} roughness={0.2} />
        </mesh>
      ))}
    </group>
  );
}

function SoftTissueShell({ opacity, color, lipProjection, chinProjection }: {
  opacity: number; color: string; lipProjection: number; chinProjection: number;
}) {
  const profilePoints: [number, number, number][] = [
    [1, 3.2, 1.6],
    [1.2, 2.8, 2],
    [1.3, 2.2, 2.4],
    [0.9, 1.4, 2.3 + lipProjection * 0.02],
    [0.75, 1, 2.4 + lipProjection * 0.025],
    [0.6, 0.4, 2.35 + lipProjection * 0.015],
    [0.45, -0.1, 2.2 + chinProjection * 0.02],
    [0.3, -0.6, 1.8 + chinProjection * 0.015],
    [0, -1, 1.5],
  ];

  return (
    <group>
      <Line points={profilePoints} color={color} lineWidth={3} transparent opacity={opacity} />
      <mesh>
        <sphereGeometry args={[2.35, 24, 20, 0, Math.PI, 0, Math.PI * 0.85]} />
        <meshPhysicalMaterial
          color={color}
          transparent
          opacity={opacity * 0.12}
          roughness={0.6}
          side={THREE.FrontSide}
        />
      </mesh>
    </group>
  );
}

function Airway({ opacity, color }: { opacity: number; color: string }) {
  return (
    <mesh position={[-0.2, 1, 0.5]}>
      <cylinderGeometry args={[0.3, 0.5, 2.5, 12]} />
      <meshPhysicalMaterial color={color} transparent opacity={opacity * 0.2} roughness={0.5} />
    </mesh>
  );
}

function Landmarks3D({ landmarks, params, onClick }: {
  landmarks: Landmark3D[];
  params: SimulationParams;
  onClick?: (lm: Landmark3D) => void;
}) {
  const [hovered, setHovered] = useState<string | null>(null);

  const getAdjustedPosition = (lm: Landmark3D): [number, number, number] => {
    const [x, y, z] = lm.position;
    let dx = 0, dy = 0, dz = 0;
    if (lm.category === "skeletal" && lm.name.includes("A Point")) {
      dz += params.maxAdvance * 0.05;
    }
    if (lm.category === "skeletal" && (lm.name.includes("B Point") || lm.name.includes("Pogonion"))) {
      dz += params.mandAdvance * 0.05;
    }
    if (lm.category === "soft-tissue" && lm.name.includes("Lip")) {
      dz += params.lipProjection * 0.02;
    }
    if (lm.category === "soft-tissue" && lm.name.includes("Pog")) {
      dz += params.chinProjection * 0.02;
    }
    return [x + dx, y + dy, z + dz];
  };

  return (
    <group>
      {landmarks.map((lm) => {
        const pos = getAdjustedPosition(lm);
        const isHov = hovered === lm.name;
        const catColor = lm.category === "skeletal" ? "#0066CC"
          : lm.category === "dental" ? "#00AA44" : "#CC6600";
        return (
          <group key={lm.name} position={pos}>
            <Sphere
              args={[isHov ? 0.1 : 0.06, 16, 16]}
              onPointerOver={() => setHovered(lm.name)}
              onPointerOut={() => setHovered(null)}
              onClick={() => onClick?.(lm)}
            >
              <meshStandardMaterial
                color={catColor}
                emissive={catColor}
                emissiveIntensity={isHov ? 0.8 : 0.4}
              />
            </Sphere>
            {isHov && (
              <Text position={[0.15, 0.15, 0]} fontSize={0.12} color={catColor} anchorX="left">
                {lm.name}
              </Text>
            )}
          </group>
        );
      })}
    </group>
  );
}

function ReferencePlanes({ opacity }: { opacity: number }) {
  const sn: [number, number, number][] = [
    [0, 2.5, 0], [0.8, 2.8, 1.2],
  ];
  const mp: [number, number, number][] = [
    [0.5, 1.5, 1.8], [0.6, 1.2, 2],
  ];
  const fh: [number, number, number][] = [
    [-1.5, 2.2, 0.3], [1.5, 2.2, 0.3],
  ];

  return (
    <group>
      <Line points={sn} color="#0066CC" lineWidth={1.5} transparent opacity={opacity * 0.6} dashed dashSize={0.1} gapSize={0.05} />
      <Line points={mp} color="#00AA44" lineWidth={1.5} transparent opacity={opacity * 0.6} dashed dashSize={0.1} gapSize={0.05} />
      <Line points={fh} color="#CC6600" lineWidth={1.5} transparent opacity={opacity * 0.6} dashed dashSize={0.1} gapSize={0.05} />
    </group>
  );
}

function CameraPresets() {
  const { camera } = useThree();
  return null; // Controlled externally
}

function Scene({ structures, params, compareMode, showLandmarks, onLandmarkClick }: Omit<Props, "darkEnv">) {
  const getStruct = (id: string) => structures.find(s => s.id === id);

  const cranial = getStruct("cranial-base");
  const maxilla = getStruct("maxilla");
  const mandible = getStruct("mandible");
  const softTissue = getStruct("soft-tissue");
  const airway = getStruct("airway");
  const planes = getStruct("ref-planes");

  const isAfter = compareMode === "after" || compareMode === "overlay";

  return (
    <group>
      {cranial?.visible && (
        <CranialBase opacity={cranial.opacity} color={cranial.color} />
      )}
      {maxilla?.visible && (
        <Maxilla
          opacity={maxilla.opacity}
          color={maxilla.color}
          advance={isAfter ? params.maxAdvance : 0}
          rotation={isAfter ? params.maxRotation : 0}
        />
      )}
      {mandible?.visible && (
        <Mandible
          opacity={mandible.opacity}
          color={mandible.color}
          advance={isAfter ? params.mandAdvance : 0}
          rotation={isAfter ? params.mandRotation : 0}
        />
      )}
      {softTissue?.visible && (
        <SoftTissueShell
          opacity={softTissue.opacity}
          color={softTissue.color}
          lipProjection={isAfter ? params.lipProjection : 0}
          chinProjection={isAfter ? params.chinProjection : 0}
        />
      )}
      {airway?.visible && (
        <Airway opacity={airway.opacity} color={airway.color} />
      )}
      {planes?.visible && <ReferencePlanes opacity={planes.opacity} />}
      {showLandmarks && (
        <Landmarks3D
          landmarks={DEFAULT_LANDMARKS}
          params={isAfter ? params : { ...params, maxAdvance: 0, mandAdvance: 0, lipProjection: 0, chinProjection: 0 }}
          onClick={onLandmarkClick}
        />
      )}

      {/* Ghost overlay for "before" when in overlay mode */}
      {compareMode === "overlay" && (
        <group>
          <Maxilla opacity={0.15} color="#888888" advance={0} rotation={0} />
          <Mandible opacity={0.15} color="#888888" advance={0} rotation={0} />
        </group>
      )}
    </group>
  );
}

const CAMERA_PRESETS: { label: string; position: [number, number, number] }[] = [
  { label: "Frontal", position: [0, 1, 7] },
  { label: "Lateral", position: [7, 1, 0] },
  { label: "Oblique", position: [5, 3, 5] },
  { label: "Occlusal", position: [0, 7, 0] },
  { label: "Inferior", position: [0, -5, 3] },
];

export function SimulationViewer3D({
  structures,
  params,
  compareMode,
  showLandmarks,
  darkEnv,
  onLandmarkClick,
}: Props) {
  const controlsRef = useRef<any>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const resetCamera = useCallback(() => {
    if (controlsRef.current) {
      controlsRef.current.reset();
    }
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  }, []);

  const bgColor = darkEnv ? "#0a0e17" : "#f0f4f8";

  return (
    <div ref={containerRef} className="relative w-full h-full rounded-xl overflow-hidden border border-border">
      {/* Camera preset buttons */}
      <div className="absolute top-3 left-3 z-10 flex gap-1">
        {CAMERA_PRESETS.map((preset) => (
          <Tooltip key={preset.label}>
            <TooltipTrigger asChild>
              <Button
                size="sm"
                variant="secondary"
                className="h-7 px-2 text-[10px] font-medium bg-card/80 backdrop-blur-sm border border-border/50 hover:bg-card"
                onClick={() => {
                  if (controlsRef.current) {
                    const cam = controlsRef.current.object;
                    cam.position.set(...preset.position);
                    controlsRef.current.update();
                  }
                }}
              >
                {preset.label}
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">{preset.label} view</TooltipContent>
          </Tooltip>
        ))}
      </div>

      {/* Top-right controls */}
      <div className="absolute top-3 right-3 z-10 flex gap-1.5">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button size="icon" variant="secondary" className="h-7 w-7 bg-card/80 backdrop-blur-sm border border-border/50" onClick={resetCamera}>
              <RotateCcw className="h-3.5 w-3.5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Reset camera</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button size="icon" variant="secondary" className="h-7 w-7 bg-card/80 backdrop-blur-sm border border-border/50" onClick={toggleFullscreen}>
              <Maximize2 className="h-3.5 w-3.5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Fullscreen</TooltipContent>
        </Tooltip>
      </div>

      {/* Compare mode label */}
      <div className="absolute bottom-3 left-3 z-10">
        <span className={cn(
          "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-wider backdrop-blur-sm border",
          compareMode === "before" && "bg-muted/80 text-muted-foreground border-border/50",
          compareMode === "after" && "bg-primary/10 text-primary border-primary/30",
          compareMode === "overlay" && "bg-accent/10 text-accent border-accent/30",
          compareMode === "split" && "bg-warning/10 text-warning-foreground border-warning/30",
        )}>
          <Box className="h-3 w-3" />
          {compareMode}
        </span>
      </div>

      <Suspense fallback={
        <div className="flex items-center justify-center h-full bg-muted/30">
          <div className="text-center space-y-2">
            <div className="h-8 w-8 mx-auto rounded-full border-2 border-primary border-t-transparent animate-spin" />
            <p className="text-xs text-muted-foreground">Loading 3D model…</p>
          </div>
        </div>
      }>
        <Canvas
          camera={{ position: [0, 1, 7], fov: 45 }}
          style={{ background: bgColor }}
          gl={{ antialias: true, alpha: false }}
        >
          <ambientLight intensity={0.5} />
          <directionalLight position={[5, 8, 5]} intensity={0.9} castShadow />
          <directionalLight position={[-3, 4, -2]} intensity={0.3} />
          <pointLight position={[0, -3, 5]} intensity={0.3} color="#6699ff" />

          <Scene
            structures={structures}
            params={params}
            compareMode={compareMode}
            showLandmarks={showLandmarks}
            onLandmarkClick={onLandmarkClick}
          />

          <OrbitControls
            ref={controlsRef}
            enablePan
            enableZoom
            enableRotate
            minDistance={3}
            maxDistance={20}
          />
          <CameraPresets />
        </Canvas>
      </Suspense>
    </div>
  );
}

export { DEFAULT_LANDMARKS };
export type { StructureConfig, SimulationParams, Landmark3D };
