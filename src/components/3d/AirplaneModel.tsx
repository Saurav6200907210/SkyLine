import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export const AirplaneModel = () => {
  const groupRef = useRef<THREE.Group>(null);
  const propellerLeftRef = useRef<THREE.Mesh>(null);
  const propellerRightRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (groupRef.current) {
      // Gentle cruising motion
      const time = state.clock.elapsedTime;
      groupRef.current.rotation.z = Math.sin(time * 0.3) * 0.02;
      groupRef.current.rotation.x = Math.sin(time * 0.2) * 0.01;
      groupRef.current.position.y = Math.sin(time * 0.4) * 0.1;
    }
    
    // Animate engine fans
    if (propellerLeftRef.current) {
      propellerLeftRef.current.rotation.z += 0.3;
    }
    if (propellerRightRef.current) {
      propellerRightRef.current.rotation.z += 0.3;
    }
  });

  // Materials
  const fuselageMaterial = new THREE.MeshStandardMaterial({
    color: '#e8e8e8',
    metalness: 0.4,
    roughness: 0.3,
  });

  const wingMaterial = new THREE.MeshStandardMaterial({
    color: '#d0d0d0',
    metalness: 0.5,
    roughness: 0.4,
  });

  const engineMaterial = new THREE.MeshStandardMaterial({
    color: '#2a2a2a',
    metalness: 0.7,
    roughness: 0.3,
  });

  const windowMaterial = new THREE.MeshStandardMaterial({
    color: '#1a3a5c',
    metalness: 0.9,
    roughness: 0.1,
    emissive: '#0a1a2c',
    emissiveIntensity: 0.3,
  });

  const brandMaterial = new THREE.MeshStandardMaterial({
    color: '#00d4ff',
    metalness: 0.6,
    roughness: 0.3,
    emissive: '#00d4ff',
    emissiveIntensity: 0.4,
  });

  const tailMaterial = new THREE.MeshStandardMaterial({
    color: '#0066cc',
    metalness: 0.5,
    roughness: 0.4,
  });

  return (
    <group ref={groupRef} scale={0.6} rotation={[0, Math.PI * 0.15, 0]} position={[0, 0, 0]}>
      {/* Main Fuselage - Cylindrical body */}
      <mesh position={[0, 0, 0]} castShadow receiveShadow>
        <capsuleGeometry args={[0.5, 6, 16, 32]} />
        <primitive object={fuselageMaterial} attach="material" />
      </mesh>

      {/* Nose Cone */}
      <mesh position={[0, 0, 3.8]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <coneGeometry args={[0.5, 1.2, 32]} />
        <primitive object={fuselageMaterial} attach="material" />
      </mesh>

      {/* Cockpit Windows */}
      <mesh position={[0, 0.35, 3.2]} rotation={[0.3, 0, 0]}>
        <boxGeometry args={[0.6, 0.25, 0.8]} />
        <primitive object={windowMaterial} attach="material" />
      </mesh>

      {/* Passenger Windows - Left side */}
      {[-1.5, -0.5, 0.5, 1.5, 2.3].map((z, i) => (
        <mesh key={`window-left-${i}`} position={[0.48, 0.1, z]} rotation={[0, Math.PI / 2, 0]}>
          <boxGeometry args={[0.25, 0.15, 0.05]} />
          <primitive object={windowMaterial} attach="material" />
        </mesh>
      ))}

      {/* Passenger Windows - Right side */}
      {[-1.5, -0.5, 0.5, 1.5, 2.3].map((z, i) => (
        <mesh key={`window-right-${i}`} position={[-0.48, 0.1, z]} rotation={[0, Math.PI / 2, 0]}>
          <boxGeometry args={[0.25, 0.15, 0.05]} />
          <primitive object={windowMaterial} attach="material" />
        </mesh>
      ))}

      {/* Brand Stripe */}
      <mesh position={[0, -0.1, 0]}>
        <torusGeometry args={[0.52, 0.03, 8, 32, Math.PI * 2]} />
        <primitive object={brandMaterial} attach="material" />
      </mesh>

      {/* Left Wing */}
      <group position={[2.2, -0.2, -0.3]}>
        <mesh castShadow>
          <boxGeometry args={[4, 0.08, 1.2]} />
          <primitive object={wingMaterial} attach="material" />
        </mesh>
        {/* Wing tip */}
        <mesh position={[2.1, 0.15, 0]} rotation={[0, 0, 0.3]}>
          <boxGeometry args={[0.4, 0.5, 0.3]} />
          <primitive object={tailMaterial} attach="material" />
        </mesh>
        {/* Flap */}
        <mesh position={[1, -0.08, -0.4]}>
          <boxGeometry args={[1.5, 0.04, 0.3]} />
          <primitive object={wingMaterial} attach="material" />
        </mesh>
      </group>

      {/* Right Wing */}
      <group position={[-2.2, -0.2, -0.3]}>
        <mesh castShadow>
          <boxGeometry args={[4, 0.08, 1.2]} />
          <primitive object={wingMaterial} attach="material" />
        </mesh>
        {/* Wing tip */}
        <mesh position={[-2.1, 0.15, 0]} rotation={[0, 0, -0.3]}>
          <boxGeometry args={[0.4, 0.5, 0.3]} />
          <primitive object={tailMaterial} attach="material" />
        </mesh>
        {/* Flap */}
        <mesh position={[-1, -0.08, -0.4]}>
          <boxGeometry args={[1.5, 0.04, 0.3]} />
          <primitive object={wingMaterial} attach="material" />
        </mesh>
      </group>

      {/* Left Engine */}
      <group position={[1.8, -0.5, 0]}>
        {/* Engine nacelle */}
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.35, 0.3, 1.2, 32]} />
          <primitive object={engineMaterial} attach="material" />
        </mesh>
        {/* Engine intake */}
        <mesh position={[0, 0, 0.65]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.32, 0.35, 0.15, 32]} />
          <meshStandardMaterial color="#1a1a1a" metalness={0.8} roughness={0.2} />
        </mesh>
        {/* Engine fan */}
        <mesh ref={propellerLeftRef} position={[0, 0, 0.6]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.28, 0.28, 0.05, 6]} />
          <meshStandardMaterial color="#4a4a4a" metalness={0.6} roughness={0.3} />
        </mesh>
        {/* Pylon */}
        <mesh position={[0, 0.25, 0]}>
          <boxGeometry args={[0.1, 0.3, 0.6]} />
          <primitive object={wingMaterial} attach="material" />
        </mesh>
      </group>

      {/* Right Engine */}
      <group position={[-1.8, -0.5, 0]}>
        {/* Engine nacelle */}
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.35, 0.3, 1.2, 32]} />
          <primitive object={engineMaterial} attach="material" />
        </mesh>
        {/* Engine intake */}
        <mesh position={[0, 0, 0.65]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.32, 0.35, 0.15, 32]} />
          <meshStandardMaterial color="#1a1a1a" metalness={0.8} roughness={0.2} />
        </mesh>
        {/* Engine fan */}
        <mesh ref={propellerRightRef} position={[0, 0, 0.6]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.28, 0.28, 0.05, 6]} />
          <meshStandardMaterial color="#4a4a4a" metalness={0.6} roughness={0.3} />
        </mesh>
        {/* Pylon */}
        <mesh position={[0, 0.25, 0]}>
          <boxGeometry args={[0.1, 0.3, 0.6]} />
          <primitive object={wingMaterial} attach="material" />
        </mesh>
      </group>

      {/* Tail Section */}
      {/* Tail cone */}
      <mesh position={[0, 0.15, -3.5]} rotation={[-Math.PI / 2, 0, 0]} castShadow>
        <coneGeometry args={[0.45, 1.5, 32]} />
        <primitive object={fuselageMaterial} attach="material" />
      </mesh>

      {/* Vertical Stabilizer (Tail fin) */}
      <mesh position={[0, 0.9, -3.2]} castShadow>
        <boxGeometry args={[0.08, 1.4, 1]} />
        <primitive object={tailMaterial} attach="material" />
      </mesh>
      {/* Rudder */}
      <mesh position={[0, 0.9, -3.7]}>
        <boxGeometry args={[0.06, 1.2, 0.4]} />
        <primitive object={brandMaterial} attach="material" />
      </mesh>

      {/* Horizontal Stabilizers */}
      <mesh position={[1, 0.2, -3.3]} castShadow>
        <boxGeometry args={[1.8, 0.06, 0.6]} />
        <primitive object={wingMaterial} attach="material" />
      </mesh>
      <mesh position={[-1, 0.2, -3.3]} castShadow>
        <boxGeometry args={[1.8, 0.06, 0.6]} />
        <primitive object={wingMaterial} attach="material" />
      </mesh>

      {/* APU Exhaust */}
      <mesh position={[0, 0, -4.1]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.08, 0.1, 0.2, 16]} />
        <primitive object={engineMaterial} attach="material" />
      </mesh>

      {/* Landing lights */}
      <pointLight position={[0, 0, 4.2]} intensity={0.5} color="#ffffff" distance={3} />
      <pointLight position={[4.2, -0.2, -0.3]} intensity={0.2} color="#ff0000" distance={2} />
      <pointLight position={[-4.2, -0.2, -0.3]} intensity={0.2} color="#00ff00" distance={2} />
    </group>
  );
};
