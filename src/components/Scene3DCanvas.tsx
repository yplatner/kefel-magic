import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

export type Scene3DKind =
  | 'ops-add'
  | 'ops-sub'
  | 'ops-mul'
  | 'ops-div'
  | 'soccer-balls'
  | 'sky-clouds'
  | 'sky-butterflies'
  | 'sky-balloons'
  | 'forest-groups'
  | 'forest-clovers'
  | 'forest-nests'
  | 'circus-hoops'
  | 'circus-weights'
  | 'space-rockets'
  | 'space-stars'
  | 'space-fuel'
  | 'space-ufos'
  | 'solar-station'
  | 'ocean-pearls'
  | 'ocean-octopuses'
  | 'ocean-fish'
  | 'castle-gems'
  | 'castle-crowns'
  | 'castle-balloons'
  | 'mystery-pods'
  | 'frog-stones'
  | 'split-blocks'
  | 'lulu-hero';

export interface Scene3DProps {
  kind: Scene3DKind;
  op?: 'add' | 'sub' | 'mul' | 'div';
  a: number;
  b: number;
  celebrate?: boolean;
  frogHiddenIndex?: number;
  splitAnchorA?: number;
  height?: number;
}

function makeTextTexture(text: string, bg: string, fg: string, borderColor = '#FFFFFF'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 18;
  ctx.strokeRect(14, 14, 228, 228);

  ctx.fillStyle = fg;
  const fontSize = text.length >= 6 ? 56 : text.length >= 4 ? 72 : 98;
  ctx.font = `bold ${fontSize}px Rubik, Arial Rounded MT Bold, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 128, 134);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeFiveStarGeometry(outerR = 0.56, innerR = 0.26, depth = 0.2): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / 5 - Math.PI / 2;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.04, bevelSegments: 2 });
  geo.center();
  return geo;
}

function layoutPositions(count: number, maxPerRow = 5, spacingX = 1.62, spacingZ = 1.65): Array<[number, number, number]> {
  const safe = Math.max(1, Math.min(count, 12));
  if (safe <= maxPerRow) {
    const startX = -((safe - 1) * spacingX) / 2;
    return Array.from({ length: safe }, (_, i) => [startX + i * spacingX, 0, 0]);
  }
  const topCount = Math.ceil(safe / 2);
  const botCount = safe - topCount;
  const result: Array<[number, number, number]> = [];
  const topStart = -((topCount - 1) * spacingX) / 2;
  for (let i = 0; i < topCount; i++) {
    result.push([topStart + i * spacingX, 0.35, -spacingZ * 0.55]);
  }
  const botStart = -((botCount - 1) * spacingX) / 2;
  for (let i = 0; i < botCount; i++) {
    result.push([botStart + i * spacingX, -0.35, spacingZ * 0.55]);
  }
  return result;
}

export const Scene3DCanvas: React.FC<Scene3DProps> = ({
  kind,
  op = 'mul',
  a,
  b,
  celebrate = false,
  frogHiddenIndex,
  splitAnchorA,
  height = 225,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const celebrateRef = useRef(celebrate);
  celebrateRef.current = celebrate;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      return;
    }

    const width = container.clientWidth || 560;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = `${height}px`;
    renderer.domElement.style.touchAction = 'pan-y';

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    const totalContainers = op === 'div' ? b : a;
    const isCrowded =
      totalContainers > 5 &&
      kind !== 'frog-stones' &&
      kind !== 'split-blocks' &&
      kind !== 'ops-add' &&
      kind !== 'ops-sub';
    camera.position.set(0, isCrowded ? 3.2 : 2.4, isCrowded ? 9.6 : 8.2);
    camera.lookAt(0, 0.05, 0);

    scene.add(new THREE.HemisphereLight(0xffffff, 0xffe0b2, 1.18));
    const keyLight = new THREE.DirectionalLight(0xfff6e5, 1.35);
    keyLight.position.set(5, 8, 7);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0x74c6f2, 0.65);
    rimLight.position.set(-6, 3, -4);
    scene.add(rimLight);

    const root = new THREE.Group();
    scene.add(root);

    const animatedItems: Array<{ mesh: THREE.Object3D; phase: number; mode: 'bob' | 'spin' | 'rain' | 'energy' | 'hop' | 'flapL' | 'flapR' }> = [];
    const texturesToDispose: THREE.Texture[] = [];

    const addStarfield = (count = 45) => {
      const starGeo = new THREE.SphereGeometry(0.055, 8, 8);
      const starMat = new THREE.MeshBasicMaterial({ color: 0xffe484 });
      for (let i = 0; i < count; i++) {
        const s = new THREE.Mesh(starGeo, starMat);
        s.position.set((Math.random() - 0.5) * 15, (Math.random() - 0.3) * 6, -3.0 - Math.random() * 4);
        root.add(s);
      }
    };

    const makeLabeledCube = (label: string, size: number, bg: string, fg: string, sideColor: number, border = '#FFB82E') => {
      const tex = makeTextTexture(label, bg, fg, border);
      texturesToDispose.push(tex);
      const sideMat = new THREE.MeshStandardMaterial({ color: sideColor, roughness: 0.28 });
      const frontMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.25 });
      return new THREE.Mesh(new THREE.BoxGeometry(size, size, size), [sideMat, sideMat, sideMat, sideMat, frontMat, frontMat]);
    };

    const colors = [0xef4d56, 0xffb82e, 0x2bb673, 0x36a9e1, 0xf06595, 0x8b5cf6];

    // ================= 0. UNIVERSAL EXACT DIVISION VISUAL (a ÷ b) =================
    if (op === 'div' && kind !== 'frog-stones' && kind !== 'split-blocks' && kind !== 'lulu-hero') {
      if (kind.startsWith('space-') || kind === 'solar-station') addStarfield(45);

      const groupCount = Math.max(1, Math.min(b, 10));
      const perTrayAns = Math.round(a / Math.max(1, b));

      const totalBox = makeLabeledCube(String(a), 1.05, '#FFF4CC', '#C93540', 0xffb82e, '#EF4D56');
      totalBox.position.set(0, 1.48, -0.35);
      root.add(totalBox);
      animatedItems.push({ mesh: totalBox, phase: 0, mode: 'bob' });

      const positions = layoutPositions(groupCount, 5, groupCount > 5 ? 1.45 : 1.72, 1.65);
      positions.forEach(([px, py, pz], g) => {
        const trayGroup = new THREE.Group();
        trayGroup.position.set(px, py - 0.72, pz);

        const tray = new THREE.Mesh(
          new THREE.CylinderGeometry(0.62, 0.54, 0.24, 22),
          new THREE.MeshStandardMaterial({ color: colors[g % colors.length], roughness: 0.28 })
        );
        trayGroup.add(tray);

        if (celebrate && perTrayAns <= 6) {
          for (let j = 0; j < perTrayAns; j++) {
            const ang = (j / perTrayAns) * Math.PI * 2;
            const rad = perTrayAns === 1 ? 0 : 0.28;
            const berry = new THREE.Mesh(
              new THREE.SphereGeometry(0.17, 14, 14),
              new THREE.MeshStandardMaterial({ color: 0xef4d56, roughness: 0.2 })
            );
            berry.position.set(Math.cos(ang) * rad, 0.3, Math.sin(ang) * rad);
            trayGroup.add(berry);
          }
        } else {
          const badge = makeLabeledCube(
            celebrate ? String(perTrayAns) : '?',
            0.56,
            celebrate ? '#E4FAEE' : '#FFFFFF',
            celebrate ? '#157A47' : '#1C75BC',
            celebrate ? 0x2bb673 : 0x6cc7f5,
            celebrate ? '#2BB673' : '#1C75BC'
          );
          badge.position.y = 0.45;
          trayGroup.add(badge);
        }

        root.add(trayGroup);
        animatedItems.push({ mesh: trayGroup, phase: g * 0.6, mode: 'bob' });
      });
    }

    // ================= 1. 3D BUTTERFLIES (Flapping colorful wings!) =================
    else if (kind === 'sky-butterflies') {
      const positions = layoutPositions(a, 5, 1.58, 1.7);
      const wingColors = [0xff6b9d, 0xffb82e, 0x38bdf8, 0xa855f7, 0x34d399];

      positions.forEach(([px, py, pz], i) => {
        const bf = new THREE.Group();
        bf.position.set(px, py + (i % 2 === 0 ? 0.2 : -0.2), pz);

        const body = new THREE.Mesh(
          new THREE.CapsuleGeometry(0.08, 0.55, 6, 12),
          new THREE.MeshStandardMaterial({ color: 0x2d2338, roughness: 0.4 })
        );
        bf.add(body);

        const wingMat = new THREE.MeshStandardMaterial({ color: wingColors[i % wingColors.length], roughness: 0.25, side: THREE.DoubleSide });
        const spotMat = new THREE.MeshStandardMaterial({ color: 0xfff3b0, roughness: 0.3 });

        // Left Wing Pivot
        const leftPivot = new THREE.Group();
        const lTop = new THREE.Mesh(new THREE.CircleGeometry(0.42, 18), wingMat);
        lTop.position.set(-0.38, 0.14, 0);
        const lBot = new THREE.Mesh(new THREE.CircleGeometry(0.28, 16), wingMat);
        lBot.position.set(-0.3, -0.2, 0);
        const lSpot = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), spotMat);
        lSpot.position.set(-0.4, 0.16, 0.04);
        leftPivot.add(lTop, lBot, lSpot);
        bf.add(leftPivot);
        animatedItems.push({ mesh: leftPivot, phase: i * 0.7, mode: 'flapL' });

        // Right Wing Pivot
        const rightPivot = new THREE.Group();
        const rTop = new THREE.Mesh(new THREE.CircleGeometry(0.42, 18), wingMat);
        rTop.position.set(0.38, 0.14, 0);
        const rBot = new THREE.Mesh(new THREE.CircleGeometry(0.28, 16), wingMat);
        rBot.position.set(0.3, -0.2, 0);
        const rSpot = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), spotMat);
        rSpot.position.set(0.4, 0.16, 0.04);
        rightPivot.add(rTop, rBot, rSpot);
        bf.add(rightPivot);
        animatedItems.push({ mesh: rightPivot, phase: i * 0.7, mode: 'flapR' });

        root.add(bf);
        animatedItems.push({ mesh: bf, phase: i * 0.8, mode: 'bob' });
      });
    }

    // ================= 2. 3D HOT AIR BALLOONS =================
    else if (kind === 'sky-balloons') {
      const positions = layoutPositions(a, 4, 2.5, 1.8);
      const balloonColors = [0xef4d56, 0x36a9e1, 0xffb82e, 0x2bb673];
      const basketMat = new THREE.MeshStandardMaterial({ color: 0x9c6644, roughness: 0.75 });
      const ropeMat = new THREE.MeshStandardMaterial({ color: 0xd4a373 });

      positions.forEach(([px, py, pz], i) => {
        const hab = new THREE.Group();
        hab.position.set(px, py + 0.15, pz);

        const envelope = new THREE.Mesh(
          new THREE.SphereGeometry(0.86, 22, 20),
          new THREE.MeshStandardMaterial({ color: balloonColors[i % balloonColors.length], roughness: 0.3 })
        );
        envelope.scale.set(1, 1.15, 1);
        envelope.position.y = 0.55;
        hab.add(envelope);

        const stripe = new THREE.Mesh(
          new THREE.TorusGeometry(0.85, 0.09, 10, 28),
          new THREE.MeshStandardMaterial({ color: 0xffd147, roughness: 0.3 })
        );
        stripe.rotation.x = Math.PI / 2;
        stripe.position.y = 0.55;
        hab.add(stripe);

        const basket = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.44, 0.52), basketMat);
        basket.position.y = -0.82;
        hab.add(basket);

        // Ropes
        [-0.22, 0.22].forEach((rx) => {
          const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.55, 6), ropeMat);
          rope.position.set(rx, -0.45, 0);
          hab.add(rope);
        });

        const badge = makeLabeledCube(`×${b}`, 0.54, '#FFF8D6', '#144E7A', 0xffd147, '#FFFFFF');
        badge.position.set(0, -0.78, 0.24);
        hab.add(badge);

        root.add(hab);
        animatedItems.push({ mesh: hab, phase: i * 1.1, mode: 'bob' });
      });
    }

    // ================= 3. 3D SOCCER BALLS (Black & white pairs!) =================
    else if (kind === 'soccer-balls') {
      const positions = layoutPositions(a, 5, 1.55, 1.65);
      const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 });
      const blackMat = new THREE.MeshStandardMaterial({ color: 0x1f2430, roughness: 0.4 });
      const trayMat = new THREE.MeshStandardMaterial({ color: 0x4cc76b, roughness: 0.5 });

      positions.forEach(([px, py, pz], i) => {
        const row = new THREE.Group();
        row.position.set(px, py - 0.25, pz);

        const pad = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.14, 0.72), trayMat);
        pad.position.y = -0.35;
        row.add(pad);

        for (let j = 0; j < Math.min(b, 4); j++) {
          const ball = new THREE.Group();
          ball.position.set((j - (b - 1) / 2) * 0.56, 0.05, 0);
          ball.add(new THREE.Mesh(new THREE.SphereGeometry(0.25, 16, 16), whiteMat));
          const patch = new THREE.Mesh(new THREE.IcosahedronGeometry(0.26, 0), blackMat);
          patch.scale.setScalar(0.55);
          patch.position.z = 0.14;
          ball.add(patch);
          row.add(ball);
          animatedItems.push({ mesh: ball, phase: i + j, mode: 'spin' });
        }

        root.add(row);
        animatedItems.push({ mesh: row, phase: i * 0.6, mode: 'bob' });
      });
    }

    // ================= 4. 3D FOREST 3-LEAF CLOVERS =================
    else if (kind === 'forest-clovers') {
      const positions = layoutPositions(a, 5, a > 5 ? 1.48 : 1.65, 1.7);
      const leafMat = new THREE.MeshStandardMaterial({ color: 0x2bb673, roughness: 0.3 });
      const stemMat = new THREE.MeshStandardMaterial({ color: 0x1b7a4a, roughness: 0.5 });

      positions.forEach(([px, py, pz], i) => {
        const clover = new THREE.Group();
        clover.position.set(px, py - 0.1, pz);
        if (a > 5) clover.scale.setScalar(0.84);

        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.85, 10), stemMat);
        stem.position.y = -0.45;
        clover.add(stem);

        for (let l = 0; l < Math.min(b, 4); l++) {
          const ang = (l / b) * Math.PI * 2 + Math.PI / 2;
          const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 14), leafMat);
          leaf.scale.set(1, 0.35, 1);
          leaf.position.set(Math.cos(ang) * 0.34, 0.1 + Math.sin(ang) * 0.25, 0.08);
          clover.add(leaf);
        }

        root.add(clover);
        animatedItems.push({ mesh: clover, phase: i * 0.7, mode: 'bob' });
      });
    }

    // ================= 5. 3D FOREST BIRD NESTS WITH BLUE EGGS =================
    else if (kind === 'forest-nests') {
      const positions = layoutPositions(a, 5, 1.45, 1.75);
      const nestMat = new THREE.MeshStandardMaterial({ color: 0x8d5b34, roughness: 0.85 });
      const eggMat = new THREE.MeshStandardMaterial({ color: 0x7dd3fc, roughness: 0.2 });

      positions.forEach(([px, py, pz], i) => {
        const nest = new THREE.Group();
        nest.position.set(px, py - 0.3, pz);
        nest.scale.setScalar(a > 5 ? 0.8 : 0.95);

        const bowl = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.18, 10, 20), nestMat);
        bowl.rotation.x = Math.PI / 2;
        nest.add(bowl);
        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.34, 0.18, 16), nestMat);
        base.position.y = -0.1;
        nest.add(base);

        for (let e = 0; e < Math.min(b, 4); e++) {
          const ang = (e / b) * Math.PI * 2;
          const egg = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 12), eggMat);
          egg.scale.set(0.85, 1.25, 0.85);
          egg.position.set(Math.cos(ang) * 0.18, 0.12, Math.sin(ang) * 0.18);
          nest.add(egg);
        }

        root.add(nest);
        animatedItems.push({ mesh: nest, phase: i * 0.65, mode: 'bob' });
      });
    }

    // ================= 6. 3D CIRCUS BARBELLS / WEIGHTS =================
    else if (kind === 'circus-weights') {
      const floor = new THREE.Mesh(new THREE.CylinderGeometry(5.0, 5.2, 0.3, 32), new THREE.MeshStandardMaterial({ color: 0xe67e22, roughness: 0.5 }));
      floor.position.y = -1.6;
      root.add(floor);

      const positions = layoutPositions(a, 5, 1.56, 1.7);
      const barMat = new THREE.MeshStandardMaterial({ color: 0xdbeafe, metalness: 0.6, roughness: 0.2 });
      const plateMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35 });

      positions.forEach(([px, py, pz], i) => {
        const g = new THREE.Group();
        g.position.set(px, py, pz);

        // Two stacked barbells = 4 weight plates!
        for (let row = 0; row < 2; row++) {
          const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.05, 10), barMat);
          bar.rotation.z = Math.PI / 2;
          bar.position.y = row * 0.62 - 0.25;
          g.add(bar);

          [-0.45, 0.45].forEach((wx) => {
            const plate = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 14), plateMat);
            plate.position.set(wx, row * 0.62 - 0.25, 0);
            g.add(plate);
          });
        }

        root.add(g);
        animatedItems.push({ mesh: g, phase: i * 0.7, mode: 'bob' });
      });
    }

    // ================= 7. 3D 5-POINTED GOLDEN SPACE STARS =================
    else if (kind === 'space-stars') {
      addStarfield(55);
      const positions = layoutPositions(a, 4, 1.65, 1.75);
      const starGeo = makeFiveStarGeometry(0.56, 0.25, 0.18);
      const starMat = new THREE.MeshStandardMaterial({ color: 0xffd147, emissive: 0xff9f1c, emissiveIntensity: 0.45, roughness: 0.2, metalness: 0.25 });

      positions.forEach(([px, py, pz], i) => {
        const star = new THREE.Mesh(starGeo, starMat);
        star.position.set(px, py, pz);
        root.add(star);
        animatedItems.push({ mesh: star, phase: i * 0.6, mode: 'spin' });
      });
    }

    // ================= 8. 3D SPACE FUEL TANKS =================
    else if (kind === 'space-fuel') {
      addStarfield(50);
      const positions = layoutPositions(a, 5, 1.56, 1.7);
      const tankMat = new THREE.MeshStandardMaterial({ color: 0xef4d56, roughness: 0.25, metalness: 0.25 });
      const capMat = new THREE.MeshStandardMaterial({ color: 0xffd147, roughness: 0.3 });

      positions.forEach(([px, py, pz], i) => {
        const tank = new THREE.Group();
        tank.position.set(px, py - 0.1, pz);

        tank.add(new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.15, 18), tankMat));
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.22, 14), capMat);
        cap.position.y = 0.68;
        tank.add(cap);

        const badge = makeLabeledCube(`${b}L`, 0.56, '#FFF4CC', '#1D3557', 0x38bdf8, '#FFD147');
        badge.position.set(0, 0, 0.26);
        tank.add(badge);

        root.add(tank);
        animatedItems.push({ mesh: tank, phase: i * 0.7, mode: 'bob' });
      });
    }

    // ================= 9. 3D SPACE UFOS (Aliens!) =================
    else if (kind === 'space-ufos') {
      addStarfield(55);
      const positions = layoutPositions(a, 4, 1.65, 1.8);
      const saucerMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.5, roughness: 0.2 });
      const domeMat = new THREE.MeshStandardMaterial({ color: 0x4ade80, emissive: 0x16a34a, emissiveIntensity: 0.4, transparent: true, opacity: 0.85 });

      positions.forEach(([px, py, pz], i) => {
        const ufo = new THREE.Group();
        ufo.position.set(px, py, pz);
        ufo.scale.setScalar(a > 5 ? 0.82 : 0.96);

        const disc = new THREE.Mesh(new THREE.SphereGeometry(0.68, 20, 14), saucerMat);
        disc.scale.set(1, 0.32, 1);
        ufo.add(disc);

        const dome = new THREE.Mesh(new THREE.SphereGeometry(0.36, 16, 14, 0, Math.PI * 2, 0, Math.PI / 2), domeMat);
        dome.position.y = 0.14;
        ufo.add(dome);

        const badge = makeLabeledCube(`×${b}`, 0.44, '#E7FAEF', '#14532D', 0x38e5bd, '#FFFFFF');
        badge.position.set(0, -0.35, 0.35);
        ufo.add(badge);

        root.add(ufo);
        animatedItems.push({ mesh: ufo, phase: i * 0.7, mode: 'bob' });
      });
    }

    // ================= 10. 3D OCEAN OCTOPUSES (With 8 Arms!) =================
    else if (kind === 'ocean-octopuses') {
      const sand = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 5.4, 0.35, 32), new THREE.MeshStandardMaterial({ color: 0xe8c580, roughness: 0.75 }));
      sand.position.y = -1.6;
      root.add(sand);

      const positions = layoutPositions(a, 4, 2.2, 1.8);
      const octColors = [0xf06595, 0xa855f7, 0xff7b54, 0xec4899];

      positions.forEach(([px, py, pz], i) => {
        const oct = new THREE.Group();
        oct.position.set(px, py - 0.1, pz);
        const bodyMat = new THREE.MeshStandardMaterial({ color: octColors[i % octColors.length], roughness: 0.3 });

        const head = new THREE.Mesh(new THREE.SphereGeometry(0.56, 20, 18), bodyMat);
        head.position.y = 0.25;
        oct.add(head);

        // Eyes
        [-0.2, 0.2].forEach((ex) => {
          const ew = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 12), new THREE.MeshStandardMaterial({ color: 0xffffff }));
          ew.position.set(ex, 0.3, 0.45);
          oct.add(ew);
          const ep = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 10), new THREE.MeshStandardMaterial({ color: 0x111111 }));
          ep.position.set(ex, 0.3, 0.56);
          oct.add(ep);
        });

        // EXACTLY 8 radiating 3D tentacles!
        for (let arm = 0; arm < 8; arm++) {
          const ang = (arm / 8) * Math.PI * 2;
          const tent = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.56, 6, 10), bodyMat);
          tent.position.set(Math.cos(ang) * 0.54, -0.32, Math.sin(ang) * 0.42);
          tent.rotation.z = -Math.cos(ang) * 0.65;
          tent.rotation.x = Math.sin(ang) * 0.55;
          oct.add(tent);
        }

        root.add(oct);
        animatedItems.push({ mesh: oct, phase: i * 0.9, mode: 'bob' });
      });
    }

    // ================= 11. 3D OCEAN TROPICAL RAINBOW FISH =================
    else if (kind === 'ocean-fish') {
      const positions = layoutPositions(a, 4, 1.65, 1.75);
      const fishColors = [0xff7b54, 0xffd147, 0xff6b9d, 0x38e5bd, 0x60a5fa, 0xf472b6, 0xfbbf24];

      positions.forEach(([px, py, pz], i) => {
        const fish = new THREE.Group();
        fish.position.set(px, py, pz);
        const fMat = new THREE.MeshStandardMaterial({ color: fishColors[i % fishColors.length], roughness: 0.25 });

        const body = new THREE.Mesh(new THREE.SphereGeometry(0.45, 18, 16), fMat);
        body.scale.set(1.35, 0.85, 0.65);
        fish.add(body);

        const tail = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.52, 4), fMat);
        tail.rotation.z = -Math.PI / 2;
        tail.position.x = -0.68;
        fish.add(tail);

        const badge = makeLabeledCube(`×${b}`, 0.46, '#FFFFFF', '#0E7490', 0x38bdf8, '#FFD147');
        badge.position.set(0.1, 0, 0.28);
        fish.add(badge);

        root.add(fish);
        animatedItems.push({ mesh: fish, phase: i * 0.7, mode: 'bob' });
      });
    }

    // ================= 12. 3D PRINCESS CROWNS WITH DIAMONDS =================
    else if (kind === 'castle-crowns') {
      const positions = layoutPositions(a, 4, 1.9, 1.75);
      const goldMat = new THREE.MeshStandardMaterial({ color: 0xffd147, metalness: 0.45, roughness: 0.2 });
      const gemMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.45 });

      positions.forEach(([px, py, pz], i) => {
        const crown = new THREE.Group();
        crown.position.set(px, py - 0.15, pz);

        const band = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.48, 0.45, 18, 1, true), goldMat);
        crown.add(band);

        for (let p = 0; p < 5; p++) {
          const ang = (p / 5) * Math.PI * 2;
          const spike = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.42, 8), goldMat);
          spike.position.set(Math.cos(ang) * 0.5, 0.4, Math.sin(ang) * 0.5);
          crown.add(spike);
          const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.1), gemMat);
          gem.position.set(Math.cos(ang) * 0.5, 0.65, Math.sin(ang) * 0.5);
          crown.add(gem);
        }

        const badge = makeLabeledCube(`×${b}`, 0.48, '#FFF0F6', '#9C1C52', 0xf06595, '#FFD147');
        badge.position.set(0, -0.05, 0.35);
        crown.add(badge);

        root.add(crown);
        animatedItems.push({ mesh: crown, phase: i * 0.7, mode: 'bob' });
      });
    }

    // ================= 13. 3D CASTLE TOWERS WITH BALLOONS =================
    else if (kind === 'castle-balloons') {
      const positions = layoutPositions(a, 4, 1.65, 1.85);
      const towerMat = new THREE.MeshStandardMaterial({ color: 0xffe3f1, roughness: 0.4 });
      const roofMat = new THREE.MeshStandardMaterial({ color: 0xf06595, roughness: 0.3 });

      positions.forEach(([px, py, pz], i) => {
        const t = new THREE.Group();
        t.position.set(px, py - 0.55, pz);
        t.scale.setScalar(a > 5 ? 0.78 : 0.92);

        t.add(new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.42, 1.05, 14), towerMat));
        const roof = new THREE.Mesh(new THREE.ConeGeometry(0.48, 0.65, 14), roofMat);
        roof.position.y = 0.85;
        t.add(roof);

        // Floating colorful balloons tied above turret!
        const bal = new THREE.Mesh(
          new THREE.SphereGeometry(0.34, 16, 16),
          new THREE.MeshStandardMaterial({ color: colors[i % colors.length], roughness: 0.22 })
        );
        bal.position.y = 1.68;
        t.add(bal);

        const badge = makeLabeledCube(`×${b}`, 0.48, '#FFF8DC', '#9C1C52', 0xffb82e, '#FFFFFF');
        badge.position.set(0, 0.05, 0.3);
        t.add(badge);

        root.add(t);
        animatedItems.push({ mesh: t, phase: i * 0.6, mode: 'bob' });
      });
    }

    // ================= 14. SOLAR SPACE STATION (6x Multiplication) =================
    else if (kind === 'solar-station') {
      addStarfield(55);
      const sun = new THREE.Mesh(
        new THREE.SphereGeometry(0.95, 24, 24),
        new THREE.MeshStandardMaterial({ color: 0xffd147, emissive: 0xff9f1c, emissiveIntensity: 0.7, roughness: 0.25 })
      );
      sun.position.set(4.5, 1.55, -1.6);
      root.add(sun);
      animatedItems.push({ mesh: sun, phase: 0, mode: 'spin' });

      for (let i = 0; i < 6; i++) {
        const spark = new THREE.Mesh(new THREE.OctahedronGeometry(0.13), new THREE.MeshBasicMaterial({ color: 0xffe66d }));
        spark.position.set(3.8 - i * 0.6, 1.3 - i * 0.15, -0.8);
        root.add(spark);
        animatedItems.push({ mesh: spark, phase: i * 0.9, mode: 'energy' });
      }

      const positions = layoutPositions(a, 5, a > 5 ? 1.48 : 1.65, 1.8);
      const coreMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.28, metalness: 0.25 });
      const panelMat = new THREE.MeshStandardMaterial({ color: 0x1d8cf8, emissive: 0x0b4f9c, emissiveIntensity: 0.35, roughness: 0.2, metalness: 0.4 });
      const ringMat = new THREE.MeshStandardMaterial({ color: 0x38e5bd, emissive: 0x18a98a, emissiveIntensity: 0.3 });

      positions.forEach(([px, py, pz], i) => {
        const station = new THREE.Group();
        station.position.set(px - 0.2, py, pz);
        station.scale.setScalar(a > 5 ? 0.78 : 0.95);

        const core = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.85, 16), coreMat);
        core.rotation.z = Math.PI / 2;
        station.add(core);

        const glowBand = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.05, 10, 20), ringMat);
        glowBand.rotation.y = Math.PI / 2;
        station.add(glowBand);

        const topCount = Math.ceil(Math.min(b, 6) / 2);
        const botCount = Math.min(b, 6) - topCount;
        for (let p = 0; p < topCount; p++) {
          const offset = (p - (topCount - 1) / 2) * 0.34;
          const topPanel = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.64, 0.05), panelMat);
          topPanel.position.set(offset, 0.58, 0);
          station.add(topPanel);
        }
        for (let p = 0; p < botCount; p++) {
          const offset = (p - (botCount - 1) / 2) * 0.34;
          const botPanel = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.64, 0.05), panelMat);
          botPanel.position.set(offset, -0.58, 0);
          station.add(botPanel);
        }

        root.add(station);
        animatedItems.push({ mesh: station, phase: i * 0.8, mode: 'bob' });
      });
    }

    // ================= 15. SPACE ROCKETS =================
    else if (kind === 'space-rockets') {
      addStarfield(55);
      const saturn = new THREE.Group();
      saturn.position.set(-4.3, 1.45, -2.2);
      saturn.add(new THREE.Mesh(new THREE.SphereGeometry(0.68, 20, 20), new THREE.MeshStandardMaterial({ color: 0xf48c06, roughness: 0.35 })));
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.11, 10, 32), new THREE.MeshStandardMaterial({ color: 0xffd166, roughness: 0.4 }));
      ring.rotation.x = 1.25;
      saturn.add(ring);
      root.add(saturn);
      animatedItems.push({ mesh: saturn, phase: 0.4, mode: 'bob' });

      const positions = layoutPositions(a, 5, a > 5 ? 1.42 : 1.58, 1.75);
      const bodyMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.22, metalness: 0.15 });
      const noseMat = new THREE.MeshStandardMaterial({ color: 0xef4d56, roughness: 0.25 });
      const winMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.4 });
      const flameMat = new THREE.MeshBasicMaterial({ color: 0xffb703 });

      positions.forEach(([px, py, pz], i) => {
        const rocket = new THREE.Group();
        rocket.position.set(px, py, pz);
        if (a > 5) rocket.scale.setScalar(0.8);

        rocket.add(new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 1.1, 18), bodyMat));
        const nose = new THREE.Mesh(new THREE.ConeGeometry(0.29, 0.55, 18), noseMat);
        nose.position.y = 0.82;
        rocket.add(nose);

        if (b <= 3) {
          for (let w = 0; w < b; w++) {
            const win = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 12), winMat);
            win.position.set(0, 0.3 - w * 0.28, 0.27);
            rocket.add(win);
          }
        } else {
          const badge = makeLabeledCube(`×${b}`, 0.48, '#FFF4CC', '#C93540', 0x38bdf8, '#FFB82E');
          badge.position.set(0, 0.05, 0.22);
          rocket.add(badge);
        }

        const flame = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.52, 12), flameMat);
        flame.rotation.x = Math.PI;
        flame.position.y = -0.8;
        rocket.add(flame);

        root.add(rocket);
        animatedItems.push({ mesh: rocket, phase: i * 0.7, mode: 'bob' });
      });
    }

    // ================= 16. SKY CLOUDS & RAINDROPS =================
    else if (kind === 'sky-clouds') {
      const positions = layoutPositions(a, 5, a > 4 ? 1.55 : 2.25, 1.7);
      const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.55 });
      const dropMat = new THREE.MeshStandardMaterial({ color: 0x2299ef, emissive: 0x0d5fa8, emissiveIntensity: 0.2, roughness: 0.15 });

      const sun = new THREE.Mesh(new THREE.SphereGeometry(0.75, 20, 20), new THREE.MeshStandardMaterial({ color: 0xffd147, emissive: 0xffaa00, emissiveIntensity: 0.45 }));
      sun.position.set(4.1, 1.65, -2);
      root.add(sun);

      positions.forEach(([px, py, pz], i) => {
        const cloud = new THREE.Group();
        cloud.position.set(px, py + 0.75, pz);

        const p1 = new THREE.Mesh(new THREE.SphereGeometry(0.56, 18, 18), cloudMat);
        const p2 = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 16), cloudMat);
        p2.position.set(-0.46, -0.08, 0.05);
        const p3 = new THREE.Mesh(new THREE.SphereGeometry(0.44, 16, 16), cloudMat);
        p3.position.set(0.46, -0.06, -0.05);
        cloud.add(p1, p2, p3);
        root.add(cloud);
        animatedItems.push({ mesh: cloud, phase: i * 0.9, mode: 'bob' });

        if (b <= 6) {
          const cols = Math.min(3, b);
          for (let d = 0; d < b; d++) {
            const drop = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 12), dropMat);
            drop.scale.set(0.85, 1.35, 0.85);
            const col = d % cols;
            const row = Math.floor(d / cols);
            drop.position.set(px + (col - (cols - 1) / 2) * 0.36, py - 0.15 - row * 0.5, pz + 0.1);
            root.add(drop);
            animatedItems.push({ mesh: drop, phase: i + d * 0.6, mode: 'rain' });
          }
        } else {
          const badge = makeLabeledCube(`×${b}`, 0.68, '#E6F4FF', '#14588F', 0x2299ef, '#FFFFFF');
          badge.position.set(px, py - 0.25, pz + 0.15);
          root.add(badge);
          animatedItems.push({ mesh: badge, phase: i * 0.8, mode: 'bob' });
        }
      });
    }

    // ================= 17. CIRCUS FIRE HOOPS =================
    else if (kind === 'circus-hoops') {
      const floor = new THREE.Mesh(new THREE.CylinderGeometry(5.0, 5.2, 0.3, 32), new THREE.MeshStandardMaterial({ color: 0xe67e22, roughness: 0.5 }));
      floor.position.y = -1.6;
      root.add(floor);

      const positions = layoutPositions(a, 5, a > 4 ? 1.52 : 1.78, 1.7);
      const hoopMat = new THREE.MeshStandardMaterial({ color: 0xff6b35, emissive: 0xff3d00, emissiveIntensity: 0.45, roughness: 0.25 });
      const starBallMat = new THREE.MeshStandardMaterial({ color: 0xffd147, roughness: 0.22 });

      positions.forEach(([px, py, pz], i) => {
        const g = new THREE.Group();
        g.position.set(px, py + 0.1, pz);
        if (a > 4) g.scale.setScalar(0.84);

        g.add(new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.11, 14, 30), hoopMat));

        if (b <= 6) {
          for (let j = 0; j < b; j++) {
            const angle = (j / b) * Math.PI * 2;
            const orb = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 12), starBallMat);
            orb.position.set(Math.cos(angle) * 0.36, Math.sin(angle) * 0.36, 0.15);
            g.add(orb);
          }
        } else {
          const badge = makeLabeledCube(`×${b}`, 0.62, '#FFF4CC', '#C42B37', 0xffb82e, '#EF4D56');
          g.add(badge);
        }

        root.add(g);
        animatedItems.push({ mesh: g, phase: i * 0.75, mode: 'bob' });
      });
    }

    // ================= 18. OCEAN PEARLS =================
    else if (kind === 'ocean-pearls') {
      const sand = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 5.4, 0.35, 32), new THREE.MeshStandardMaterial({ color: 0xe8c580, roughness: 0.75 }));
      sand.position.y = -1.6;
      root.add(sand);

      const positions = layoutPositions(a, 5, a > 5 ? 1.48 : 1.75, 1.7);
      const shellMat = new THREE.MeshStandardMaterial({ color: 0xff8fab, roughness: 0.35 });
      const pearlMat = new THREE.MeshStandardMaterial({ color: 0xfffdf7, emissive: 0xffe8a3, emissiveIntensity: 0.25, roughness: 0.1, metalness: 0.25 });

      positions.forEach(([px, py, pz], i) => {
        const clam = new THREE.Group();
        clam.position.set(px, py - 0.5, pz);
        if (a > 5) clam.scale.setScalar(0.82);

        clam.add(new THREE.Mesh(new THREE.SphereGeometry(0.6, 18, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), shellMat));
        const topShell = new THREE.Mesh(new THREE.SphereGeometry(0.6, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), shellMat);
        topShell.position.set(0, 0.12, -0.24);
        topShell.rotation.x = -0.68;
        clam.add(topShell);

        if (b <= 6) {
          for (let p = 0; p < b; p++) {
            const angle = (p / b) * Math.PI * 2;
            const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 14), pearlMat);
            pearl.position.set(Math.cos(angle) * 0.26, 0.08, Math.sin(angle) * 0.22);
            clam.add(pearl);
          }
        } else {
          const badge = makeLabeledCube(`×${b}`, 0.56, '#FFFDF7', '#0E7490', 0x7ce4f7, '#FFE066');
          badge.position.y = 0.25;
          clam.add(badge);
        }

        root.add(clam);
        animatedItems.push({ mesh: clam, phase: i * 0.6, mode: 'bob' });
      });
    }

    // ================= 19. CASTLE GEMS =================
    else if (kind === 'castle-gems') {
      const positions = layoutPositions(a, 5, a > 5 ? 1.42 : 1.72, 1.75);
      const gemMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.45, roughness: 0.1, metalness: 0.35 });

      positions.forEach(([px, py, pz], i) => {
        const g = new THREE.Group();
        g.position.set(px, py, pz);
        const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.45), gemMat);
        gem.position.y = 0.4;
        g.add(gem);
        animatedItems.push({ mesh: gem, phase: i * 0.8, mode: 'spin' });
        const badge = makeLabeledCube(`×${b}`, 0.5, '#FFF0F6', '#9C1C52', 0xf06595, '#FFFFFF');
        badge.position.y = -0.35;
        g.add(badge);
        root.add(g);
        animatedItems.push({ mesh: g, phase: i * 0.5, mode: 'bob' });
      });
    }

    // ================= 20. MYSTERY PODS, FROG STONES, SPLIT BLOCKS =================
    else if (kind === 'mystery-pods') {
      const positions = layoutPositions(a, 5, a > 5 ? 1.38 : 1.65, 1.65);
      const podSize = a > 5 ? 0.92 : 1.08;
      positions.forEach(([px, py, pz], i) => {
        const pod = makeLabeledCube(`×${b}`, podSize, '#FFF4CC', '#C93540', 0x248ee0, '#FFB82E');
        pod.position.set(px, py, pz);
        pod.rotation.y = (px / 6) * -0.25;
        root.add(pod);
        animatedItems.push({ mesh: pod, phase: i * 0.65, mode: 'bob' });
      });
    } else if (kind === 'frog-stones') {
      const steps = Math.min(Math.max(4, a), 8);
      const hidden = frogHiddenIndex ?? steps;
      const spread = 7.4 / Math.max(steps, 1);
      const startX = -3.7;

      for (let i = 0; i <= steps; i++) {
        const isTarget = i === hidden;
        const val = i * b;
        const label = isTarget && !celebrate ? '?' : String(val);
        const tex = makeTextTexture(label, isTarget ? '#FFE066' : '#E7FAEF', isTarget ? '#C93540' : '#157A47', isTarget ? '#EF4D56' : '#2BB673');
        texturesToDispose.push(tex);

        const stone = new THREE.Mesh(
          new THREE.CylinderGeometry(0.46, 0.52, 0.28, 20),
          [
            new THREE.MeshStandardMaterial({ color: isTarget ? 0xef4d56 : 0x2bb673, roughness: 0.35 }),
            new THREE.MeshStandardMaterial({ map: tex, roughness: 0.3 }),
            new THREE.MeshStandardMaterial({ color: 0x1a7b49 }),
          ]
        );
        stone.position.set(startX + i * spread, -0.55 + Math.sin((i / steps) * Math.PI) * 0.45, 0);
        stone.rotation.x = 0.45;
        root.add(stone);

        if (isTarget) {
          const frog = new THREE.Group();
          frog.position.set(stone.position.x, stone.position.y + 0.72, 0.15);
          const frogMat = new THREE.MeshStandardMaterial({ color: 0x38d36c, roughness: 0.3 });
          frog.add(new THREE.Mesh(new THREE.SphereGeometry(0.36, 16, 16), frogMat));
          [-0.16, 0.16].forEach((ex) => {
            const e = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 12), new THREE.MeshStandardMaterial({ color: 0xffffff }));
            e.position.set(ex, 0.3, 0.18);
            frog.add(e);
            const p = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), new THREE.MeshStandardMaterial({ color: 0x111111 }));
            p.position.set(ex, 0.31, 0.28);
            frog.add(p);
          });
          root.add(frog);
          animatedItems.push({ mesh: frog, phase: 0, mode: 'hop' });
        }
      }
    } else if (kind === 'split-blocks') {
      const anchorA = splitAnchorA ?? 5;
      const extraA = Math.max(1, a - anchorA);
      const tex1 = makeTextTexture(`${anchorA}×${b}=${anchorA * b}`, '#D9F9E6', '#146B3E', '#2BB673');
      const tex2 = makeTextTexture(`+${extraA}×${b}`, '#FFF2CC', '#995400', '#FFB82E');
      texturesToDispose.push(tex1, tex2);

      const bigBlock = new THREE.Mesh(
        new THREE.BoxGeometry(3.2, 1.45, 1.15),
        [
          new THREE.MeshStandardMaterial({ color: 0x2bb673 }),
          new THREE.MeshStandardMaterial({ color: 0x2bb673 }),
          new THREE.MeshStandardMaterial({ color: 0x42d68b }),
          new THREE.MeshStandardMaterial({ color: 0x1e8e57 }),
          new THREE.MeshStandardMaterial({ map: tex1 }),
          new THREE.MeshStandardMaterial({ map: tex1 }),
        ]
      );
      bigBlock.position.set(-1.15, 0.1, 0);
      root.add(bigBlock);
      animatedItems.push({ mesh: bigBlock, phase: 0, mode: 'bob' });

      const smallBlock = new THREE.Mesh(
        new THREE.BoxGeometry(1.8, 1.45, 1.15),
        [
          new THREE.MeshStandardMaterial({ color: 0xffb82e }),
          new THREE.MeshStandardMaterial({ color: 0xffb82e }),
          new THREE.MeshStandardMaterial({ color: 0xffd257 }),
          new THREE.MeshStandardMaterial({ color: 0xd88a00 }),
          new THREE.MeshStandardMaterial({ map: tex2 }),
          new THREE.MeshStandardMaterial({ map: tex2 }),
        ]
      );
      smallBlock.position.set(1.75, 0.1, 0);
      root.add(smallBlock);
      animatedItems.push({ mesh: smallBlock, phase: 1.4, mode: 'bob' });
    } else if (kind === 'ops-add') {
      for (let i = 0; i < a; i++) {
        const s = new THREE.Mesh(new THREE.SphereGeometry(0.36, 18, 18), new THREE.MeshStandardMaterial({ color: 0xef4d56, roughness: 0.22 }));
        s.position.set(-2.4 + (i % 3) * 0.78, Math.floor(i / 3) * 0.78 - 0.1, 0);
        root.add(s);
        animatedItems.push({ mesh: s, phase: i * 0.4, mode: 'bob' });
      }
      for (let i = 0; i < b; i++) {
        const s = new THREE.Mesh(new THREE.SphereGeometry(0.36, 18, 18), new THREE.MeshStandardMaterial({ color: 0x2bb673, roughness: 0.22 }));
        s.position.set(1.1 + (i % 3) * 0.78, Math.floor(i / 3) * 0.78 - 0.1, 0);
        root.add(s);
        animatedItems.push({ mesh: s, phase: i * 0.4 + 1.5, mode: 'bob' });
      }
    } else if (kind === 'ops-sub') {
      const keep = Math.max(0, a - b);
      const startX = -((a - 1) * 0.78) / 2;
      for (let i = 0; i < a; i++) {
        const isRemoved = i >= keep;
        const s = new THREE.Mesh(
          new THREE.SphereGeometry(0.34, 18, 18),
          new THREE.MeshStandardMaterial({
            color: isRemoved ? 0xfca5a5 : 0xffb82e,
            transparent: isRemoved,
            opacity: isRemoved ? 0.35 : 1,
            roughness: 0.25,
          })
        );
        s.position.set(startX + i * 0.78, isRemoved ? 0.95 : -0.15, 0);
        root.add(s);
        animatedItems.push({ mesh: s, phase: i * 0.5, mode: 'bob' });
      }
    } else if (kind === 'lulu-hero') {
      addStarfield(35);
      const shapes = [
        { geo: new THREE.TorusGeometry(0.55, 0.18, 14, 28), color: 0xffd147, pos: [-2.6, 0.7, -0.5] },
        { geo: new THREE.OctahedronGeometry(0.55), color: 0x38bdf8, pos: [2.6, 0.8, -0.4] },
        { geo: new THREE.SphereGeometry(0.48, 18, 18), color: 0xef4d56, pos: [-1.8, -0.85, 0.4] },
        { geo: new THREE.ConeGeometry(0.45, 0.95, 16), color: 0x2bb673, pos: [1.9, -0.75, 0.5] },
        { geo: new THREE.DodecahedronGeometry(0.52), color: 0xf06595, pos: [0, 0.25, -0.6] },
      ];
      shapes.forEach((item, i) => {
        const m = new THREE.Mesh(item.geo, new THREE.MeshStandardMaterial({ color: item.color, roughness: 0.22, metalness: 0.15 }));
        m.position.set(item.pos[0], item.pos[1], item.pos[2]);
        root.add(m);
        animatedItems.push({ mesh: m, phase: i * 0.8, mode: 'spin' });
      });
    } else {
      // Exact `a` equal 3D pedestals with exact `b` apples/yarn balls each!
      const positions = layoutPositions(a, 5, a > 5 ? 1.48 : 1.7, 1.65);
      positions.forEach(([px, py, pz], g) => {
        const group = new THREE.Group();
        group.position.set(px, py - 0.55, pz);
        if (a > 5) group.scale.setScalar(0.84);

        const tray = new THREE.Mesh(
          new THREE.CylinderGeometry(0.62, 0.54, 0.22, 20),
          new THREE.MeshStandardMaterial({ color: colors[g % colors.length], roughness: 0.3 })
        );
        group.add(tray);

        if (b <= 6) {
          for (let j = 0; j < b; j++) {
            const ang = (j / b) * Math.PI * 2;
            const rad = b === 1 ? 0 : 0.28;
            const berry = new THREE.Mesh(
              new THREE.SphereGeometry(0.18, 14, 14),
              new THREE.MeshStandardMaterial({ color: kind === 'forest-groups' ? 0xf06595 : 0xef4d56, roughness: 0.2 })
            );
            berry.position.set(Math.cos(ang) * rad, 0.3, Math.sin(ang) * rad);
            group.add(berry);
          }
        } else {
          const badge = makeLabeledCube(`×${b}`, 0.54, '#FFF4CC', '#C93540', 0xef4d56, '#FFB82E');
          badge.position.y = 0.42;
          group.add(badge);
        }

        root.add(group);
        animatedItems.push({ mesh: group, phase: g * 0.7, mode: 'bob' });
      });
    }

    // Touch/Mouse drag-to-spin!
    let isDragging = false;
    let prevX = 0;
    let targetRotY = 0;
    let currentRotY = 0;

    const onDown = (e: PointerEvent) => {
      isDragging = true;
      prevX = e.clientX;
    };
    const onMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - prevX;
      prevX = e.clientX;
      targetRotY += dx * 0.012;
    };
    const onUp = () => {
      isDragging = false;
    };

    const domEl = renderer.domElement;
    domEl.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    let rafId = 0;
    const startTime = performance.now();

    const animate = () => {
      const t = (performance.now() - startTime) * 0.001;
      if (!isDragging) {
        targetRotY = celebrateRef.current ? targetRotY + 0.045 : Math.sin(t * 0.55) * 0.2;
      }
      currentRotY += (targetRotY - currentRotY) * 0.1;
      root.rotation.y = currentRotY;
      root.position.y = celebrateRef.current ? Math.abs(Math.sin(t * 7)) * 0.32 : 0;

      for (const item of animatedItems) {
        if (item.mode === 'bob') {
          item.mesh.position.y += Math.sin(t * 2.4 + item.phase) * 0.0038;
        } else if (item.mode === 'spin') {
          item.mesh.rotation.y = t * 1.1 + item.phase;
          item.mesh.rotation.x = Math.sin(t + item.phase) * 0.22;
        } else if (item.mode === 'rain') {
          item.mesh.position.y -= 0.018;
          if (item.mesh.position.y < -1.45) item.mesh.position.y = 0.35;
        } else if (item.mode === 'energy') {
          const cycle = ((t * 0.9 + item.phase) % 2.4) / 2.4;
          item.mesh.position.x = 3.8 - cycle * 4.8;
          item.mesh.position.y = 1.4 - cycle * 0.9;
        } else if (item.mode === 'hop') {
          item.mesh.position.y = 0.22 + Math.abs(Math.sin(t * 3.8)) * 0.55;
        } else if (item.mode === 'flapL') {
          item.mesh.rotation.y = Math.sin(t * 7.5 + item.phase) * 0.65;
        } else if (item.mode === 'flapR') {
          item.mesh.rotation.y = -Math.sin(t * 7.5 + item.phase) * 0.65;
        }
      }

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };
    rafId = requestAnimationFrame(animate);

    const onResize = () => {
      const w = container.clientWidth || 560;
      camera.aspect = w / height;
      camera.updateProjectionMatrix();
      renderer.setSize(w, height);
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      domEl.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      texturesToDispose.forEach((tex) => tex.dispose());
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry.dispose();
          if (Array.isArray(m.material)) m.material.forEach((mt) => mt.dispose());
          else m.material.dispose();
        }
      });
      renderer.dispose();
    };
  }, [kind, op, a, b, celebrate, frogHiddenIndex, splitAnchorA, height]);

  const bgGradient =
    kind === 'solar-station' || kind.startsWith('space-')
      ? 'linear-gradient(160deg, #111630 0%, #1F2A56 100%)'
      : kind.startsWith('sky-')
        ? 'linear-gradient(180deg, #5BBBF5 0%, #BFE9FF 78%, #7FD474 78%, #63BE58 100%)'
        : kind.startsWith('circus-')
          ? 'linear-gradient(180deg, #252E52 0%, #39487A 76%, #D96B1B 76%, #B8540F 100%)'
          : kind.startsWith('ocean-')
            ? 'linear-gradient(180deg, #29BCE0 0%, #167CA8 78%, #E5C17A 78%, #D4A95B 100%)'
            : kind.startsWith('castle-')
              ? 'linear-gradient(180deg, #FF9EC4 0%, #FFD4A8 50%, #8CD5F8 50%, #6AC878 86%)'
              : kind === 'lulu-hero'
                ? 'linear-gradient(135deg, #EF4D56 0%, #FF7868 100%)'
                : 'linear-gradient(180deg, #EBFBF1 0%, #FFF7E2 100%)';

  return (
    <div
      style={{
        position: 'relative',
        borderRadius: 24,
        overflow: 'hidden',
        background: bgGradient,
        border: '3px solid rgba(255,255,255,0.65)',
        boxShadow: 'inset 0 0 24px rgba(0,0,0,0.08), 0 8px 20px rgba(36,33,46,0.12)',
      }}
    >
      <div ref={mountRef} style={{ width: '100%', height }} />
      <div
        style={{
          position: 'absolute',
          bottom: 8,
          left: 10,
          background: 'rgba(255,255,255,0.82)',
          color: '#342E42',
          padding: '3px 10px',
          borderRadius: 999,
          fontSize: '0.76rem',
          fontWeight: 800,
          pointerEvents: 'none',
        }}
      >
        👆 סוֹבְבִי בָּאֶצְבַּע בְּ-3D!
      </div>
    </div>
  );
};
