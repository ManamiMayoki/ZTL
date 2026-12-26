import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html, Line, OrbitControls, Stars } from '@react-three/drei';
import { Bloom, EffectComposer } from '@react-three/postprocessing';
import * as THREE from 'three';
import type { SchoolMetric } from '@/types/domain';

interface ConstellationProps {
  schools: SchoolMetric[];
  districtScore: number;
  selectedSchoolId: string;
  onSelectSchool: (id: string) => void;
}

const SchoolOrbitNode: React.FC<{
  metric: SchoolMetric;
  index: number;
  total: number;
  selected: boolean;
  onSelect: () => void;
}> = ({ metric, index, total, selected, onSelect }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  const radius = index % 2 === 0 ? 4.4 : 6.2;
  const speed = index % 2 === 0 ? 0.14 : -0.1;
  const baseAngle = (index / Math.max(1, total)) * Math.PI * 2;
  const tilt = index % 3 === 0 ? 0.45 : index % 3 === 1 ? -0.35 : 0.15;

  const color = useMemo(() => {
    if (metric.alignmentScore >= 70) return '#10B981';
    if (metric.alignmentScore >= 58) return '#22D3EE';
    return '#F59E0B';
  }, [metric.alignmentScore]);

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const t = clock.getElapsedTime() * speed + baseAngle;
    const x = Math.cos(t) * radius;
    const z = Math.sin(t) * radius;
    const y = Math.sin(t * 1.4) * tilt * 1.6;
    meshRef.current.position.set(x, y, z);
    meshRef.current.rotation.y += 0.01;
  });

  useEffect(() => {
    const mesh = meshRef.current;
    return () => {
      mesh?.geometry?.dispose();
      if (Array.isArray(mesh?.material)) {
        mesh.material.forEach((m) => m.dispose());
      } else {
        mesh?.material?.dispose();
      }
    };
  }, []);

  return (
    <mesh
      ref={meshRef}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
    >
      <sphereGeometry args={[selected ? 0.42 : hovered ? 0.36 : 0.28, 24, 24]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={selected ? 2.1 : hovered ? 1.5 : 0.95}
        roughness={0.2}
        metalness={0.4}
      />
      {(selected || hovered) && (
        <Html distanceFactor={11} position={[0, 0.55, 0]} center>
          <div className="pointer-events-none whitespace-nowrap px-3 py-1.5 rounded-xl bg-[#070B1A]/95 border border-cyan-400/50 text-slate-100 shadow-xl">
            <p className="text-sm font-bold text-white">{metric.schoolName}</p>
            <p className="text-sm text-cyan-300">
              Alignment {metric.alignmentScore}% • {metric.criticalGaps} critical gaps
            </p>
          </div>
        </Html>
      )}
    </mesh>
  );
};

const CentralCore: React.FC<{ districtScore: number }> = ({ districtScore }) => {
  const coreRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (coreRef.current) {
      coreRef.current.rotation.y = t * 0.25;
      coreRef.current.rotation.x = Math.sin(t * 0.4) * 0.2;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z = -t * 0.3;
    }
  });

  useEffect(() => {
    const c = coreRef.current;
    const r = ringRef.current;
    return () => {
      c?.geometry?.dispose();
      r?.geometry?.dispose();
    };
  }, []);

  const ringPoints = useMemo(() => {
    const pts: [number, number, number][] = [];
    for (let i = 0; i <= 64; i++) {
      const a = (i / 64) * Math.PI * 2;
      pts.push([Math.cos(a) * 4.4, 0, Math.sin(a) * 4.4]);
    }
    return pts;
  }, []);

  const outerPoints = useMemo(() => {
    const pts: [number, number, number][] = [];
    for (let i = 0; i <= 64; i++) {
      const a = (i / 64) * Math.PI * 2;
      pts.push([Math.cos(a) * 6.2, 0, Math.sin(a) * 6.2]);
    }
    return pts;
  }, []);

  return (
    <group>
      <mesh ref={coreRef}>
        <icosahedronGeometry args={[1.05, 1]} />
        <meshStandardMaterial
          color="#6366F1"
          emissive="#22D3EE"
          emissiveIntensity={1.6}
          wireframe
        />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.72, 32, 32]} />
        <meshStandardMaterial
          color="#4F46E5"
          emissive="#6366F1"
          emissiveIntensity={1.4}
          roughness={0.2}
        />
      </mesh>
      <mesh ref={ringRef} rotation={[Math.PI / 2.6, 0.2, 0]}>
        <torusGeometry args={[1.55, 0.03, 16, 80]} />
        <meshStandardMaterial color="#22D3EE" emissive="#22D3EE" emissiveIntensity={1.8} />
      </mesh>
      <Line points={ringPoints} color="#6366F1" transparent opacity={0.28} lineWidth={1} />
      <Line points={outerPoints} color="#22D3EE" transparent opacity={0.22} lineWidth={1} />
      <Html distanceFactor={12} position={[0, -1.5, 0]} center>
        <div className="pointer-events-none px-3 py-1 rounded-full bg-[#0E1530]/90 border border-indigo-400/40 text-sm font-semibold text-cyan-200 whitespace-nowrap">
          Cluster Alignment: {districtScore}%
        </div>
      </Html>
    </group>
  );
};

export const ConstellationScene: React.FC<ConstellationProps> = ({
  schools,
  districtScore,
  selectedSchoolId,
  onSelectSchool,
}) => {
  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [0, 5.2, 11.5], fov: 46 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      className="w-full h-full rounded-2xl"
    >
      <color attach="background" args={['#070B1A']} />
      <ambientLight intensity={0.45} />
      <pointLight position={[0, 4, 4]} intensity={2.2} color="#22D3EE" />
      <pointLight position={[-6, -4, -5]} intensity={1.4} color="#6366F1" />

      <Stars radius={60} depth={30} count={1400} factor={3.2} saturation={0.4} fade speed={0.8} />
      <CentralCore districtScore={districtScore} />

      {schools.map((metric, idx) => (
        <SchoolOrbitNode
          key={metric.schoolId}
          metric={metric}
          index={idx}
          total={schools.length}
          selected={metric.schoolId === selectedSchoolId}
          onSelect={() => onSelectSchool(metric.schoolId)}
        />
      ))}

      <OrbitControls enableDamping dampingFactor={0.05} enablePan={false} minDistance={6} maxDistance={18} />
      <EffectComposer>
        <Bloom intensity={0.55} luminanceThreshold={0.45} luminanceSmoothing={0.8} />
      </EffectComposer>
    </Canvas>
  );
};

export default ConstellationScene;
