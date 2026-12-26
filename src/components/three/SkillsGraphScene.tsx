import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html, Line, OrbitControls, Stars } from '@react-three/drei';
import { Bloom, EffectComposer } from '@react-three/postprocessing';
import * as THREE from 'three';

export interface GraphNode3D {
  id: string;
  kind: 'staff' | 'skill';
  label: string;
  subtitle: string;
  color: string;
  position: [number, number, number];
  hasAlert?: boolean;
}

export interface GraphEdge3D {
  from: [number, number, number];
  to: [number, number, number];
  color: string;
}

interface SkillsGraphSceneProps {
  nodes: GraphNode3D[];
  edges: GraphEdge3D[];
  selectedId: string | null;
  onSelectNode: (node: GraphNode3D) => void;
}

const NodeMesh: React.FC<{
  node: GraphNode3D;
  selected: boolean;
  onSelect: () => void;
}> = ({ node, selected, onSelect }) => {
  const ref = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    if (node.kind === 'skill') {
      ref.current.rotation.y = clock.getElapsedTime() * 0.45;
    }
    const pulse = selected ? 1.18 + Math.sin(clock.getElapsedTime() * 4) * 0.08 : hovered ? 1.15 : 1;
    ref.current.scale.setScalar(pulse);
  });

  useEffect(() => {
    const m = ref.current;
    return () => {
      m?.geometry?.dispose();
      if (Array.isArray(m?.material)) {
        m.material.forEach((mat) => mat.dispose());
      } else {
        m?.material?.dispose();
      }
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
        {node.kind === 'staff' ? (
          <sphereGeometry args={[0.32, 20, 20]} />
        ) : (
          <octahedronGeometry args={[0.36, 0]} />
        )}
        <meshStandardMaterial
          color={node.color}
          emissive={node.color}
          emissiveIntensity={selected ? 2.2 : hovered ? 1.5 : 0.85}
          roughness={0.25}
          metalness={0.3}
        />
      </mesh>
      {(selected || hovered || node.hasAlert) && (
        <Html distanceFactor={12} position={[0, 0.52, 0]} center>
          <div className="pointer-events-none whitespace-nowrap px-2.5 py-1 rounded-lg bg-[#070B1A]/95 border border-white/20 text-sm font-medium text-white shadow-lg">
            {node.label}
          </div>
        </Html>
      )}
    </group>
  );
};

export const SkillsGraphScene: React.FC<SkillsGraphSceneProps> = ({
  nodes,
  edges,
  selectedId,
  onSelectNode,
}) => {
  const limitedEdges = useMemo(() => edges.slice(0, 80), [edges]);

  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [0, 3.8, 12.5], fov: 48 }}
      gl={{ antialias: true }}
      className="w-full h-full rounded-2xl"
    >
      <color attach="background" args={['#070B1A']} />
      <ambientLight intensity={0.5} />
      <pointLight position={[5, 8, 6]} intensity={2} color="#22D3EE" />
      <pointLight position={[-6, -5, -4]} intensity={1.4} color="#6366F1" />

      <Stars radius={50} depth={25} count={900} factor={2.6} fade speed={0.5} />

      {limitedEdges.map((edge, idx) => (
        <Line
          key={idx}
          points={[edge.from, edge.to]}
          color={edge.color}
          transparent
          opacity={0.38}
          lineWidth={1.2}
        />
      ))}

      {nodes.map((node) => (
        <NodeMesh
          key={node.id}
          node={node}
          selected={selectedId === node.id}
          onSelect={() => onSelectNode(node)}
        />
      ))}

      <OrbitControls enableDamping dampingFactor={0.05} minDistance={5} maxDistance={22} />
      <EffectComposer>
        <Bloom intensity={0.45} luminanceThreshold={0.5} luminanceSmoothing={0.8} />
      </EffectComposer>
    </Canvas>
  );
};

export default SkillsGraphScene;
