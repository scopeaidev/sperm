'use client';

import { useRef, useMemo, useEffect, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { SpermRacer } from '@/lib/types';
import { updateRacerPosition } from '@/lib/raceEngine';

// Simple 3D Sperm with animated tail
function Sperm3D({ racer, trackPath }: { racer: SpermRacer; trackPath: THREE.CatmullRomCurve3 }) {
  const groupRef = useRef<THREE.Group>(null);
  const tailRefs = useRef<THREE.Mesh[]>([]);

  useFrame((state) => {
    if (!groupRef.current) return;

    try {
      // Get position along track
      const t = Math.min(racer.progress / 100, 0.999);
      const position = trackPath.getPointAt(t);
      const tangent = trackPath.getTangentAt(t);

      // Position sperm
      groupRef.current.position.copy(position);

      // Add lane offset
      const laneOffset = (racer.lane - 4) * 0.8;
      const normal = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();
      groupRef.current.position.add(normal.multiplyScalar(laneOffset));

      // Orient forward
      const lookAtPoint = position.clone().add(tangent);
      groupRef.current.lookAt(lookAtPoint);

      // Swimming wobble
      const time = state.clock.elapsedTime;
      groupRef.current.rotation.z = Math.sin(time * 4 + racer.lane) * 0.15;

      // Animate tail
      tailRefs.current.forEach((segment, i) => {
        if (segment) {
          const wave = Math.sin(time * 4 - i * 0.4 + racer.lane) * 0.25;
          segment.rotation.x = wave;
        }
      });
    } catch (err) {
      console.error('Sperm animation error:', err);
    }
  });

  return (
    <group ref={groupRef}>
      {/* Head */}
      <mesh castShadow>
        <sphereGeometry args={[0.25, 12, 12]} />
        <meshStandardMaterial
          color={racer.color}
          emissive={racer.color}
          emissiveIntensity={0.4}
        />
      </mesh>

      {/* Tail segments */}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <mesh
          key={i}
          ref={(el) => {
            if (el) tailRefs.current[i] = el;
          }}
          position={[-i * 0.2, 0, 0]}
          castShadow
        >
          <cylinderGeometry args={[0.06, 0.06, 0.2, 6]} />
          <meshStandardMaterial
            color={racer.color}
            emissive={racer.color}
            emissiveIntensity={0.2}
            transparent
            opacity={1 - i / 10}
          />
        </mesh>
      ))}

      {/* Light */}
      <pointLight color={racer.color} intensity={1.5} distance={3} />
    </group>
  );
}

// 3D Track
function Track({ trackPath }: { trackPath: THREE.CatmullRomCurve3 }) {
  const tubeGeometry = useMemo(() => {
    return new THREE.TubeGeometry(trackPath, 150, 2.5, 12, false);
  }, [trackPath]);

  return (
    <>
      <mesh geometry={tubeGeometry} receiveShadow>
        <meshStandardMaterial
          color="#1a1a3e"
          metalness={0.5}
          roughness={0.5}
        />
      </mesh>
      <mesh geometry={tubeGeometry}>
        <meshBasicMaterial color="#00ffff" wireframe transparent opacity={0.2} />
      </mesh>
    </>
  );
}

// Camera that follows the race
function RaceCamera({ racers, trackPath }: { racers: SpermRacer[]; trackPath: THREE.CatmullRomCurve3 }) {
  const cameraRef = useRef<THREE.PerspectiveCamera>(null);

  useFrame(() => {
    if (!cameraRef.current || racers.length === 0) return;

    try {
      const leader = racers.reduce((prev, current) =>
        current.progress > prev.progress ? current : prev
      );

      const t = Math.min(leader.progress / 100, 0.999);
      const position = trackPath.getPointAt(t);
      const tangent = trackPath.getTangentAt(t);

      const cameraOffset = tangent.clone().multiplyScalar(-10);
      cameraOffset.y += 6;

      const targetPosition = position.clone().add(cameraOffset);
      cameraRef.current.position.lerp(targetPosition, 0.03);

      const lookAhead = position.clone().add(tangent.multiplyScalar(5));
      cameraRef.current.lookAt(lookAhead);
    } catch (err) {
      console.error('Camera error:', err);
    }
  });

  return (
    <perspectiveCamera
      ref={cameraRef}
      position={[0, 6, -10]}
      fov={70}
      near={0.1}
      far={1000}
    />
  );
}

// Main Scene
function Scene({ racers }: { racers: SpermRacer[] }) {
  const trackPath = useMemo(() => {
    const points = [
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(8, 1, 8),
      new THREE.Vector3(16, 3, 12),
      new THREE.Vector3(24, 2, 20),
      new THREE.Vector3(32, 4, 24),
      new THREE.Vector3(40, 5, 32),
      new THREE.Vector3(48, 3, 40),
      new THREE.Vector3(56, 2, 44),
      new THREE.Vector3(64, 4, 52),
      new THREE.Vector3(72, 6, 60),
      new THREE.Vector3(80, 5, 68),
      new THREE.Vector3(88, 3, 76),
      new THREE.Vector3(96, 2, 80),
    ];
    return new THREE.CatmullRomCurve3(points);
  }, []);

  return (
    <>
      <ambientLight intensity={0.4} />
      <directionalLight position={[20, 30, 20]} intensity={1} castShadow />
      <pointLight position={[0, 15, 0]} intensity={0.6} color="#00ffff" />

      <fog attach="fog" args={['#000033', 20, 120]} />

      <Track trackPath={trackPath} />

      {racers.map((racer) => (
        <Sperm3D key={racer.id} racer={racer} trackPath={trackPath} />
      ))}

      <RaceCamera racers={racers} trackPath={trackPath} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[48, -8, 40]} receiveShadow>
        <planeGeometry args={[300, 300]} />
        <meshStandardMaterial color="#050510" />
      </mesh>
    </>
  );
}

// Main Component
interface RaceTrack3DProps {
  racers: SpermRacer[];
  isRacing: boolean;
  onRaceComplete?: (winner: string) => void;
}

export default function RaceTrack3DSimple({ racers, isRacing, onRaceComplete }: RaceTrack3DProps) {
  const [currentRacers, setCurrentRacers] = useState<SpermRacer[]>(racers);
  const lastTimeRef = useRef<number>(Date.now());

  useEffect(() => {
    setCurrentRacers(racers);
  }, [racers]);

  useEffect(() => {
    if (!isRacing) return;

    const interval = setInterval(() => {
      const now = Date.now();
      const deltaTime = (now - lastTimeRef.current) / 1000;
      lastTimeRef.current = now;

      setCurrentRacers((prev) => {
        const updated = prev.map((racer) => updateRacerPosition(racer, deltaTime));

        const allFinished = updated.every((r) => r.finished);
        if (allFinished && onRaceComplete) {
          const winner = updated.reduce((p, c) => (c.progress > p.progress ? c : p));
          setTimeout(() => onRaceComplete(winner.walletAddress), 100);
        }

        return updated;
      });
    }, 16);

    return () => clearInterval(interval);
  }, [isRacing, onRaceComplete]);

  return (
    <div className="w-full h-[700px] bg-black rounded-lg overflow-hidden border-2 border-purple-500/30">
      <Canvas
        shadows
        camera={{ position: [0, 6, -10], fov: 70 }}
        gl={{ antialias: true }}
      >
        <Scene racers={currentRacers} />
      </Canvas>
    </div>
  );
}

