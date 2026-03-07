import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Sphere, Text } from "@react-three/drei";

const landmarks3D = [
  { name: "Sella", position: [0, 2.5, 0] as [number, number, number] },
  { name: "Nasion", position: [0.8, 2.8, 1.2] as [number, number, number] },
  { name: "A Point", position: [0.5, 1.5, 1.8] as [number, number, number] },
  { name: "B Point", position: [0.3, 0.5, 1.6] as [number, number, number] },
  { name: "Pogonion", position: [0.2, -0.2, 1.9] as [number, number, number] },
  { name: "Menton", position: [0, -0.8, 1.5] as [number, number, number] },
  { name: "Gonion", position: [-1.2, -0.3, 0.5] as [number, number, number] },
  { name: "Articulare", position: [-0.8, 2.2, 0.3] as [number, number, number] },
];

function SkullModel() {
  return (
    <group>
      {/* Simplified skull shape using spheres */}
      <mesh>
        <sphereGeometry args={[2, 32, 32]} />
        <meshStandardMaterial color="#e8dcc8" transparent opacity={0.3} wireframe />
      </mesh>
      <mesh position={[0.3, 0, 1]}>
        <sphereGeometry args={[1.2, 32, 32]} />
        <meshStandardMaterial color="#e8dcc8" transparent opacity={0.15} wireframe />
      </mesh>

      {/* Landmarks */}
      {landmarks3D.map((lm) => (
        <group key={lm.name} position={lm.position}>
          <Sphere args={[0.08, 16, 16]}>
            <meshStandardMaterial color="#0066CC" emissive="#0066CC" emissiveIntensity={0.5} />
          </Sphere>
          <Text
            position={[0.2, 0.15, 0]}
            fontSize={0.15}
            color="#0066CC"
            anchorX="left"
          >
            {lm.name}
          </Text>
        </group>
      ))}

      {/* Connection lines between key landmarks */}
      {[
        [landmarks3D[0].position, landmarks3D[1].position],
        [landmarks3D[1].position, landmarks3D[2].position],
        [landmarks3D[2].position, landmarks3D[3].position],
        [landmarks3D[3].position, landmarks3D[4].position],
        [landmarks3D[4].position, landmarks3D[5].position],
        [landmarks3D[5].position, landmarks3D[6].position],
        [landmarks3D[6].position, landmarks3D[7].position],
        [landmarks3D[7].position, landmarks3D[0].position],
      ].map(([start, end], i) => {
        const mid = start.map((v, idx) => (v + end[idx]) / 2) as [number, number, number];
        const dx = end[0] - start[0], dy = end[1] - start[1], dz = end[2] - start[2];
        const length = Math.sqrt(dx * dx + dy * dy + dz * dz);
        return (
          <mesh key={i} position={mid} rotation={[
            Math.atan2(Math.sqrt(dx * dx + dz * dz), dy) - Math.PI / 2,
            0,
            Math.atan2(dz, dx)
          ]}>
            <cylinderGeometry args={[0.015, 0.015, length, 8]} />
            <meshStandardMaterial color="#0066CC" transparent opacity={0.6} />
          </mesh>
        );
      })}
    </group>
  );
}

export default function Visualization3DPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">3D Visualization</h1>
        <p className="text-sm text-muted-foreground mt-1">Interactive craniofacial landmark visualization</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3 stat-card p-0 overflow-hidden" style={{ height: 600 }}>
          <Suspense fallback={<div className="flex items-center justify-center h-full text-muted-foreground">Loading 3D model...</div>}>
            <Canvas camera={{ position: [0, 1, 6], fov: 50 }}>
              <ambientLight intensity={0.6} />
              <directionalLight position={[5, 5, 5]} intensity={0.8} />
              <pointLight position={[-5, -5, 5]} intensity={0.4} color="#0099ff" />
              <SkullModel />
              <OrbitControls enablePan enableZoom enableRotate />
            </Canvas>
          </Suspense>
        </div>

        <div className="stat-card h-fit">
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Landmarks</h3>
          <div className="space-y-2">
            {landmarks3D.map((lm) => (
              <div key={lm.name} className="flex items-center justify-between rounded-lg border border-border px-3 py-2">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-primary" />
                  <span className="text-sm font-medium text-foreground">{lm.name}</span>
                </div>
                <span className="text-[10px] text-muted-foreground font-mono">
                  ({lm.position.map((v) => v.toFixed(1)).join(", ")})
                </span>
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            Click and drag to rotate. Scroll to zoom. Right-click to pan.
          </p>
        </div>
      </div>
    </div>
  );
}
