'use client';

import { useRef, useMemo, useEffect, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import * as THREE from 'three';
import { SpermRacer } from '@/lib/types';
import { updateRacerPosition } from '@/lib/raceEngine';

// 3D Sperm Component with realistic swimming animation
function Sperm3D({ racer, trackPath }: { racer: SpermRacer; trackPath: THREE.CatmullRomCurve3 }) {
  const meshRef = useRef<THREE.Group>(null);
  const tailSegments = 12;
  const tailRefs = useRef<THREE.Mesh[]>([]);

  useFrame((state) => {
    if (!meshRef.current) return;

    // Get position along the track based on progress
    const t = racer.progress / 100;
    const position = trackPath.getPointAt(Math.min(t, 0.99));
    const tangent = trackPath.getTangentAt(Math.min(t, 0.99));

    // Position the sperm
    meshRef.current.position.copy(position);

    // Add lane offset (spread racers across track width)
    const laneOffset = (racer.lane - 5) * 0.5;
    const normal = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();
    meshRef.current.position.add(normal.multiplyScalar(laneOffset));

    // Orient sperm in direction of movement
    const lookAtPoint = position.clone().add(tangent);
    meshRef.current.lookAt(lookAtPoint);

    // Add swimming wobble
    const time = state.clock.elapsedTime;
    meshRef.current.rotation.z = Math.sin(time * 5 + racer.lane) * 0.2;

    // Animate tail segments
    tailRefs.current.forEach((segment, i) => {
      if (segment) {
        const wave = Math.sin(time * 5 - i * 0.5 + racer.lane) * 0.3;
        segment.rotation.x = wave;
        segment.position.x = -i * 0.15;
      }
    });
  });

  return (
    <group ref={meshRef}>
      {/* Sperm Head */}
      <mesh castShadow>
        <sphereGeometry args={[0.2, 16, 16]} />
        <meshStandardMaterial
          color={racer.color}
          emissive={racer.color}
          emissiveIntensity={0.5}
          metalness={0.3}
          roughness={0.4}
        />
      </mesh>

      {/* Sperm Tail - multiple segments for realistic swimming */}
      {Array.from({ length: tailSegments }).map((_, i) => (
        <mesh
          key={i}
          ref={(el) => {
            if (el) tailRefs.current[i] = el;
          }}
          position={[-i * 0.15, 0, 0]}
          castShadow
        >
          <cylinderGeometry args={[0.05 * (1 - i / tailSegments), 0.05 * (1 - i / tailSegments), 0.15, 8]} />
          <meshStandardMaterial
            color={racer.color}
            emissive={racer.color}
            emissiveIntensity={0.3}
            transparent
            opacity={1 - i / tailSegments}
          />
        </mesh>
      ))}

      {/* Glow effect */}
      <pointLight color={racer.color} intensity={2} distance={2} />
    </group>
  );
}

// 3D Race Track with curves and elevation
function RaceTrack3D({ trackPath }: { trackPath: THREE.CatmullRomCurve3 }) {
  const tubeGeometry = useMemo(() => {
    return new THREE.TubeGeometry(trackPath, 200, 2, 16, false);
  }, [trackPath]);

  return (
    <>
      {/* Main track tube */}
      <mesh geometry={tubeGeometry} receiveShadow>
        <meshStandardMaterial
          color="#1a1a3e"
          metalness={0.6}
          roughness={0.4}
          emissive="#0a0a1e"
          emissiveIntensity={0.2}
        />
      </mesh>

      {/* Track borders */}
      <mesh geometry={tubeGeometry}>
        <meshBasicMaterial color="#00ffff" wireframe transparent opacity={0.3} />
      </mesh>

      {/* Checkered pattern on track */}
      {Array.from({ length: 50 }).map((_, i) => {
        const t = i / 50;
        const position = trackPath.getPointAt(t);
        return (
          <mesh key={i} position={position} receiveShadow>
            <boxGeometry args={[0.5, 0.1, 4]} />
            <meshStandardMaterial color={i % 2 === 0 ? '#ffffff' : '#000000'} opacity={0.3} transparent />
          </mesh>
        );
      })}
    </>
  );
}

// Obstacles and power-ups
function Obstacles({ trackPath }: { trackPath: THREE.CatmullRomCurve3 }) {
  const obstacles = useMemo(() => {
    const obs = [];
    for (let i = 0; i < 15; i++) {
      const t = (i + 1) / 16;
      const position = trackPath.getPointAt(t);
      const type = Math.random() > 0.5 ? 'boost' : 'slowdown';
      obs.push({ position, type, id: i });
    }
    return obs;
  }, [trackPath]);

  return (
    <>
      {obstacles.map((obs) => (
        <mesh key={obs.id} position={obs.position}>
          <octahedronGeometry args={[0.3, 0]} />
          <meshStandardMaterial
            color={obs.type === 'boost' ? '#00ff00' : '#ff0000'}
            emissive={obs.type === 'boost' ? '#00ff00' : '#ff0000'}
            emissiveIntensity={1}
          />
          <pointLight
            color={obs.type === 'boost' ? '#00ff00' : '#ff0000'}
            intensity={3}
            distance={3}
          />
        </mesh>
      ))}
    </>
  );
}

// Dynamic camera that follows the race
function RaceCamera({ racers, trackPath }: { racers: SpermRacer[]; trackPath: THREE.CatmullRomCurve3 }) {
  const cameraRef = useRef<THREE.PerspectiveCamera>(null);

  useFrame(() => {
    if (!cameraRef.current || racers.length === 0) return;

    // Find the leading racer
    const leader = racers.reduce((prev, current) =>
      current.progress > prev.progress ? current : prev
    );

    const t = Math.min(leader.progress / 100, 0.99);
    const position = trackPath.getPointAt(t);
    const tangent = trackPath.getTangentAt(t);

    // Position camera behind and above the leader
    const cameraOffset = tangent.clone().multiplyScalar(-8);
    cameraOffset.y += 5;

    const targetPosition = position.clone().add(cameraOffset);
    
    // Smooth camera movement
    cameraRef.current.position.lerp(targetPosition, 0.05);
    
    // Look at a point ahead of the leader
    const lookAhead = position.clone().add(tangent.multiplyScalar(3));
    cameraRef.current.lookAt(lookAhead);
  });

  return <PerspectiveCamera ref={cameraRef} makeDefault position={[0, 5, -10]} fov={75} />;
}

// Main 3D Scene
function Scene({ racers }: { racers: SpermRacer[] }) {
  // Create a complex 3D track path with curves and elevation
  const trackPath = useMemo(() => {
    const points = [
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(5, 1, 5),
      new THREE.Vector3(10, 2, 3),
      new THREE.Vector3(15, 3, 8),
      new THREE.Vector3(20, 2, 12),
      new THREE.Vector3(25, 4, 10),
      new THREE.Vector3(30, 5, 15),
      new THREE.Vector3(35, 3, 20),
      new THREE.Vector3(40, 2, 18),
      new THREE.Vector3(45, 4, 25),
      new THREE.Vector3(50, 5, 30),
      new THREE.Vector3(55, 6, 28),
      new THREE.Vector3(60, 4, 35),
      new THREE.Vector3(65, 3, 40),
      new THREE.Vector3(70, 2, 38),
      new THREE.Vector3(75, 5, 45),
      new THREE.Vector3(80, 7, 50),
    ];
    return new THREE.CatmullRomCurve3(points);
  }, []);

  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 20, 10]} intensity={1} castShadow />
      <pointLight position={[0, 10, 0]} intensity={0.5} color="#00ffff" />

      {/* Fog for depth */}
      <fog attach="fog" args={['#000033', 10, 100]} />

      {/* Track */}
      <RaceTrack3D trackPath={trackPath} />

      {/* Obstacles */}
      <Obstacles trackPath={trackPath} />

      {/* Sperm racers */}
      {racers.map((racer) => (
        <Sperm3D key={racer.id} racer={racer} trackPath={trackPath} />
      ))}

      {/* Dynamic camera */}
      <RaceCamera racers={racers} trackPath={trackPath} />

      {/* Ground plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[40, -5, 25]} receiveShadow>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color="#0a0a1a" />
      </mesh>
    </>
  );
}

// Main component
interface RaceTrack3DProps {
  racers: SpermRacer[];
  isRacing: boolean;
  onRaceComplete?: (winner: string) => void;
}

export default function RaceTrack3DComponent({ racers, isRacing, onRaceComplete }: RaceTrack3DProps) {
  const [currentRacers, setCurrentRacers] = useState<SpermRacer[]>(racers);
  const [error, setError] = useState<string | null>(null);
  const lastTimeRef = useRef<number>(Date.now());

  useEffect(() => {
    setCurrentRacers(racers);
  }, [racers]);

  useEffect(() => {
    if (!isRacing) return;

    const interval = setInterval(() => {
      try {
        const now = Date.now();
        const deltaTime = (now - lastTimeRef.current) / 1000;
        lastTimeRef.current = now;

        setCurrentRacers((prev) => {
          const updated = prev.map((racer) => updateRacerPosition(racer, deltaTime));

          // Check if race is complete
          const allFinished = updated.every((r) => r.finished);
          if (allFinished && onRaceComplete) {
            const winner = updated.reduce((prev, current) =>
              (current.progress > prev.progress) ? current : prev
            );
            setTimeout(() => onRaceComplete(winner.walletAddress), 100);
          }

          return updated;
        });
      } catch (err) {
        console.error('Race update error:', err);
        setError('Race update failed');
      }
    }, 16); // ~60 FPS

    return () => clearInterval(interval);
  }, [isRacing, onRaceComplete]);

  if (error) {
    return (
      <div className="w-full h-[700px] bg-black rounded-lg overflow-hidden border-2 border-red-500/30 flex items-center justify-center">
        <div className="text-red-400 text-xl">Error: {error}</div>
      </div>
    );
  }

  return (
    <div className="w-full h-[700px] bg-black rounded-lg overflow-hidden border-2 border-purple-500/30">
      <Canvas
        shadows
        gl={{ antialias: true, alpha: false }}
        dpr={[1, 2]}
        onCreated={({ gl }) => {
          gl.setClearColor('#000033');
        }}
      >
        <Scene racers={currentRacers} />
      </Canvas>
    </div>
  );
}

