import * as THREE from 'three';

function createCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  anisotropy: number,
  wrap: THREE.Wrapping = THREE.RepeatWrapping
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = wrap;
  tex.wrapT = wrap;
  tex.anisotropy = Math.min(8, Math.max(1, anisotropy));
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export interface DinerTextureSet {
  bunMap: THREE.CanvasTexture;
  bunBump: THREE.CanvasTexture;
  pattyMap: THREE.CanvasTexture;
  pattyBump: THREE.CanvasTexture;
  tomatoMap: THREE.CanvasTexture;
  pickleMap: THREE.CanvasTexture;
  onionMap: THREE.CanvasTexture;
  friesCartonMap: THREE.CanvasTexture;
  sodaCupMap: THREE.CanvasTexture;
  fryMap: THREE.CanvasTexture;
  shadowMap: THREE.CanvasTexture;
  dispose: () => void;
}

export function createDinerTextures(maxAnisotropy: number): DinerTextureSet {
  const rand = seededRandom(1982);

  // 1. Toasted Brioche Bun Albedo + Bump
  const [bunC, bCtx] = createCanvas(512, 256);
  const bunGrad = bCtx.createLinearGradient(0, 0, 0, 256);
  bunGrad.addColorStop(0.0, '#D48A3B');
  bunGrad.addColorStop(0.45, '#B96A22');
  bunGrad.addColorStop(0.82, '#8F4815');
  bunGrad.addColorStop(1.0, '#E3B978');
  bCtx.fillStyle = bunGrad;
  bCtx.fillRect(0, 0, 512, 256);

  const [bunBumpC, bbCtx] = createCanvas(512, 256);
  bbCtx.fillStyle = '#808080';
  bbCtx.fillRect(0, 0, 512, 256);

  for (let i = 0; i < 3600; i++) {
    const x = rand() * 512;
    const y = rand() * 256;
    const r = 0.8 + rand() * 2.4;
    const dark = rand() > 0.42;
    bCtx.fillStyle = dark ? 'rgba(90, 42, 10, 0.14)' : 'rgba(248, 200, 120, 0.12)';
    bCtx.beginPath();
    bCtx.arc(x, y, r, 0, Math.PI * 2);
    bCtx.fill();

    bbCtx.fillStyle = dark ? 'rgba(60,60,60,0.22)' : 'rgba(200,200,200,0.22)';
    bbCtx.beginPath();
    bbCtx.arc(x, y, r, 0, Math.PI * 2);
    bbCtx.fill();
  }

  // 2. Charred Beef Patty Albedo + Bump
  const [pattyC, pCtx] = createCanvas(512, 256);
  pCtx.fillStyle = '#3B1E13';
  pCtx.fillRect(0, 0, 512, 256);

  const [pattyBumpC, pbCtx] = createCanvas(512, 256);
  pbCtx.fillStyle = '#7A7A7A';
  pbCtx.fillRect(0, 0, 512, 256);

  for (let i = 0; i < 5500; i++) {
    const x = rand() * 512;
    const y = rand() * 256;
    const r = 1.2 + rand() * 3.8;
    const pick = rand();
    if (pick < 0.35) {
      pCtx.fillStyle = 'rgba(28, 12, 7, 0.48)';
      pbCtx.fillStyle = 'rgba(30, 30, 30, 0.55)';
    } else if (pick < 0.72) {
      pCtx.fillStyle = 'rgba(84, 43, 24, 0.42)';
      pbCtx.fillStyle = 'rgba(165, 165, 165, 0.45)';
    } else {
      pCtx.fillStyle = 'rgba(130, 74, 38, 0.28)';
      pbCtx.fillStyle = 'rgba(235, 235, 235, 0.4)';
    }
    pCtx.beginPath();
    pCtx.arc(x, y, r, 0, Math.PI * 2);
    pCtx.fill();
    pbCtx.beginPath();
    pbCtx.arc(x, y, r, 0, Math.PI * 2);
    pbCtx.fill();
  }

  // 3. Tomato Slice
  const [tomC, tCtx] = createCanvas(256, 256);
  const tGrad = tCtx.createRadialGradient(128, 128, 12, 128, 128, 126);
  tGrad.addColorStop(0.0, '#E36C52');
  tGrad.addColorStop(0.32, '#C82B1E');
  tGrad.addColorStop(0.86, '#B51F16');
  tGrad.addColorStop(1.0, '#7B110B');
  tCtx.fillStyle = tGrad;
  tCtx.fillRect(0, 0, 256, 256);

  // Seed pockets
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const cx = 128 + Math.cos(a) * 58;
    const cy = 128 + Math.sin(a) * 58;
    tCtx.save();
    tCtx.translate(cx, cy);
    tCtx.rotate(a);
    tCtx.fillStyle = 'rgba(120, 22, 14, 0.52)';
    tCtx.beginPath();
    tCtx.ellipse(0, 0, 22, 14, 0, 0, Math.PI * 2);
    tCtx.fill();

    tCtx.fillStyle = '#F2C166';
    for (let s = -1; s <= 1; s++) {
      tCtx.beginPath();
      tCtx.ellipse(s * 8, (s % 2) * 3, 4.5, 2.5, 0.2, 0, Math.PI * 2);
      tCtx.fill();
    }
    tCtx.restore();
  }

  // 4. Dill Pickle Slice
  const [pickC, pkCtx] = createCanvas(256, 256);
  const pkGrad = pkCtx.createRadialGradient(128, 128, 10, 128, 128, 126);
  pkGrad.addColorStop(0.0, '#B8CE79');
  pkGrad.addColorStop(0.68, '#7A993F');
  pkGrad.addColorStop(0.88, '#4E6E24');
  pkGrad.addColorStop(1.0, '#365018');
  pkCtx.fillStyle = pkGrad;
  pkCtx.fillRect(0, 0, 256, 256);
  pkCtx.strokeStyle = 'rgba(218, 232, 165, 0.45)';
  pkCtx.lineWidth = 4;
  pkCtx.beginPath();
  pkCtx.arc(128, 128, 66, 0, Math.PI * 2);
  pkCtx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    pkCtx.fillStyle = '#DDE7B4';
    pkCtx.beginPath();
    pkCtx.ellipse(128 + Math.cos(a) * 44, 128 + Math.sin(a) * 44, 5, 3, a, 0, Math.PI * 2);
    pkCtx.fill();
  }

  // 5. Red Onion
  const [onionC, oCtx] = createCanvas(256, 256);
  oCtx.fillStyle = '#E8D6E4';
  oCtx.fillRect(0, 0, 256, 256);
  for (let r = 120; r > 18; r -= 22) {
    oCtx.strokeStyle = r % 44 === 0 ? '#7E2457' : '#A94D7C';
    oCtx.lineWidth = 7;
    oCtx.beginPath();
    oCtx.arc(128, 128, r, 0, Math.PI * 2);
    oCtx.stroke();
  }

  // 6. Retro Fries Carton (Vertical cherry & cream stripes + bold badge)
  const [cartonC, cCtx] = createCanvas(512, 512);
  cCtx.fillStyle = '#C8232C';
  cCtx.fillRect(0, 0, 512, 512);
  cCtx.fillStyle = '#F6EFE2';
  for (let x = 0; x < 512; x += 64) {
    cCtx.fillRect(x, 0, 20, 512);
  }
  // Golden band & crest
  cCtx.fillStyle = '#22140F';
  cCtx.fillRect(0, 175, 512, 162);
  cCtx.fillStyle = '#D99126';
  cCtx.fillRect(0, 175, 512, 10);
  cCtx.fillRect(0, 327, 512, 10);
  cCtx.fillStyle = '#F6EFE2';
  cCtx.font = 'bold 64px "Antonio", sans-serif';
  cCtx.textAlign = 'center';
  cCtx.textBaseline = 'middle';
  cCtx.fillText('RETRO BITE', 128, 240);
  cCtx.fillText('RETRO BITE', 384, 240);
  cCtx.fillStyle = '#E45E1B';
  cCtx.font = 'bold 26px "Space Mono", monospace';
  cCtx.fillText('FRIES · EST. 82', 128, 294);
  cCtx.fillText('FRIES · EST. 82', 384, 294);

  // 7. Retro Soda Cup
  const [sodaC, sCtx] = createCanvas(512, 512);
  sCtx.fillStyle = '#FCF9F2';
  sCtx.fillRect(0, 0, 512, 512);
  // Retro diagonal cherry/orange stripes
  sCtx.fillStyle = '#C8232C';
  sCtx.fillRect(0, 0, 512, 56);
  sCtx.fillStyle = '#E45E1B';
  sCtx.fillRect(0, 66, 512, 22);
  sCtx.fillStyle = '#D99126';
  sCtx.fillRect(0, 98, 512, 10);

  sCtx.fillStyle = '#C8232C';
  sCtx.fillRect(0, 396, 512, 116);
  sCtx.fillStyle = '#E45E1B';
  sCtx.fillRect(0, 366, 512, 20);

  for (let i = 0; i < 2; i++) {
    const cx = i === 0 ? 128 : 384;
    sCtx.fillStyle = '#22140F';
    sCtx.beginPath();
    sCtx.roundRect(cx - 102, 175, 204, 128, 12);
    sCtx.fill();
    sCtx.strokeStyle = '#D99126';
    sCtx.lineWidth = 5;
    sCtx.stroke();

    sCtx.fillStyle = '#F6EFE2';
    sCtx.font = 'bold 52px "Antonio", sans-serif';
    sCtx.textAlign = 'center';
    sCtx.textBaseline = 'middle';
    sCtx.fillText('RETRO', cx, 222);
    sCtx.fillStyle = '#E45E1B';
    sCtx.font = 'bold 34px "Antonio", sans-serif';
    sCtx.fillText('SODA FOUNTAIN', cx, 272);
  }

  // 8. Golden French Fry Texture
  const [fryC, fCtx] = createCanvas(128, 256);
  const fGrad = fCtx.createLinearGradient(0, 0, 0, 256);
  fGrad.addColorStop(0.0, '#C97B1E');
  fGrad.addColorStop(0.18, '#F2B83B');
  fGrad.addColorStop(0.8, '#E49F28');
  fGrad.addColorStop(1.0, '#B86A14');
  fCtx.fillStyle = fGrad;
  fCtx.fillRect(0, 0, 128, 256);
  for (let i = 0; i < 450; i++) {
    fCtx.fillStyle = rand() > 0.3 ? 'rgba(255, 240, 185, 0.25)' : 'rgba(130, 68, 12, 0.2)';
    fCtx.fillRect(rand() * 128, rand() * 256, 2, 2);
  }

  // 9. Soft Contact Shadow Radial Map
  const [shadC, shCtx] = createCanvas(256, 256);
  const shGrad = shCtx.createRadialGradient(128, 128, 10, 128, 128, 124);
  shGrad.addColorStop(0.0, 'rgba(15, 7, 4, 0.58)');
  shGrad.addColorStop(0.5, 'rgba(15, 7, 4, 0.24)');
  shGrad.addColorStop(1.0, 'rgba(15, 7, 4, 0)');
  shCtx.fillStyle = shGrad;
  shCtx.fillRect(0, 0, 256, 256);

  const bunMap = finalizeTexture(bunC, true, maxAnisotropy, THREE.ClampToEdgeWrapping);
  const bunBump = finalizeTexture(bunBumpC, false, maxAnisotropy, THREE.ClampToEdgeWrapping);
  const pattyMap = finalizeTexture(pattyC, true, maxAnisotropy);
  const pattyBump = finalizeTexture(pattyBumpC, false, maxAnisotropy);
  const tomatoMap = finalizeTexture(tomC, true, maxAnisotropy, THREE.ClampToEdgeWrapping);
  const pickleMap = finalizeTexture(pickC, true, maxAnisotropy, THREE.ClampToEdgeWrapping);
  const onionMap = finalizeTexture(onionC, true, maxAnisotropy, THREE.ClampToEdgeWrapping);
  const friesCartonMap = finalizeTexture(cartonC, true, maxAnisotropy);
  const sodaCupMap = finalizeTexture(sodaC, true, maxAnisotropy);
  const fryMap = finalizeTexture(fryC, true, maxAnisotropy, THREE.ClampToEdgeWrapping);
  const shadowMap = finalizeTexture(shadC, true, maxAnisotropy, THREE.ClampToEdgeWrapping);

  return {
    bunMap,
    bunBump,
    pattyMap,
    pattyBump,
    tomatoMap,
    pickleMap,
    onionMap,
    friesCartonMap,
    sodaCupMap,
    fryMap,
    shadowMap,
    dispose: () => {
      bunMap.dispose();
      bunBump.dispose();
      pattyMap.dispose();
      pattyBump.dispose();
      tomatoMap.dispose();
      pickleMap.dispose();
      onionMap.dispose();
      friesCartonMap.dispose();
      sodaCupMap.dispose();
      fryMap.dispose();
      shadowMap.dispose();
    },
  };
}
