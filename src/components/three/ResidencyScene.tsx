import React, { useEffect, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html, Line, OrbitControls, Stars } from '@react-three/drei';
import { Bloom, EffectComposer } from '@react-three/postprocessing';
import * as THREE from 'three';
import type { GovernanceSettings } from '@/types/domain';

interface ResidencySceneProps {
  residency: GovernanceSettings['dataResidency'];
  zeroDataRetention: boolean;
}

const ResidencyNode: React.FC<{
  position: [number, number, number];
  label: string;
  active: boolean;
  color: string;
}> = ({ position, label, active, color }) => {
  const ref = useRef<THREE.Mesh>(null);
  const shieldRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (ref.current) ref.current.rotation.y = t * 0.4;
    if (shieldRef.current) shieldRef.current.rotation.z = -t * 0.6;
  });

  useEffect(() => {
    const a = ref.current;
    const b = shieldRef.current;
    return () => {
      a?.geometry?.dispose();
      b?.geometry?.dispose();
    };
  }, []);

  return (
    <group position={position}>
      <mesh ref={ref}>
        <octahedronGeometry args={[active ? 0.85 : 0.6, 0]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={active ? 1.9 : 0.7}
          roughness={0.25}
        />
      </mesh>
      <mesh ref={shieldRef} rotation={[Math.PI / 3, 0, 0]}>
        <torusGeometry args={[1.15, 0.035, 16, 48]} />
        <meshStandardMaterial
          color={active ? '#10B981' : '#6366F1'}
          emissive={active ? '#10B981' : '#6366F1'}
          emissiveIntensity={1.5}
        />
      </mesh>
      <Html distanceFactor={11} position={[0, -1.35, 0]} center>
        <div className="pointer-events-none px-3 py-1 rounded-lg bg-[#070B1A]/95 border border-white/15 text-sm font-semibold text-slate-100 whitespace-nowrap">
          {label}
        </div>
      </Html>
    </group>
  );
};

export const ResidencyScene: React.FC<ResidencySceneProps> = ({
  residency,
  zeroDataRetention,
}) => {
  const nodes: {
    id: GovernanceSettings['dataResidency'];
    label: string;
    pos: [number, number, number];
    color: string;
  }[] = [
    { id: 'bd-dhaka-local', label: 'Bangladesh Region (Dhaka)', pos: [-3.4, 0.4, 0], color: '#10B981' },
    { id: 'bd-national-cloud', label: 'District Store (Cluster)', pos: [0, -0.5, 1.4], color: '#22D3EE' },
    {
      id: 'sovereign-enclave',
      label: zeroDataRetention ? 'Zero-Retention LLM Enclave (ZDR ON)' : 'LLM Enclave (ZDR OFF)',
      pos: [3.4, 0.4, 0],
      color: zeroDataRetention ? '#6366F1' : '#F59E0B',
    },
  ];

  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [0, 2.5, 8.6], fov: 46 }}
      gl={{ antialias: true }}
      className="w-full h-full rounded-2xl"
    >
      <color attach="background" args={['#070B1A']} />
      <ambientLight intensity={0.45} />
      <pointLight position={[0, 4, 4]} intensity={2} color="#22D3EE" />
      <Stars radius={40} depth={20} count={600} factor={2.2} fade speed={0.4} />

      <Line points={[nodes[0].pos, nodes[1].pos]} color="#10B981" lineWidth={2} />
      <Line
        points={[nodes[1].pos, nodes[2].pos]}
        color={zeroDataRetention ? '#22D3EE' : '#F59E0B'}
        lineWidth={2}
      />

      {nodes.map((n) => (
        <ResidencyNode
          key={n.id}
          position={n.pos}
          label={n.label}
          active={residency === n.id || (n.id === 'sovereign-enclave' && zeroDataRetention)}
          color={n.color}
        />
      ))}

      <OrbitControls enableDamping dampingFactor={0.05} minDistance={4.5} maxDistance={14} />
      <EffectComposer>
        <Bloom intensity={0.45} luminanceThreshold={0.45} luminanceSmoothing={0.85} />
      </EffectComposer>
    </Canvas>
  );
};

export default ResidencyScene;
