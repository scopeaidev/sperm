'use client';

import { useRef, useMemo, useEffect, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { SpermRacer } from '@/lib/types';
import { updateRacerPosition } from '@/lib/raceEngine';

// Realistic Sperm Cell with proper shape and swimming motion
function SpermCell({ racer, trackPath }: { racer: SpermRacer; trackPath: THREE.CatmullRomCurve3 }) {
  const groupRef = useRef<THREE.Group>(null);
  const tailPoints = useRef<THREE.Vector3[]>([]);
  const tailLineRef = useRef<THREE.Line>(null);

  useFrame((state) => {
    if (!groupRef.current) return;

    try {
      const t = Math.min(racer.progress / 100, 0.999);
      const position = trackPath.getPointAt(t);
      const tangent = trackPath.getTangentAt(t);

      // Spread racers across the womb canal
      const angle = (racer.lane / 10) * Math.PI * 2;
      const radius = 3 + Math.sin(state.clock.elapsedTime * 2 + racer.lane) * 0.5;
      const offset = new THREE.Vector3(
        Math.cos(angle) * radius,
        Math.sin(angle) * radius,
        0
      );

      groupRef.current.position.copy(position).add(offset);

      // Orient sperm forward
      const lookAtPoint = position.clone().add(tangent);
      groupRef.current.lookAt(lookAtPoint);

      // Realistic swimming motion - side to side wiggle
      const time = state.clock.elapsedTime;
      const swimSpeed = 6;
      groupRef.current.rotation.z = Math.sin(time * swimSpeed + racer.lane) * 0.3;
      groupRef.current.rotation.y = Math.sin(time * swimSpeed * 0.5 + racer.lane) * 0.15;

      // Update tail curve for realistic whipping motion
      const tailLength = 25;
      const segments = 20;
      tailPoints.current = [];

      for (let i = 0; i < segments; i++) {
        const segmentT = i / segments;
        const wave1 = Math.sin(time * swimSpeed - segmentT * 8 + racer.lane) * 0.4;
        const wave2 = Math.cos(time * swimSpeed * 1.3 - segmentT * 6 + racer.lane) * 0.3;
        
        tailPoints.current.push(
          new THREE.Vector3(
            -segmentT * tailLength,
            wave1 * (1 - segmentT * 0.5),
            wave2 * (1 - segmentT * 0.5)
          )
        );
      }

      // Update tail geometry
      if (tailLineRef.current) {
        const curve = new THREE.CatmullRomCurve3(tailPoints.current);
        const points = curve.getPoints(50);
        tailLineRef.current.geometry.setFromPoints(points);
      }
    } catch (err) {
      console.error('Sperm animation error:', err);
    }
  });

  return (
    <group ref={groupRef}>
      {/* Sperm Head - oval shaped */}
      <mesh castShadow>
        <sphereGeometry args={[0.4, 16, 16]} />
        <meshStandardMaterial
          color={racer.color}
          emissive={racer.color}
          emissiveIntensity={0.3}
          metalness={0.2}
          roughness={0.6}
        />
      </mesh>

      {/* Midpiece - connecting section */}
      <mesh position={[-0.5, 0, 0]} castShadow>
        <cylinderGeometry args={[0.15, 0.1, 0.6, 8]} rotation={[0, 0, Math.PI / 2]} />
        <meshStandardMaterial
          color={racer.color}
          emissive={racer.color}
          emissiveIntensity={0.2}
        />
      </mesh>

      {/* Tail - wavy line */}
      <line ref={tailLineRef}>
        <bufferGeometry />
        <lineBasicMaterial color={racer.color} linewidth={3} transparent opacity={0.8} />
      </line>

      {/* Glow effect */}
      <pointLight color={racer.color} intensity={2} distance={4} decay={2} />
    </group>
  );
}

// Womb Environment - organic tunnel
function WombTunnel({ trackPath }: { trackPath: THREE.CatmullRomCurve3 }) {
  const meshRef = useRef<THREE.Mesh>(null);

  // Create organic womb-like tunnel
  const geometry = useMemo(() => {
    const tubeGeometry = new THREE.TubeGeometry(trackPath, 200, 8, 16, false);
    return tubeGeometry;
  }, [trackPath]);

  useFrame((state) => {
    if (meshRef.current) {
      // Subtle pulsing like living tissue
      const scale = 1 + Math.sin(state.clock.elapsedTime * 0.5) * 0.05;
      meshRef.current.scale.set(scale, scale, scale);
    }
  });

  return (
    <>
      {/* Inner wall - pink/red organic tissue */}
      <mesh ref={meshRef} geometry={geometry}>
        <meshStandardMaterial
          color="#ff9999"
          roughness={0.8}
          metalness={0.1}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Outer wall with texture */}
      <mesh geometry={geometry}>
        <meshStandardMaterial
          color="#cc6666"
          roughness={0.9}
          metalness={0.05}
          side={THREE.BackSide}
          transparent
          opacity={0.6}
        />
      </mesh>
    </>
  );
}

// Organic particles floating in the fluid
function FloatingParticles({ trackPath }: { trackPath: THREE.CatmullRomCurve3 }) {
  const particlesRef = useRef<THREE.Points>(null);

  const particles = useMemo(() => {
    const count = 500;
    const positions = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      const t = Math.random();
      const point = trackPath.getPointAt(t);
      const angle = Math.random() * Math.PI * 2;
      const radius = Math.random() * 6;

      positions[i * 3] = point.x + Math.cos(angle) * radius;
      positions[i * 3 + 1] = point.y + Math.sin(angle) * radius;
      positions[i * 3 + 2] = point.z + (Math.random() - 0.5) * 10;
    }

    return positions;
  }, [trackPath]);

  useFrame((state) => {
    if (particlesRef.current) {
      particlesRef.current.rotation.y = state.clock.elapsedTime * 0.05;
    }
  });

  return (
    <points ref={particlesRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={particles.length / 3}
          array={particles}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.1}
        color="#ffcccc"
        transparent
        opacity={0.4}
        sizeAttenuation
      />
    </points>
  );
}

// Egg cell at the end (goal)
function EggCell({ trackPath }: { trackPath: THREE.CatmullRomCurve3 }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const position = trackPath.getPointAt(0.95);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.2;
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 2) * 0.1;
      meshRef.current.scale.set(pulse, pulse, pulse);
    }
  });

  return (
    <mesh ref={meshRef} position={position}>
      <sphereGeometry args={[3, 32, 32]} />
      <meshStandardMaterial
        color="#ffdd88"
        emissive="#ffaa44"
        emissiveIntensity={0.5}
        roughness={0.4}
        metalness={0.2}
      />
      <pointLight color="#ffaa44" intensity={5} distance={15} />
    </mesh>
  );
}

// Dynamic camera following the action
function WombCamera({ racers, trackPath }: { racers: SpermRacer[]; trackPath: THREE.CatmullRomCurve3 }) {
  const cameraRef = useRef<THREE.PerspectiveCamera>(null);

  useFrame((state) => {
    if (!cameraRef.current || racers.length === 0) return;

    try {
      const leader = racers.reduce((prev, current) =>
        current.progress > prev.progress ? current : prev
      );

      const t = Math.min(leader.progress / 100, 0.999);
      const position = trackPath.getPointAt(t);
      const tangent = trackPath.getTangentAt(t);

      // Camera follows from behind and slightly above
      const cameraOffset = tangent.clone().multiplyScalar(-12);
      cameraOffset.y += 5 + Math.sin(state.clock.elapsedTime * 0.5) * 1;

      const targetPosition = position.clone().add(cameraOffset);
      cameraRef.current.position.lerp(targetPosition, 0.05);

      // Look ahead at the path
      const lookAhead = position.clone().add(tangent.multiplyScalar(8));
      cameraRef.current.lookAt(lookAhead);
    } catch (err) {
      console.error('Camera error:', err);
    }
  });

  return (
    <perspectiveCamera
      ref={cameraRef}
      position={[0, 8, -15]}
      fov={75}
      near={0.1}
      far={1000}
    />
  );
}

// Main Scene
function WombScene({ racers }: { racers: SpermRacer[] }) {
  const trackPath = useMemo(() => {
    // Create a winding path through the womb
    const points = [];
    const segments = 20;
    
    for (let i = 0; i < segments; i++) {
      const t = i / segments;
      const x = t * 100;
      const y = Math.sin(t * Math.PI * 3) * 8 + Math.cos(t * Math.PI * 2) * 4;
      const z = Math.cos(t * Math.PI * 4) * 6 + Math.sin(t * Math.PI * 3) * 5;
      points.push(new THREE.Vector3(x, y, z));
    }
    
    return new THREE.CatmullRomCurve3(points);
  }, []);

  return (
    <>
      {/* Ambient lighting - warm womb environment */}
      <ambientLight intensity={0.3} color="#ffcccc" />
      
      {/* Main directional light */}
      <directionalLight position={[20, 30, 20]} intensity={0.8} color="#ffdddd" castShadow />
      
      {/* Atmospheric point lights */}
      <pointLight position={[0, 10, 0]} intensity={0.5} color="#ff8888" distance={50} />
      <pointLight position={[50, 5, 0]} intensity={0.4} color="#ffaaaa" distance={40} />
      
      {/* Fog for depth - pinkish hue */}
      <fog attach="fog" args={['#331111', 20, 100]} />

      {/* Womb tunnel */}
      <WombTunnel trackPath={trackPath} />

      {/* Floating particles in fluid */}
      <FloatingParticles trackPath={trackPath} />

      {/* Egg cell at the end */}
      <EggCell trackPath={trackPath} />

      {/* Sperm cells racing */}
      {racers.map((racer) => (
        <SpermCell key={racer.id} racer={racer} trackPath={trackPath} />
      ))}

      {/* Dynamic camera */}
      <WombCamera racers={racers} trackPath={trackPath} />
    </>
  );
}

// Main Component
interface WombRaceTrackProps {
  racers: SpermRacer[];
  isRacing: boolean;
  onRaceComplete?: (winner: string) => void;
}

export default function WombRaceTrack({ racers, isRacing, onRaceComplete }: WombRaceTrackProps) {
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
    <div className="w-full h-[700px] bg-gradient-to-b from-pink-950 to-red-950 rounded-lg overflow-hidden border-2 border-pink-500/30 shadow-2xl">
      <Canvas
        shadows
        camera={{ position: [0, 8, -15], fov: 75 }}
        gl={{ antialias: true }}
      >
        <WombScene racers={currentRacers} />
      </Canvas>
    </div>
  );
}

