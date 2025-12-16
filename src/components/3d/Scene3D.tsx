import { Canvas } from '@react-three/fiber';
import { OrbitControls, Float, Stars, Environment, ContactShadows } from '@react-three/drei';
import { Suspense } from 'react';
import { AirplaneModel } from './AirplaneModel';

export const Scene3D = () => {
  return (
    <div className="absolute inset-0 -z-10">
      <Canvas
        camera={{ position: [5, 3, 10], fov: 40 }}
        style={{ background: 'transparent' }}
        shadows
      >
        <Suspense fallback={null}>
          {/* Ambient lighting for base illumination */}
          <ambientLight intensity={0.3} />
          
          {/* Key light - main illumination */}
          <directionalLight
            position={[10, 10, 5]}
            intensity={1.5}
            color="#ffffff"
            castShadow
            shadow-mapSize={[2048, 2048]}
          />
          
          {/* Fill light - soften shadows */}
          <directionalLight
            position={[-5, 5, -5]}
            intensity={0.5}
            color="#87ceeb"
          />
          
          {/* Accent lights for premium feel */}
          <spotLight
            position={[15, 8, 10]}
            angle={0.4}
            penumbra={1}
            intensity={0.8}
            color="#00d4ff"
          />
          <spotLight
            position={[-10, 5, -10]}
            angle={0.3}
            penumbra={1}
            intensity={0.4}
            color="#a855f7"
          />
          
          {/* Rim light for depth */}
          <pointLight position={[0, -5, 0]} intensity={0.2} color="#ff6b35" />
          
          <Float
            speed={1}
            rotationIntensity={0.1}
            floatIntensity={0.3}
          >
            <AirplaneModel />
          </Float>
          
          {/* Contact shadow for grounding */}
          <ContactShadows
            position={[0, -2, 0]}
            opacity={0.4}
            scale={20}
            blur={2}
            far={4}
          />
          
          <Stars
            radius={100}
            depth={50}
            count={2000}
            factor={4}
            saturation={0}
            fade
            speed={0.5}
          />
          
          <Environment preset="night" />
          
          <OrbitControls
            enableZoom={false}
            enablePan={false}
            autoRotate
            autoRotateSpeed={0.3}
            maxPolarAngle={Math.PI / 2}
            minPolarAngle={Math.PI / 3}
          />
        </Suspense>
      </Canvas>
    </div>
  );
};
