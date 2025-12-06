import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getChaosPosition, getTreePosition } from '../utils/geometry';
import { PALETTE } from '../utils/colors';

const FoliageMaterial = {
  uniforms: {
    uMix: { value: 0 },
    uTime: { value: 0 },
    uColorBase: { value: PALETTE.emerald },
    uColorLight: { value: PALETTE.emeraldLight },
  },
  vertexShader: `
    uniform float uMix;
    uniform float uTime;
    attribute vec3 aTargetPos;
    attribute vec3 aChaosPos;
    attribute float aRandom;
    varying float vRandom;
    void main() {
      vRandom = aRandom;
      vec3 pos = mix(aTargetPos, aChaosPos, uMix);
      pos.y += sin(pos.x * 0.5 + uTime) * 0.1;
      vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
      gl_PointSize = (100.0 * aRandom) / -mvPosition.z;
      gl_Position = projectionMatrix * mvPosition;
    }
  `,
  fragmentShader: `
    uniform vec3 uColorBase;
    uniform vec3 uColorLight;
    varying float vRandom;
    void main() {
      if (length(gl_PointCoord - vec2(0.5)) > 0.5) discard;
      vec3 color = mix(uColorBase, uColorLight, vRandom);
      gl_FragColor = vec4(color, 1.0);
    }
  `
};

export const Foliage = ({ chaosSignal }: { chaosSignal: number }) => {
  const COUNT = 15000;
  const shaderRef = useRef<THREE.ShaderMaterial>(null);

  const [positions, targetPos, chaosPos, randoms] = useMemo(() => {
    const p = new Float32Array(COUNT * 3);
    const t = new Float32Array(COUNT * 3);
    const c = new Float32Array(COUNT * 3);
    const r = new Float32Array(COUNT);
    for (let i = 0; i < COUNT; i++) {
      getTreePosition(i, COUNT).toArray(t, i * 3);
      getChaosPosition().toArray(c, i * 3);
      getTreePosition(i, COUNT).toArray(p, i * 3);
      r[i] = Math.random();
    }
    return [p, t, c, r];
  }, []);

  useFrame((state, delta) => {
    if (shaderRef.current) {
      shaderRef.current.uniforms.uTime.value = state.clock.elapsedTime;
      shaderRef.current.uniforms.uMix.value = THREE.MathUtils.lerp(
        shaderRef.current.uniforms.uMix.value, chaosSignal, delta * 2
      );
    }
  });

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aTargetPos" args={[targetPos, 3]} />
        <bufferAttribute attach="attributes-aChaosPos" args={[chaosPos, 3]} />
        <bufferAttribute attach="attributes-aRandom" args={[randoms, 1]} />
      </bufferGeometry>
      <shaderMaterial ref={shaderRef} args={[FoliageMaterial]} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
};
