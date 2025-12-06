import * as THREE from 'three';

// 🌲 树的形态参数
const TREE_HEIGHT = 16;
const MAX_RADIUS = 7;

/**
 * 1. 目标形态：生成圆锥螺旋（完美的圣诞树）
 */
export const getTreePosition = (i: number, count: number, radiusScale = 1.0) => {
  const p = i / count; // 进度 0 -> 1
  
  // y: 高度从下往上
  const y = THREE.MathUtils.mapLinear(p, 0, 1, -TREE_HEIGHT / 2, TREE_HEIGHT / 2);
  
  // r: 半径越往上越小（形成圆锥）
  const r = (1 - Math.pow(p, 1.5)) * MAX_RADIUS * radiusScale; 
  
  // 黄金角度螺旋（让树叶分布自然）
  const phi = (i * Math.PI * 2) * (Math.sqrt(5) - 1); 
  
  const x = r * Math.cos(phi);
  const z = r * Math.sin(phi);
  
  return new THREE.Vector3(x, y, z);
};

/**
 * 2. 混沌形态：生成球体随机分布（爆炸状态）
 */
export const getChaosPosition = (spread = 30) => {
  const v = new THREE.Vector3();
  // 在球体内随机取点
  return v.randomDirection().multiplyScalar(Math.random() * spread);
};
