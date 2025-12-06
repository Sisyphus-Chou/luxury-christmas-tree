import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { damp3 } from 'maath/easing';
import { getChaosPosition, getTreePosition } from '../utils/geometry';
import { getRandomLuxuryColor, PALETTE } from '../utils/colors';

// 🎁 装饰物组件
type InstanceType = 'sphere' | 'box' | 'polaroid';

interface InstancedGroupProps {
  type: InstanceType;
  count: number;
  chaosSignal: number;
  weight?: number; // 重量：决定飞回来的速度 (越小越重/慢)
  scale?: number;
}

const InstancedGroup = ({ type, count, chaosSignal, weight = 1, scale = 1 }: InstancedGroupProps) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  // 1. 预计算每个装饰物的“树上位置”和“爆炸位置”
  const data = useMemo(() => {
    return Array.from({ length: count }, (_, i) => {
      // 礼物和照片在树的外层(半径大)，彩球在内层
      const radiusScale = type === 'sphere' ? 0.9 : 1.2;
      return {
        target: getTreePosition(i, count, radiusScale), // 树形态坐标
        chaos: getChaosPosition(40),                    // 爆炸形态坐标
        // 随机旋转角度
        chaosRot: new THREE.Euler(Math.random()*Math.PI, Math.random()*Math.PI, 0),
        targetRot: new THREE.Euler(Math.random()*0.5, Math.random()*Math.PI*2, 0),
        color: getRandomLuxuryColor(type === 'box' ? 'gift' : 'ornament'),
        size: Math.random() * 0.5 + 0.5,
        currentPos: new THREE.Vector3(), // 动画过程中的临时坐标
      };
    });
  }, [count, type]);

  // 2. 每一帧更新位置 (动画核心)
  useFrame((state, delta) => {
    if (!meshRef.current) return;

    // 根据物体重量计算阻尼系数 (maath 库的 damp 函数实现丝滑缓冲)
    const dampTime = 0.5 * weight; 

    data.forEach((item, i) => {
      // 计算这一帧的目标在哪里 (在 Chaos 和 Tree 之间插值)
      const dest = new THREE.Vector3().lerpVectors(item.target, item.chaos, chaosSignal);
      
      // 平滑移动当前位置 -> 目标位置
      damp3(item.currentPos, dest, 0.2, delta * dampTime);
      dummy.position.copy(item.currentPos);

      // 旋转动画：爆炸时乱转，归位时整齐
      if (chaosSignal > 0.5) {
        dummy.rotation.x += delta * 0.5;
        dummy.rotation.z += delta * 0.2;
      } else {
        // 归位时回到设定好的朝向
        dummy.rotation.x = THREE.MathUtils.lerp(dummy.rotation.x, item.targetRot.x, delta * 2);
        dummy.rotation.y = THREE.MathUtils.lerp(dummy.rotation.y, item.targetRot.y, delta * 2);
        dummy.rotation.z = THREE.MathUtils.lerp(dummy.rotation.z, item.targetRot.z, delta * 2);
      }

      dummy.scale.setScalar(item.size * scale);
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);
      meshRef.current!.setColorAt(i, item.color);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
    if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true;
  });

  // 3. 根据类型选择几何体和材质
  let geometry, material;
  
  if (type === 'sphere') {
    geometry = new THREE.SphereGeometry(0.3, 16, 16);
    material = new THREE.MeshStandardMaterial({ roughness: 0.1, metalness: 0.8 }); // 金属高光彩球
  } else if (type === 'box') {
    geometry = new THREE.BoxGeometry(0.5, 0.5, 0.5);
    material = new THREE.MeshStandardMaterial({ roughness: 0.5, metalness: 0.1 }); // 哑光礼物盒
  } else {
    // 拍立得照片 (简单的白板模拟)
    geometry = new THREE.PlaneGeometry(0.6, 0.8);
    material = new THREE.MeshStandardMaterial({ color: '#FFF', roughness: 0.2, side: THREE.DoubleSide });
  }

  return <instancedMesh ref={meshRef} args={[geometry, material, count]} />;
};

// 导出总组件
export const Decorations = ({ chaosSignal }: { chaosSignal: number }) => {
  return (
    <group>
      {/* 300个彩球，比较重，飞得慢 */}
      <InstancedGroup type="sphere" count={300} chaosSignal={chaosSignal} weight={1.5} />
      
      {/* 100个礼物盒，很重，飞得最慢 */}
      <InstancedGroup type="box" count={100} chaosSignal={chaosSignal} weight={0.8} scale={1.2} />
      
      {/* 60张拍立得，很轻，飞得快且远 */}
      <InstancedGroup type="polaroid" count={60} chaosSignal={chaosSignal} weight={3.0} scale={1.5} />
    </group>
  );
};
