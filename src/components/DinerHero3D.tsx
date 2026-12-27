import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createDinerTextures } from '../utils/dinerTextures';
import { MENU_IMAGES } from '../data/dinerData';

export type HeroViewMode = 'classic' | 'exploded' | 'closeup';

interface DinerHero3DProps {
  /** Normalized scroll progress [0..1] across the hero section for exploded-layer motion */
  scrollProgressRef: { current: number };
  /** Camera / composition preset */
  viewMode?: HeroViewMode;
}

// Pre-allocated helpers to prevent per-frame garbage collection
const _euler = new THREE.Euler();
const _quat = new THREE.Quaternion();
const _vec3 = new THREE.Vector3();
const _mat4 = new THREE.Matrix4();
const _scale = new THREE.Vector3();
const _color = new THREE.Color();

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function DinerHero3D({ scrollProgressRef, viewMode = 'classic' }: DinerHero3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const viewModeRef = useRef<HeroViewMode>(viewMode);
  viewModeRef.current = viewMode;

  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      const isSoftwareGl = detectSoftwareWebGL();
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.12;
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
      renderer.shadowMap.enabled = !isSoftwareGl;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.setClearColor(0x000000, 0);

      const width = container.clientWidth || window.innerWidth;
      const height = container.clientHeight || window.innerHeight;
      renderer.setSize(width, height);
      container.innerHTML = '';
      container.appendChild(renderer.domElement);
      renderer.domElement.style.display = 'block';
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      renderer.domElement.setAttribute('aria-label', 'Interactive 3D Retro Bite cheeseburger, fries, and soda');

      // Scene & Camera
      const scene = new THREE.Scene();
      scene.fog = new THREE.FogExp2(0x22140f, 0.042);

      const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 60);
      const isWide = width >= 960;
      camera.position.set(isWide ? 0.3 : 0, 1.3, isWide ? 8.2 : 9.8);
      camera.lookAt(0, 0.25, 0);

      // Mandatory procedural studio environment reflections
      const pmrem = new THREE.PMREMGenerator(renderer);
      const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environment = envTex;
      pmrem.dispose();

      // Procedural PBR texture set
      const textures = createDinerTextures(renderer.capabilities.getMaxAnisotropy());

      // Track disposables
      const disposables: Array<{ dispose: () => void }> = [];
      const track = <T extends { dispose: () => void }>(item: T): T => {
        disposables.push(item);
        return item;
      };

      // --- Balanced Warm/Cool Three-Point Studio Lighting Rig ---
      const hemi = new THREE.HemisphereLight(0xfff1dc, 0x3a1c12, 0.9);
      scene.add(hemi);

      const keyLight = new THREE.DirectionalLight(0xffe1b8, 2.35);
      keyLight.position.set(5.5, 7.5, 5.5);
      keyLight.castShadow = !isSoftwareGl;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 22;
      keyLight.shadow.camera.left = -5.5;
      keyLight.shadow.camera.right = 5.5;
      keyLight.shadow.camera.top = 5.5;
      keyLight.shadow.camera.bottom = -5.5;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight(0xe45e1b, 1.35);
      rimLight.position.set(-5.0, 3.2, -4.5);
      scene.add(rimLight);

      const cherryFill = new THREE.PointLight(0xc8232c, 4.5, 16, 1.6);
      cherryFill.position.set(3.2, 1.6, -2.5);
      scene.add(cherryFill);

      // --- Retro Neon Stage Backdrop (subtle glowing geometric neon rings behind the burger) ---
      const stageGroup = new THREE.Group();
      scene.add(stageGroup);

      const neonRedMat = track(
        new THREE.MeshStandardMaterial({
          color: 0xffd2cc,
          emissive: 0xc8232c,
          emissiveIntensity: 2.0,
          roughness: 0.2,
          metalness: 0.1,
        })
      );
      const neonOrangeMat = track(
        new THREE.MeshStandardMaterial({
          color: 0xffe8c2,
          emissive: 0xe45e1b,
          emissiveIntensity: 1.75,
          roughness: 0.2,
          metalness: 0.1,
        })
      );
      const neonOuterRing = new THREE.Mesh(track(new THREE.TorusGeometry(2.65, 0.048, 16, 96)), neonRedMat);
      neonOuterRing.position.set(0.0, 0.35, -2.6);
      stageGroup.add(neonOuterRing);

      const neonInnerRing = new THREE.Mesh(track(new THREE.TorusGeometry(2.28, 0.028, 12, 80)), neonOrangeMat);
      neonInnerRing.position.set(0.0, 0.35, -2.7);
      stageGroup.add(neonInnerRing);

      // Gold starburst tick marks rotating slowly around the neon halo
      const starburstGroup = new THREE.Group();
      starburstGroup.position.set(0.0, 0.35, -2.8);
      const tickGeo = track(new THREE.BoxGeometry(0.045, 0.34, 0.045));
      const tickMat = track(
        new THREE.MeshStandardMaterial({
          color: 0xffdf99,
          emissive: 0xd99126,
          emissiveIntensity: 1.5,
          roughness: 0.25,
        })
      );
      for (let i = 0; i < 16; i++) {
        const ang = (i / 16) * Math.PI * 2;
        const tick = new THREE.Mesh(tickGeo, tickMat);
        const rad = i % 2 === 0 ? 3.05 : 2.88;
        tick.position.set(Math.cos(ang) * rad, Math.sin(ang) * rad, 0);
        tick.rotation.z = ang - Math.PI / 2;
        tick.scale.y = i % 2 === 0 ? 1.15 : 0.65;
        starburstGroup.add(tick);
      }
      stageGroup.add(starburstGroup);

      // Horizontal retro neon bar accent behind
      const neonBarGeo = track(new THREE.CylinderGeometry(0.026, 0.026, 6.2, 12));
      neonBarGeo.rotateZ(Math.PI / 2);
      const topBar = new THREE.Mesh(neonBarGeo, neonOrangeMat);
      topBar.position.set(0, -1.65, -2.2);
      stageGroup.add(topBar);

      // Subtle rising grill steam wisps above burger (procedural canvas radial texture)
      const steamCanvas = document.createElement('canvas');
      steamCanvas.width = 128;
      steamCanvas.height = 128;
      const stCtx = steamCanvas.getContext('2d')!;
      const stGrad = stCtx.createRadialGradient(64, 64, 6, 64, 64, 60);
      stGrad.addColorStop(0.0, 'rgba(255, 244, 224, 0.35)');
      stGrad.addColorStop(0.45, 'rgba(255, 232, 200, 0.14)');
      stGrad.addColorStop(1.0, 'rgba(255, 232, 200, 0)');
      stCtx.fillStyle = stGrad;
      stCtx.fillRect(0, 0, 128, 128);
      const steamTex = track(new THREE.CanvasTexture(steamCanvas));
      steamTex.colorSpace = THREE.SRGBColorSpace;

      const steamWisps: Array<{ sprite: THREE.Sprite; offset: number; baseX: number; speed: number }> = [];
      for (let i = 0; i < 6; i++) {
        const sMat = track(
          new THREE.SpriteMaterial({
            map: steamTex,
            transparent: true,
            depthWrite: false,
            opacity: 0.25,
          })
        );
        const sprite = new THREE.Sprite(sMat);
        const baseX = (i - 2.5) * 0.42;
        sprite.position.set(baseX, 0.6 + i * 0.3, -0.35);
        sprite.scale.set(1.2, 1.2, 1);
        stageGroup.add(sprite);
        steamWisps.push({ sprite, offset: i * 1.15, baseX, speed: 0.42 + (i % 3) * 0.08 });
      }

      // Grounding Contact Shadow beneath hero composition
      const shadowGeo = track(new THREE.PlaneGeometry(5.6, 3.2));
      shadowGeo.rotateX(-Math.PI / 2);
      const shadowMat = track(
        new THREE.MeshBasicMaterial({
          map: textures.shadowMap,
          transparent: true,
          depthWrite: false,
          opacity: 0.65,
        })
      );
      const contactShadow = new THREE.Mesh(shadowGeo, shadowMat);
      contactShadow.position.set(0, -1.72, 0);
      scene.add(contactShadow);

      // --- 1. GIANT 3D COMPOSITE CHEESEBURGER (12+ parts) ---
      const heroPivot = new THREE.Group();
      scene.add(heroPivot);

      const burgerGroup = new THREE.Group();
      burgerGroup.position.set(0, 0.15, 0.1);
      heroPivot.add(burgerGroup);

      // Shared materials
      const bunMat = track(
        new THREE.MeshStandardMaterial({
          map: textures.bunMap,
          bumpMap: textures.bunBump,
          bumpScale: 0.025,
          roughness: 0.62,
          metalness: 0.02,
        })
      );
      const crumbMat = track(
        new THREE.MeshStandardMaterial({
          color: 0xeac98b,
          roughness: 0.88,
          metalness: 0.0,
        })
      );
      const pattyMat = track(
        new THREE.MeshStandardMaterial({
          map: textures.pattyMap,
          bumpMap: textures.pattyBump,
          bumpScale: 0.09,
          roughness: 0.56,
          metalness: 0.06,
        })
      );
      const cheeseMat = track(
        new THREE.MeshPhysicalMaterial({
          color: 0xf6a61a,
          roughness: 0.24,
          metalness: 0.02,
          clearcoat: 0.65,
          clearcoatRoughness: 0.18,
        })
      );
      const lettuceMat = track(
        new THREE.MeshStandardMaterial({
          color: 0x5ea32b,
          roughness: 0.48,
          metalness: 0.0,
          side: THREE.DoubleSide,
        })
      );
      const tomatoSideMat = track(
        new THREE.MeshStandardMaterial({
          color: 0xc2221a,
          roughness: 0.22,
          metalness: 0.02,
        })
      );
      const tomatoFaceMat = track(
        new THREE.MeshPhysicalMaterial({
          map: textures.tomatoMap,
          roughness: 0.18,
          metalness: 0.0,
          clearcoat: 0.72,
          clearcoatRoughness: 0.14,
        })
      );
      const pickleMat = track(
        new THREE.MeshStandardMaterial({
          map: textures.pickleMap,
          roughness: 0.34,
          metalness: 0.0,
        })
      );
      const onionMat = track(
        new THREE.MeshStandardMaterial({
          color: 0x8d2b61,
          roughness: 0.35,
          metalness: 0.0,
        })
      );
      const sauceMat = track(
        new THREE.MeshPhysicalMaterial({
          color: 0xe66424,
          roughness: 0.2,
          clearcoat: 0.85,
          clearcoatRoughness: 0.1,
        })
      );

      // Burger layers stored for smooth scroll-triggered / toggle exploded animation
      interface BurgerLayer {
        obj: THREE.Object3D;
        baseY: number;
        explodeOffset: number;
        spinFactor?: number;
      }
      const burgerLayers: BurgerLayer[] = [];

      // Bottom Bun (LatheGeometry with rounded underside)
      const bottomBunPts = [
        new THREE.Vector2(0.0, -0.22),
        new THREE.Vector2(1.05, -0.22),
        new THREE.Vector2(1.36, -0.14),
        new THREE.Vector2(1.42, 0.04),
        new THREE.Vector2(1.36, 0.16),
        new THREE.Vector2(0.0, 0.16),
      ];
      const bottomBun = new THREE.Mesh(track(new THREE.LatheGeometry(bottomBunPts, 48)), bunMat);
      bottomBun.castShadow = true;
      bottomBun.receiveShadow = true;
      burgerGroup.add(bottomBun);
      burgerLayers.push({ obj: bottomBun, baseY: -0.92, explodeOffset: -1.15 });

      // Creamy Orange Diner Sauce Ring
      const sauceRing = new THREE.Mesh(track(new THREE.TorusGeometry(0.95, 0.12, 16, 40)), sauceMat);
      sauceRing.rotation.x = Math.PI / 2;
      burgerGroup.add(sauceRing);
      burgerLayers.push({ obj: sauceRing, baseY: -0.72, explodeOffset: -0.82 });

      // Ruffled Crisp Lettuce (Displaced wavy ring disc)
      const lettuceGeo = track(new THREE.CylinderGeometry(1.58, 1.48, 0.055, 64, 4));
      const lPos = lettuceGeo.attributes.position;
      for (let i = 0; i < lPos.count; i++) {
        const vx = lPos.getX(i);
        const vy = lPos.getY(i);
        const vz = lPos.getZ(i);
        const dist = Math.hypot(vx, vz);
        const ang = Math.atan2(vz, vx);
        if (dist > 0.65) {
          const wave = Math.sin(ang * 9) * 0.11 + Math.cos(ang * 15) * 0.05;
          const radial = dist + Math.sin(ang * 7) * 0.08;
          lPos.setXYZ(i, Math.cos(ang) * radial, vy + wave * ((dist - 0.65) / 0.9), Math.sin(ang) * radial);
        }
      }
      lettuceGeo.computeVertexNormals();
      const lettuceMesh = new THREE.Mesh(lettuceGeo, lettuceMat);
      lettuceMesh.castShadow = true;
      lettuceMesh.receiveShadow = true;
      burgerGroup.add(lettuceMesh);
      burgerLayers.push({ obj: lettuceMesh, baseY: -0.58, explodeOffset: -0.56, spinFactor: 0.15 });

      // Lower Seared Beef Patty
      const pattyGeo = track(new THREE.CylinderGeometry(1.46, 1.44, 0.34, 48, 3));
      const pp = pattyGeo.attributes.position;
      for (let i = 0; i < pp.count; i++) {
        const x = pp.getX(i);
        const y = pp.getY(i);
        const z = pp.getZ(i);
        const ang = Math.atan2(z, x);
        const dist = Math.hypot(x, z);
        if (dist > 1.1) {
          const bump = 1 + Math.sin(ang * 11 + y * 9) * 0.035 + Math.cos(ang * 17) * 0.022;
          pp.setXYZ(i, x * bump, y + Math.sin(ang * 13) * 0.015, z * bump);
        }
      }
      pattyGeo.computeVertexNormals();
      const lowerPatty = new THREE.Mesh(pattyGeo, pattyMat);
      lowerPatty.castShadow = true;
      lowerPatty.receiveShadow = true;
      burgerGroup.add(lowerPatty);
      burgerLayers.push({ obj: lowerPatty, baseY: -0.34, explodeOffset: -0.25 });

      // Draped Melted Cheddar Slice 1
      const createMeltedCheese = (rotY: number) => {
        const shape = new THREE.Shape();
        const s = 1.24;
        shape.moveTo(-s, -s);
        shape.lineTo(s, -s);
        shape.lineTo(s, s);
        shape.lineTo(-s, s);
        shape.closePath();
        const geo = track(
          new THREE.ExtrudeGeometry(shape, {
            depth: 0.055,
            bevelEnabled: true,
            bevelThickness: 0.028,
            bevelSize: 0.04,
            bevelSegments: 3,
            curveSegments: 8,
          })
        );
        geo.rotateX(Math.PI / 2);
        const cp = geo.attributes.position;
        for (let i = 0; i < cp.count; i++) {
          const x = cp.getX(i);
          const y = cp.getY(i);
          const z = cp.getZ(i);
          const corner = Math.max(0, Math.hypot(x, z) - 1.12);
          const droop = corner * corner * 0.92;
          cp.setY(i, y - droop);
        }
        geo.computeVertexNormals();
        const mesh = new THREE.Mesh(geo, cheeseMat);
        mesh.rotation.y = rotY;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        return mesh;
      };

      const cheese1 = createMeltedCheese(0.32);
      burgerGroup.add(cheese1);
      burgerLayers.push({ obj: cheese1, baseY: -0.1, explodeOffset: 0.08, spinFactor: -0.1 });

      // Upper Smash Patty (gives premium double-stack silhouette!)
      const upperPatty = new THREE.Mesh(pattyGeo, pattyMat);
      upperPatty.scale.set(0.97, 0.9, 0.97);
      upperPatty.castShadow = true;
      upperPatty.receiveShadow = true;
      burgerGroup.add(upperPatty);
      burgerLayers.push({ obj: upperPatty, baseY: 0.08, explodeOffset: 0.42 });

      // Draped Melted Cheddar Slice 2 (rotated 45deg)
      const cheese2 = createMeltedCheese(1.08);
      burgerGroup.add(cheese2);
      burgerLayers.push({ obj: cheese2, baseY: 0.28, explodeOffset: 0.78, spinFactor: 0.1 });

      // Tomato Slices Pair
      const tomatoGroup = new THREE.Group();
      const tomGeo = track(new THREE.CylinderGeometry(0.76, 0.76, 0.11, 32));
      const tom1 = new THREE.Mesh(tomGeo, [tomatoSideMat, tomatoFaceMat, tomatoFaceMat]);
      tom1.position.set(-0.56, 0, 0.16);
      tom1.rotation.z = 0.04;
      tom1.castShadow = true;
      const tom2 = new THREE.Mesh(tomGeo, [tomatoSideMat, tomatoFaceMat, tomatoFaceMat]);
      tom2.position.set(0.58, 0.02, -0.15);
      tom2.rotation.z = -0.05;
      tom2.castShadow = true;
      tomatoGroup.add(tom1, tom2);
      burgerGroup.add(tomatoGroup);
      burgerLayers.push({ obj: tomatoGroup, baseY: 0.41, explodeOffset: 1.12 });

      // Dill Pickle Chips & Red Onion Rings Group
      const garnishGroup = new THREE.Group();
      const pickGeo = track(new THREE.CylinderGeometry(0.36, 0.36, 0.065, 24));
      const pickleCoords: Array<[number, number, number]> = [
        [-0.78, 0.02, -0.35],
        [0.12, 0.04, 0.78],
        [0.72, 0.03, 0.35],
        [-0.15, 0.03, -0.82],
      ];
      pickleCoords.forEach(([px, py, pz]) => {
        const pk = new THREE.Mesh(pickGeo, pickleMat);
        pk.position.set(px, py, pz);
        pk.rotation.z = (px * 0.08);
        pk.castShadow = true;
        garnishGroup.add(pk);
      });

      const onionRingGeo = track(new THREE.TorusGeometry(0.55, 0.065, 10, 32));
      onionRingGeo.rotateX(Math.PI / 2);
      const onion1 = new THREE.Mesh(onionRingGeo, onionMat);
      onion1.position.set(-0.28, 0.06, 0.18);
      const onion2 = new THREE.Mesh(onionRingGeo, onionMat);
      onion2.position.set(0.35, 0.07, -0.2);
      onion2.scale.set(0.88, 1, 0.88);
      garnishGroup.add(onion1, onion2);

      burgerGroup.add(garnishGroup);
      burgerLayers.push({ obj: garnishGroup, baseY: 0.56, explodeOffset: 1.48 });

      // Top Domed Sesame Bun (LatheGeometry + InstancedMesh sesame seeds!)
      const topBunGroup = new THREE.Group();
      const topBunPts: THREE.Vector2[] = [new THREE.Vector2(0, 0.0), new THREE.Vector2(1.42, 0.0)];
      for (let i = 0; i <= 14; i++) {
        const t = i / 14;
        const angle = (t * Math.PI) / 2;
        const r = Math.cos(angle) * 1.46;
        const y = Math.sin(angle) * 0.82;
        topBunPts.push(new THREE.Vector2(r, y + 0.06));
      }
      const topBunMesh = new THREE.Mesh(track(new THREE.LatheGeometry(topBunPts, 48)), bunMat);
      topBunMesh.castShadow = true;
      topBunMesh.receiveShadow = true;
      topBunGroup.add(topBunMesh);

      // Subtle lighter inner crumb cap so exploded view reveals toasted underside
      const innerCap = new THREE.Mesh(track(new THREE.CircleGeometry(1.4, 36)), crumbMat);
      innerCap.rotation.x = Math.PI / 2;
      innerCap.position.y = 0.002;
      topBunGroup.add(innerCap);

      // Instanced sesame seeds accurately hugging the dome surface
      const seedCount = 72;
      const seedGeo = track(new THREE.SphereGeometry(0.042, 8, 8));
      seedGeo.scale(0.62, 0.34, 1.35);
      const seedMat = track(
        new THREE.MeshStandardMaterial({
          color: 0xf6e6be,
          roughness: 0.52,
          metalness: 0.0,
        })
      );
      const seeds = new THREE.InstancedMesh(seedGeo, seedMat, seedCount);
      for (let i = 0; i < seedCount; i++) {
        // Golden spiral distribution across upper dome
        const t = (i + 0.5) / seedCount;
        const phi = Math.acos(1 - t * 0.68); // polar angle from apex
        const theta = i * 2.39996;
        const r = Math.sin(phi) * 1.47;
        const y = Math.cos(phi) * 0.83 + 0.06;
        const x = Math.cos(theta) * r;
        const z = Math.sin(theta) * r;

        _vec3.set(x, y, z);
        const normal = _vec3.clone().sub(new THREE.Vector3(0, 0.06, 0)).normalize();
        _quat.setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal);
        _euler.set(0, theta * 0.7, 0);
        const twist = new THREE.Quaternion().setFromEuler(_euler);
        _quat.multiply(twist);
        const sc = 0.88 + (i % 5) * 0.07;
        _scale.set(sc, sc, sc);
        _mat4.compose(_vec3, _quat, _scale);
        seeds.setMatrixAt(i, _mat4);
        _color.setHex(i % 3 === 0 ? 0xf8edd0 : 0xedd39c);
        seeds.setColorAt(i, _color);
      }
      seeds.instanceMatrix.needsUpdate = true;
      if (seeds.instanceColor) seeds.instanceColor.needsUpdate = true;
      seeds.computeBoundingSphere();
      topBunGroup.add(seeds);

      burgerGroup.add(topBunGroup);
      burgerLayers.push({ obj: topBunGroup, baseY: 0.63, explodeOffset: 1.88 });

      // Apply initial base positions
      burgerLayers.forEach((layer) => {
        layer.obj.position.y = layer.baseY;
      });

      // --- 2. 3D RETRO FRIES BOX (floating left flank) ---
      const friesGroup = new THREE.Group();
      friesGroup.position.set(-2.55, 0.28, -0.35);
      friesGroup.rotation.set(0.18, 0.45, 0.24);
      heroPivot.add(friesGroup);

      const cartonMat = track(
        new THREE.MeshStandardMaterial({
          map: textures.friesCartonMap,
          roughness: 0.52,
          metalness: 0.02,
          side: THREE.DoubleSide,
        })
      );
      const cartonBody = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.56, 0.4, 1.08, 24, 1, false)),
        cartonMat
      );
      cartonBody.scale.set(1.05, 1, 0.65);
      cartonBody.castShadow = true;
      friesGroup.add(cartonBody);

      const cartonInnerMat = track(new THREE.MeshStandardMaterial({ color: 0x3b1214, roughness: 0.8 }));
      const cartonInner = new THREE.Mesh(track(new THREE.CircleGeometry(0.54, 24)), cartonInnerMat);
      cartonInner.scale.set(1.05, 0.65, 1);
      cartonInner.rotation.x = -Math.PI / 2;
      cartonInner.position.y = 0.53;
      friesGroup.add(cartonInner);

      const fryMat = track(
        new THREE.MeshStandardMaterial({
          map: textures.fryMap,
          roughness: 0.44,
          metalness: 0.0,
        })
      );
      const fryGeo = track(new THREE.BoxGeometry(0.1, 0.92, 0.1));
      const friesArray: Array<{ mesh: THREE.Mesh; baseRotZ: number; phase: number }> = [];
      for (let i = 0; i < 15; i++) {
        const f = new THREE.Mesh(fryGeo, fryMat);
        const col = (i % 5) - 2;
        const row = Math.floor(i / 5) - 1;
        f.position.set(col * 0.165 + row * 0.03, 0.72 + (1 - Math.abs(col) * 0.2) * 0.22 + row * 0.05, row * 0.13);
        const rotZ = -col * 0.16 + Math.sin(i * 2.1) * 0.08;
        f.rotation.set(row * 0.14 + (i % 2 === 0 ? 0.05 : -0.05), i * 0.4, rotZ);
        f.scale.y = 0.82 + ((i * 7) % 10) * 0.045;
        f.castShadow = true;
        friesGroup.add(f);
        friesArray.push({ mesh: f, baseRotZ: rotZ, phase: i * 0.6 });
      }

      // --- 3. 3D RETRO SODA CUP (floating right flank) ---
      const sodaGroup = new THREE.Group();
      sodaGroup.position.set(2.58, 0.18, -0.2);
      sodaGroup.rotation.set(-0.1, -0.45, -0.22);
      heroPivot.add(sodaGroup);

      const cupMat = track(
        new THREE.MeshStandardMaterial({
          map: textures.sodaCupMap,
          roughness: 0.36,
          metalness: 0.04,
        })
      );
      const cupMesh = new THREE.Mesh(track(new THREE.CylinderGeometry(0.56, 0.38, 1.56, 36)), cupMat);
      cupMesh.castShadow = true;
      sodaGroup.add(cupMesh);

      const rimMat = track(new THREE.MeshStandardMaterial({ color: 0xfcf9f2, roughness: 0.28 }));
      const cupRim = new THREE.Mesh(track(new THREE.TorusGeometry(0.57, 0.045, 12, 36)), rimMat);
      cupRim.rotation.x = Math.PI / 2;
      cupRim.position.y = 0.78;
      sodaGroup.add(cupRim);

      // Glossy Dome Lid
      const lidMat = track(
        new THREE.MeshPhysicalMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: isSoftwareGl ? 0.42 : 0.38,
          roughness: 0.08,
          metalness: 0.05,
          clearcoat: 1.0,
          depthWrite: false,
        })
      );
      const domeLid = new THREE.Mesh(
        track(new THREE.SphereGeometry(0.555, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2)),
        lidMat
      );
      domeLid.position.y = 0.78;
      domeLid.renderOrder = 3;
      sodaGroup.add(domeLid);

      // Bent Red/White Striped Straw using TubeGeometry
      const strawCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.6, 0),
        new THREE.Vector3(0, 1.55, 0),
        new THREE.Vector3(0.08, 1.78, 0.04),
        new THREE.Vector3(0.45, 1.98, 0.12),
      ]);
      const strawGeo = track(new THREE.TubeGeometry(strawCurve, 28, 0.045, 12, false));
      const strawMat = track(new THREE.MeshStandardMaterial({ color: 0xc8232c, roughness: 0.32 }));
      const straw = new THREE.Mesh(strawGeo, strawMat);
      sodaGroup.add(straw);

      // Subtle white straw band rings
      const bandGeo = track(new THREE.TorusGeometry(0.049, 0.012, 8, 16));
      bandGeo.rotateX(Math.PI / 2);
      for (let b = 0; b < 3; b++) {
        const band = new THREE.Mesh(bandGeo, rimMat);
        band.position.set(0, 1.15 + b * 0.16, 0);
        sodaGroup.add(band);
      }

      // --- 4. ORBITING FLOATING INGREDIENTS (loose fries, pickles, tomato wedges, sparks) ---
      interface FloatOrbit {
        mesh: THREE.Object3D;
        radius: number;
        height: number;
        angle: number;
        speed: number;
        bobPhase: number;
        rotSpeedX: number;
        rotSpeedZ: number;
      }
      const orbits: FloatOrbit[] = [];
      const orbGroup = new THREE.Group();
      heroPivot.add(orbGroup);

      const looseFryPositions: Array<[number, number, number, number]> = [
        [2.05, 1.52, 0.55, 0.18],
        [1.92, -1.35, 0.9, -0.22],
        [3.15, 0.55, 0.4, 0.16],
        [2.4, -0.78, -0.5, -0.19],
      ];
      looseFryPositions.forEach(([rad, h, ang, spd], idx) => {
        const mesh = new THREE.Mesh(fryGeo, fryMat);
        mesh.scale.set(0.95, 0.72, 0.95);
        orbGroup.add(mesh);
        orbits.push({
          mesh,
          radius: rad,
          height: h,
          angle: ang,
          speed: spd,
          bobPhase: idx * 1.3,
          rotSpeedX: 0.7 + idx * 0.2,
          rotSpeedZ: 0.9 - idx * 0.15,
        });
      });

      const floaterPickle = new THREE.Mesh(pickGeo, pickleMat);
      floaterPickle.scale.setScalar(0.9);
      orbGroup.add(floaterPickle);
      orbits.push({
        mesh: floaterPickle,
        radius: 2.1,
        height: 1.32,
        angle: 2.5,
        speed: 0.2,
        bobPhase: 0.5,
        rotSpeedX: 0.45,
        rotSpeedZ: 0.65,
      });

      const floaterTomato = new THREE.Mesh(track(new THREE.CylinderGeometry(0.45, 0.45, 0.08, 24)), [
        tomatoSideMat,
        tomatoFaceMat,
        tomatoFaceMat,
      ]);
      orbGroup.add(floaterTomato);
      orbits.push({
        mesh: floaterTomato,
        radius: 2.35,
        height: -1.18,
        angle: 4.1,
        speed: -0.15,
        bobPhase: 2.2,
        rotSpeedX: 0.35,
        rotSpeedZ: 0.5,
      });

      // Warm floating diner crumb / sesame sparkles (InstancedMesh)
      const crumbCount = 36;
      const crumbGeo = track(new THREE.SphereGeometry(0.032, 6, 6));
      const crumbSparkMat = track(
        new THREE.MeshBasicMaterial({
          color: 0xffd27d,
          transparent: true,
          opacity: 0.75,
        })
      );
      const crumbInst = new THREE.InstancedMesh(crumbGeo, crumbSparkMat, crumbCount);
      for (let i = 0; i < crumbCount; i++) {
        const ang = (i / crumbCount) * Math.PI * 2;
        const rad = 1.9 + ((i * 37) % 10) * 0.24;
        const y = -1.6 + ((i * 53) % 10) * 0.36;
        _vec3.set(Math.cos(ang) * rad, y, Math.sin(ang) * rad * 0.65);
        _quat.identity();
        const sc = 0.6 + (i % 4) * 0.35;
        _scale.setScalar(sc);
        _mat4.compose(_vec3, _quat, _scale);
        crumbInst.setMatrixAt(i, _mat4);
      }
      crumbInst.instanceMatrix.needsUpdate = true;
      crumbInst.computeBoundingSphere();
      orbGroup.add(crumbInst);

      // --- Responsive hero placement (shifts burger nicely to the right on wide desktop) ---
      const applyResponsiveLayout = (w: number, h: number) => {
        const desktop = w >= 1024;
        heroPivot.position.set(desktop ? 1.55 : 0, desktop ? 0.12 : -0.35, 0);
        heroPivot.scale.setScalar(desktop ? 0.96 : Math.min(0.84, Math.max(0.62, w / 680)));
        stageGroup.position.set(desktop ? 1.55 : 0, desktop ? 0.1 : -0.35, 0);
        stageGroup.scale.setScalar(desktop ? 1.0 : 0.72);
        camera.aspect = w / h;
        camera.fov = desktop ? 38 : 44;
        camera.position.z = desktop ? 8.3 : 9.4;
        camera.updateProjectionMatrix();
      };
      applyResponsiveLayout(width, height);

      // Pre-warm shaders once on real GPUs
      if (!isSoftwareGl) {
        renderer.compile(scene, camera);
      }

      // Pointer Parallax & Gentle Drag-to-Spin Interaction
      let targetMouseX = 0;
      let targetMouseY = 0;
      let curMouseX = 0;
      let curMouseY = 0;
      let dragSpinOffset = 0;
      let isDragging = false;
      let lastPointerX = 0;
      let currentExplode = 0;

      const onPointerMove = (e: PointerEvent) => {
        const rect = container.getBoundingClientRect();
        targetMouseX = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
        targetMouseY = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;
        if (isDragging) {
          const dx = e.clientX - lastPointerX;
          dragSpinOffset += dx * 0.008;
          lastPointerX = e.clientX;
        }
      };

      const onPointerDown = (e: PointerEvent) => {
        isDragging = true;
        lastPointerX = e.clientX;
      };

      const onPointerUp = () => {
        isDragging = false;
      };

      window.addEventListener('pointermove', onPointerMove, { passive: true });
      container.addEventListener('pointerdown', onPointerDown, { passive: true });
      window.addEventListener('pointerup', onPointerUp, { passive: true });

      const onResize = () => {
        const w = container.clientWidth || window.innerWidth;
        const h = container.clientHeight || window.innerHeight;
        renderer.setSize(w, h);
        applyResponsiveLayout(w, h);
      };
      window.addEventListener('resize', onResize);

      // Context loss resilience
      const onContextLost = (e: Event) => {
        e.preventDefault();
        cancelAnimationFrame(frameId);
        window.clearTimeout(frameId);
      };
      const onContextRestored = () => {
        tick();
      };
      renderer.domElement.addEventListener('webglcontextlost', onContextLost, false);
      renderer.domElement.addEventListener('webglcontextrestored', onContextRestored, false);

      // Animation Loop with Software-WebGL Pacing (afterDraw)
      const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      let disposed = false;
      let frameId = 0;
      let lastTime = performance.now();
      let elapsed = 0;

      function afterDraw(cb: () => void) {
        if (disposed) return;
        const gl = renderer.getContext() as WebGL2RenderingContext;
        if (!gl || typeof gl.fenceSync !== 'function') {
          frameId = window.setTimeout(cb, 80);
          return;
        }
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      }

      function tick() {
        if (disposed) return;
        const now = performance.now();
        const dt = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;
        if (!reducedMotion) {
          elapsed += dt;
        }

        // Exponential damping for mouse parallax
        const damp = 1 - Math.exp(-5.0 * dt);
        curMouseX = THREE.MathUtils.lerp(curMouseX, targetMouseX, damp);
        curMouseY = THREE.MathUtils.lerp(curMouseY, targetMouseY, damp);

        // Smooth scroll-driven + viewMode-driven burger explode separation
        const mode = viewModeRef.current;
        const targetExplode =
          mode === 'exploded'
            ? 0.92
            : THREE.MathUtils.clamp(scrollProgressRef.current * 1.15, 0, 1);
        currentExplode = THREE.MathUtils.damp(currentExplode, targetExplode, 6.5, dt);

        // Smooth camera zoom preset damping
        const desktop = window.innerWidth >= 1024;
        const baseZ = desktop ? 8.3 : 9.4;
        const targetZ = mode === 'closeup' ? (desktop ? 5.9 : 6.9) : baseZ;
        const targetY = mode === 'closeup' ? 0.65 : 1.3;
        camera.position.z = THREE.MathUtils.damp(camera.position.z, targetZ, 4.5, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, targetY, 4.5, dt);
        camera.lookAt(desktop ? 0.45 : 0, 0.2, 0);

        // Rotate giant burger smoothly + mouse tilt + gentle float
        burgerGroup.rotation.y = elapsed * 0.42 + dragSpinOffset + curMouseX * 0.42;
        burgerGroup.rotation.x = 0.22 + Math.sin(elapsed * 0.7) * 0.04 + curMouseY * 0.18;
        burgerGroup.position.y = 0.15 + Math.sin(elapsed * 1.25) * 0.14;

        for (let i = 0; i < burgerLayers.length; i++) {
          const layer = burgerLayers[i];
          layer.obj.position.y = layer.baseY + layer.explodeOffset * currentExplode * 0.78;
          if (layer.spinFactor) {
            layer.obj.rotation.y += layer.spinFactor * dt * 0.25;
          }
        }

        // Spin retro starburst neon halo
        starburstGroup.rotation.z = elapsed * 0.08;

        // Animate warm rising grill steam wisps
        for (let i = 0; i < steamWisps.length; i++) {
          const w = steamWisps[i];
          const cycle = ((elapsed * w.speed + w.offset) % 3.2) / 3.2;
          w.sprite.position.y = 0.65 + cycle * 2.5;
          w.sprite.position.x = w.baseX + Math.sin(elapsed * 1.4 + w.offset) * 0.22;
          const sc = 0.75 + cycle * 1.25;
          w.sprite.scale.set(sc, sc, 1);
          (w.sprite.material as THREE.SpriteMaterial).opacity = Math.sin(cycle * Math.PI) * 0.3;
        }

        // Animate Fries Carton bob + fry dance
        friesGroup.position.y = 0.28 + Math.sin(elapsed * 1.45 + 1.1) * 0.22;
        friesGroup.position.x = -2.55 - currentExplode * 0.35;
        friesGroup.rotation.z = 0.24 + Math.sin(elapsed * 0.9) * 0.06;
        friesGroup.rotation.y = 0.45 + curMouseX * 0.22 + Math.cos(elapsed * 0.55) * 0.14;
        for (let i = 0; i < friesArray.length; i++) {
          const fr = friesArray[i];
          fr.mesh.rotation.z = fr.baseRotZ + Math.sin(elapsed * 1.9 + fr.phase) * 0.045;
        }

        // Animate Soda Cup bob
        sodaGroup.position.y = 0.18 + Math.cos(elapsed * 1.32 + 0.5) * 0.22;
        sodaGroup.position.x = 2.58 + currentExplode * 0.35;
        sodaGroup.rotation.z = -0.22 + Math.cos(elapsed * 0.85) * 0.06;
        sodaGroup.rotation.y = -0.45 + curMouseX * 0.25 + Math.sin(elapsed * 0.52) * 0.16;

        // Orbiting floating ingredients
        for (let i = 0; i < orbits.length; i++) {
          const orb = orbits[i];
          const a = orb.angle + elapsed * orb.speed;
          orb.mesh.position.set(
            Math.cos(a) * orb.radius,
            orb.height + Math.sin(elapsed * 1.5 + orb.bobPhase) * 0.18,
            Math.sin(a) * orb.radius * 0.55
          );
          orb.mesh.rotation.x += orb.rotSpeedX * dt;
          orb.mesh.rotation.z += orb.rotSpeedZ * dt;
        }

        crumbInst.rotation.y = -elapsed * 0.12;

        // Gentle neon stage breathing glow
        neonRedMat.emissiveIntensity = 1.85 + Math.sin(elapsed * 2.1) * 0.25;
        neonOrangeMat.emissiveIntensity = 1.65 + Math.cos(elapsed * 1.7) * 0.2;
        stageGroup.position.y = (window.innerWidth >= 1024 ? 0.1 : -0.35) - curMouseY * 0.12;
        stageGroup.rotation.y = curMouseX * 0.12;

        // Subtle contact shadow breathing
        const sScale = 1 - Math.sin(elapsed * 1.25) * 0.05;
        contactShadow.scale.set(sScale, sScale, sScale);
        contactShadow.position.x = heroPivot.position.x;

        renderer.render(scene, camera);

        if (isSoftwareGl) {
          afterDraw(tick);
        } else {
          frameId = requestAnimationFrame(tick);
        }
      }

      tick();

      return () => {
        disposed = true;
        cancelAnimationFrame(frameId);
        window.clearTimeout(frameId);
        window.removeEventListener('pointermove', onPointerMove);
        container.removeEventListener('pointerdown', onPointerDown);
        window.removeEventListener('pointerup', onPointerUp);
        window.removeEventListener('resize', onResize);
        renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
        renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
        textures.dispose();
        envTex.dispose();
        disposables.forEach((d) => d.dispose());
        renderer.dispose();
      };
    } catch {
      setWebglFailed(true);
    }
  }, [scrollProgressRef]);

  if (webglFailed) {
    return (
      <div className="absolute inset-0 flex items-center justify-end pr-8 opacity-85 pointer-events-none">
        <img
          src={MENU_IMAGES.doubleSmashBurger}
          alt="Double Smash Burger"
          referrerPolicy="no-referrer"
          className="w-[460px] max-w-[85vw] rounded-2xl shadow-2xl object-cover"
        />
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className="absolute inset-0 z-10 cursor-grab active:cursor-grabbing"
      aria-label="Interactive 3D diner stage"
    />
  );
}
