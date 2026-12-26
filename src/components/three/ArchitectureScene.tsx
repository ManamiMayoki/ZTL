import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html, Line, OrbitControls, Stars } from '@react-three/drei';
import { Bloom, EffectComposer } from '@react-three/postprocessing';
import * as THREE from 'three';

export interface ArchNodeMeta {
  id: string;
  label: string;
  position: [number, number, number];
  color: string;
  slo: string;
  responsibilities: string;
}

const DataPulse: React.FC<{
  start: [number, number, number];
  end: [number, number, number];
  offset: number;
  color: string;
}> = ({ start, end, offset, color }) => {
  const ref = useRef<THREE.Mesh>(null);
  const vStart = useMemo(() => new THREE.Vector3(...start), [start]);
  const vEnd = useMemo(() => new THREE.Vector3(...end), [end]);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = (clock.getElapsedTime() * 0.45 + offset) % 1;
    ref.current.position.lerpVectors(vStart, vEnd, t);
  });

  useEffect(() => {
    const m = ref.current;
    return () => {
      m?.geometry?.dispose();
    };
  }, []);

  return (
    <mesh ref={ref}>
      <sphereGeometry args={[0.11, 14, 14]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={2.2} />
    </mesh>
  );
};

const ArchStageNode: React.FC<{
  node: ArchNodeMeta;
  selected: boolean;
  onSelect: () => void;
}> = ({ node, selected, onSelect }) => {
  const ref = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    ref.current.rotation.y = clock.getElapsedTime() * 0.35;
  });

  useEffect(() => {
    const m = ref.current;
    return () => {
      m?.geometry?.dispose();
    };
  }, []);

  return (
    <group position={node.position}>
      <mesh
        ref={ref}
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
        <dodecahedronGeometry args={[selected ? 0.72 : hovered ? 0.65 : 0.56, 0]} />
        <meshStandardMaterial
          color={node.color}
          emissive={node.color}
          emissiveIntensity={selected ? 2.0 : 1.1}
          wireframe={false}
          roughness={0.2}
          metalness={0.5}
        />
      </mesh>
      <Html distanceFactor={13} position={[0, -0.95, 0]} center>
        <div className="pointer-events-none px-2.5 py-1 rounded-lg bg-[#070B1A]/95 border border-white/15 text-sm font-semibold text-slate-100 whitespace-nowrap">
          {node.label}
        </div>
      </Html>
    </group>
  );
};

export const ArchitectureScene: React.FC<{
  nodes: ArchNodeMeta[];
  selectedId: string;
  onSelectNode: (id: string) => void;
}> = ({ nodes, selectedId, onSelectNode }) => {
  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [0, 3.2, 11], fov: 45 }}
      gl={{ antialias: true }}
      className="w-full h-full rounded-2xl"
    >
      <color attach="background" args={['#070B1A']} />
      <ambientLight intensity={0.45} />
      <pointLight position={[0, 5, 5]} intensity={2.2} color="#22D3EE" />
      <pointLight position={[-6, -3, -3]} intensity={1.5} color="#6366F1" />

      <Stars radius={55} depth={25} count={850} factor={2.5} fade speed={0.5} />

      {nodes.slice(0, -1).map((node, idx) => {
        const next = nodes[idx + 1];
        return (
          <React.Fragment key={`${node.id}-${next.id}`}>
            <Line
              points={[node.position, next.position]}
              color="#22D3EE"
              transparent
              opacity={0.45}
              lineWidth={2}
            />
            <DataPulse
              start={node.position}
              end={next.position}
              offset={idx * 0.22}
              color={next.color}
            />
          </React.Fragment>
        );
      })}

      {nodes.map((node) => (
        <ArchStageNode
          key={node.id}
          node={node}
          selected={node.id === selectedId}
          onSelect={() => onSelectNode(node.id)}
        />
      ))}

      <OrbitControls enableDamping dampingFactor={0.05} minDistance={5} maxDistance={18} />
      <EffectComposer>
        <Bloom intensity={0.5} luminanceThreshold={0.45} luminanceSmoothing={0.85} />
      </EffectComposer>
    </Canvas>
  );
};

export default ArchitectureScene;
