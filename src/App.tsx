import { useState, useRef, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, PerspectiveCamera, ContactShadows, OrbitControls } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette, ToneMapping } from '@react-three/postprocessing';
import * as THREE from 'three';
import { damp } from 'maath/easing';

// 引入刚才做好的组件
import { Foliage } from './components/Foliage';
import { Decorations } from './components/Instances';
import { PALETTE } from './utils/colors';

const SceneContent = () => {
  // 0 = 树, 1 = 爆炸
  const [chaosTarget, setChaosTarget] = useState(0);
  const chaosSignal = useRef(0); // 平滑后的信号
  
  // 鼠标交互：按下爆炸，松开还原
  useFrame((state, delta) => {
    // 平滑插值
    damp(chaosSignal, 'current', chaosTarget, 0.2, delta);
    
    // 简单的摄像机微动 (呼吸感)
    const t = state.clock.elapsedTime;
    state.camera.position.y = 4 + Math.sin(t * 0.5) * 0.2;
    state.camera.lookAt(0, 5, 0);
  });

  return (
    <>
      <group 
        onPointerDown={() => setChaosTarget(1)} 
        onPointerUp={() => setChaosTarget(0)}
        // 覆盖整个屏幕的隐形交互层
        onPointerMissed={() => setChaosTarget(0)}
      >
        {/* 针叶系统 */}
        <Foliage chaosSignal={chaosSignal.current} />
        
        {/* 装饰物系统 */}
        <Decorations chaosSignal={chaosSignal.current} />
      </group>

      {/* --- 灯光系统 --- */}
      <ambientLight intensity={0.2} color={PALETTE.emerald} />
      {/* 金色主光，制造阴影 */}
      <spotLight 
        position={[10, 20, 10]} 
        angle={0.3} 
        penumbra={0.5} 
        intensity={200} 
        color={PALETTE.gold} 
        castShadow 
      />
      {/* 底部补光 */}
      <pointLight position={[-5, -2, 5]} intensity={10} color={PALETTE.cream} />
      
      {/* 环境光反射 */}
      <Environment preset="lobby" background={false} />
      
      {/* 地面阴影 */}
      <ContactShadows opacity={0.5} scale={30} blur={2} far={10} color="#001a0f" />
    </>
  );
};

export default function App() {
  return (
    <div style={{ width: '100vw', height: '100vh', background: 'linear-gradient(to bottom, #001a0f, #000c07)' }}>
      <Canvas shadows gl={{ antialias: false, toneMappingExposure: 1.1 }}>
        <PerspectiveCamera makeDefault position={[0, 4, 20]} fov={50} />
        
        <Suspense fallback={null}>
          <SceneContent />
        </Suspense>

        {/* --- 后期处理特效 --- */}
        <EffectComposer>
          <ToneMapping />
          <Bloom 
            luminanceThreshold={0.2} // 只有非常亮的地方才发光
            intensity={1.8} 
            radius={0.6} 
            mipmapBlur 
          />
          <Vignette eskil={false} offset={0.1} darkness={1.1} />
        </EffectComposer>
        
        {/* 允许鼠标旋转查看 */}
        <OrbitControls enableZoom={false} enablePan={false} maxPolarAngle={Math.PI / 1.8} />
      </Canvas>

      {/* --- UI 界面 --- */}
      <div style={{
        position: 'absolute', bottom: '40px', left: '0', width: '100%', 
        textAlign: 'center', pointerEvents: 'none', zIndex: 10,
        color: '#F5E6D3', fontFamily: 'serif'
      }}>
        <h1 style={{ fontSize: '3rem', letterSpacing: '0.2em', margin: 0, textTransform: 'uppercase' }}>
          Noël De Luxe
        </h1>
        <p style={{ opacity: 0.7, marginTop: '10px', fontSize: '0.9rem' }}>
          点击并按住画面释放魔法 / CLICK & HOLD TO UNLEASH
        </p>
      </div>
    </div>
  );
}
