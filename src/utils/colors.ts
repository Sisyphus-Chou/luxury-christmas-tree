import * as THREE from 'three';

export const PALETTE = {
  emerald: new THREE.Color('#004225').convertSRGBToLinear(),
  emeraldLight: new THREE.Color('#0B6E40').convertSRGBToLinear(),
  gold: new THREE.Color('#FFD700').convertSRGBToLinear(),
  cream: new THREE.Color('#F5E6D3').convertSRGBToLinear(),
  redMacaron: new THREE.Color('#E63946').convertSRGBToLinear(),
  pinkMacaron: new THREE.Color('#F4A261').convertSRGBToLinear(),
};

export const getRandomLuxuryColor = (type: 'gift' | 'ornament') => {
  const colors = type === 'gift' 
    ? [PALETTE.emerald, PALETTE.cream, PALETTE.redMacaron]
    : [PALETTE.gold, PALETTE.pinkMacaron, PALETTE.cream, PALETTE.emeraldLight];
  return colors[Math.floor(Math.random() * colors.length)];
};