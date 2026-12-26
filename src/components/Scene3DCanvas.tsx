import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

export type Scene3DKind =
  | 'ops-add'
  | 'ops-sub'
  | 'ops-mul'
  | 'ops-div'
  | 'sky-clouds'
  | 'forest-groups'
  | 'circus-hoops'
  | 'space-rockets'
  | 'solar-station'
  | 'ocean-pearls'
  | 'castle-gems'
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

// Computes exact non-overlapping 3D positions for ANY exact count (1..12) across 1 or 2 neat rows!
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
    // Pull camera slightly back when showing >5 objects in 2 rows so EVERY object stays 100% visible
    const totalContainers = op === 'div' ? b : a;
    const isCrowded = totalContainers > 5 && kind !== 'frog-stones' && kind !== 'split-blocks' && kind !== 'ops-add' && kind !== 'ops-sub';
    camera.position.set(0, isCrowded ? 3.2 : 2.4, isCrowded ? 9.6 : 8.2);
    camera.lookAt(0, 0.05, 0);

    // Warm glossy 3-point lighting
    scene.add(new THREE.HemisphereLight(0xffffff, 0xffe0b2, 1.18));
    const keyLight = new THREE.DirectionalLight(0xfff6e5, 1.35);
    keyLight.position.set(5, 8, 7);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0x74c6f2, 0.65);
    rimLight.position.set(-6, 3, -4);
    scene.add(rimLight);

    const root = new THREE.Group();
    scene.add(root);

    const animatedItems: Array<{ mesh: THREE.Object3D; phase: number; mode: 'bob' | 'spin' | 'rain' | 'energy' | 'hop' }> = [];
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
    // ALWAYS draws EXACTLY `b` colorful 3D trays/pods + a glowing total crate `a` above them!
    // Never spoils the answer before solving; once solved (`celebrate`), fills all `b` trays with `a/b`!
    if (op === 'div' && kind !== 'frog-stones' && kind !== 'split-blocks' && kind !== 'lulu-hero') {
      if (kind === 'solar-station' || kind === 'space-rockets') addStarfield(45);

      const groupCount = Math.max(1, Math.min(b, 10));
      const perTrayAns = Math.round(a / Math.max(1, b));

      // Floating Total Crate at top center showing the exact dividend `a` to be shared!
      const totalBox = makeLabeledCube(String(a), 1.05, '#FFF4CC', '#C93540', 0xffb82e, '#EF4D56');
      totalBox.position.set(0, 1.48, -0.35);
      root.add(totalBox);
      animatedItems.push({ mesh: totalBox, phase: 0, mode: 'bob' });

      const positions = layoutPositions(groupCount, 5, groupCount > 5 ? 1.45 : 1.72, 1.65);
      positions.forEach(([px, py, pz], g) => {
        const trayGroup = new THREE.Group();
        trayGroup.position.set(px, py - 0.72, pz);

        // Colorful 3D tray pedestal
        const tray = new THREE.Mesh(
          new THREE.CylinderGeometry(0.62, 0.54, 0.24, 22),
          new THREE.MeshStandardMaterial({ color: colors[g % colors.length], roughness: 0.28 })
        );
        trayGroup.add(tray);

        if (celebrate && perTrayAns <= 6) {
          // Visual proof once solved: show exact `perTrayAns` glossy 3D items on EVERY tray!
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
          // Before solving (or when answer > 6): clean 3D badge showing "?" or solved answer!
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

    // ================= 1. SOLAR SPACE STATION (6x Multiplication) =================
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

      // Render EXACT `a` space stations (e.g. 6 for 6x6, 9 for 9x6 across 2 neat rows!)
      const positions = layoutPositions(a, 5, a > 5 ? 1.48 : 1.65, 1.8);
      const coreMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.28, metalness: 0.25 });
      const panelMat = new THREE.MeshStandardMaterial({ color: 0x1d8cf8, emissive: 0x0b4f9c, emissiveIntensity: 0.35, roughness: 0.2, metalness: 0.4 });
      const ringMat = new THREE.MeshStandardMaterial({ color: 0x38e5bd, emissive: 0x18a98a, emissiveIntensity: 0.3 });

      positions.forEach(([px, py, pz], i) => {
        const station = new THREE.Group();
        station.position.set(px - 0.2, py, pz);
        const scale = a > 5 ? 0.78 : 0.95;
        station.scale.setScalar(scale);

        const core = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.85, 16), coreMat);
        core.rotation.z = Math.PI / 2;
        station.add(core);

        const glowBand = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.05, 10, 20), ringMat);
        glowBand.rotation.y = Math.PI / 2;
        station.add(glowBand);

        // Exact `b` blue solar panels (e.g. 3 top + 3 bottom = 6 panels!)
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

    // ================= 2. SPACE ROCKETS & PLANETS (5x Multiplication) =================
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

    // ================= 3. SKY CLOUDS & RAINDROPS (2x Multiplication) =================
    else if (kind === 'sky-clouds') {
      const positions = layoutPositions(a, 5, a > 4 ? 1.55 : 2.15, 1.7);
      const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.55 });
      const dropMat = new THREE.MeshStandardMaterial({ color: 0x2299ef, emissive: 0x0d5fa8, emissiveIntensity: 0.2, roughness: 0.15 });

      const sun = new THREE.Mesh(new THREE.SphereGeometry(0.75, 20, 20), new THREE.MeshStandardMaterial({ color: 0xffd147, emissive: 0xffaa00, emissiveIntensity: 0.45 }));
      sun.position.set(4.1, 1.65, -2);
      root.add(sun);

      positions.forEach(([px, py, pz], i) => {
        const cloud = new THREE.Group();
        cloud.position.set(px, py + 0.75, pz);
        if (a > 4) cloud.scale.setScalar(0.8);

        const p1 = new THREE.Mesh(new THREE.SphereGeometry(0.54, 18, 18), cloudMat);
        const p2 = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 16), cloudMat);
        p2.position.set(-0.44, -0.08, 0.05);
        const p3 = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 16), cloudMat);
        p3.position.set(0.44, -0.06, -0.05);
        cloud.add(p1, p2, p3);
        root.add(cloud);
        animatedItems.push({ mesh: cloud, phase: i * 0.9, mode: 'bob' });

        if (b <= 6) {
          // Exact `b` falling raindrops under each cloud!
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
          // For 7 or 8 drops/kids per cloud, display exact `×b` badge clearly so count is 100% honest!
          const badge = makeLabeledCube(`×${b}`, 0.68, '#E6F4FF', '#14588F', 0x2299ef, '#FFFFFF');
          badge.position.set(px, py - 0.25, pz + 0.15);
          root.add(badge);
          animatedItems.push({ mesh: badge, phase: i * 0.8, mode: 'bob' });
        }
      });
    }

    // ================= 4. CIRCUS FIRE HOOPS (4x Multiplication) =================
    else if (kind === 'circus-hoops') {
      const floor = new THREE.Mesh(
        new THREE.CylinderGeometry(5.0, 5.2, 0.3, 32),
        new THREE.MeshStandardMaterial({ color: 0xe67e22, roughness: 0.5 })
      );
      floor.position.y = -1.6;
      root.add(floor);

      const positions = layoutPositions(a, 5, a > 4 ? 1.52 : 1.75, 1.7);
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

    // ================= 5. OCEAN PEARLS & BUBBLES (7x-8x Multiplication) =================
    else if (kind === 'ocean-pearls') {
      const sand = new THREE.Mesh(
        new THREE.CylinderGeometry(5.2, 5.4, 0.35, 32),
        new THREE.MeshStandardMaterial({ color: 0xe8c580, roughness: 0.75 })
      );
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

      const bubMat = new THREE.MeshStandardMaterial({ color: 0xc2f6ff, transparent: true, opacity: 0.55, roughness: 0.1 });
      for (let i = 0; i < 8; i++) {
        const bub = new THREE.Mesh(new THREE.SphereGeometry(0.12 + (i % 3) * 0.04, 12, 12), bubMat);
        bub.position.set((i - 3.5) * 1.0, -0.5 + (i % 3) * 0.6, -1.2);
        root.add(bub);
        animatedItems.push({ mesh: bub, phase: i * 0.9, mode: 'bob' });
      }
    }

    // ================= 6. CASTLE GEMS & TOWERS (9x-10x Multiplication) =================
    else if (kind === 'castle-gems') {
      const positions = layoutPositions(a, 5, a > 5 ? 1.42 : 1.72, 1.75);
      const towerMat = new THREE.MeshStandardMaterial({ color: 0xffe3f1, roughness: 0.4 });
      const roofMat = new THREE.MeshStandardMaterial({ color: 0xf06595, roughness: 0.3 });
      const gemMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.45, roughness: 0.1, metalness: 0.35 });

      positions.forEach(([px, py, pz], i) => {
        const turret = new THREE.Group();
        turret.position.set(px, py - 0.55, pz);
        if (a > 5) turret.scale.setScalar(0.78);

        turret.add(new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.46, 1.25, 16), towerMat));
        const roof = new THREE.Mesh(new THREE.ConeGeometry(0.54, 0.78, 16), roofMat);
        roof.position.y = 1.02;
        turret.add(roof);

        const badge = makeLabeledCube(`×${b}`, 0.5, '#FFF0F6', '#9C1C52', 0xf06595, '#FFFFFF');
        badge.position.set(0, 0.05, 0.32);
        turret.add(badge);

        const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.28), gemMat);
        gem.position.y = 1.72;
        turret.add(gem);
        animatedItems.push({ mesh: gem, phase: i * 0.8, mode: 'spin' });

        root.add(turret);
        animatedItems.push({ mesh: turret, phase: i * 0.5, mode: 'bob' });
      });
    }

    // ================= 7. CLOSED 3D MYSTERY PODS (Tier 2+ — Exact `a` pods labeled `×b`!) =================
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
    }

    // ================= 8. 3D FROG STEPPING STONES (Skip-Counting Number Line!) =================
    else if (kind === 'frog-stones') {
      const steps = Math.min(Math.max(4, a), 8);
      const hidden = frogHiddenIndex ?? steps;
      const spread = 7.4 / Math.max(steps, 1);
      const startX = -3.7;

      for (let i = 0; i <= steps; i++) {
        const isTarget = i === hidden;
        const val = i * b;
        const label = isTarget && !celebrate ? '?' : String(val);
        const tex = makeTextTexture(
          label,
          isTarget ? '#FFE066' : '#E7FAEF',
          isTarget ? '#C93540' : '#157A47',
          isTarget ? '#EF4D56' : '#2BB673'
        );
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
          const eyeWhite = new THREE.MeshStandardMaterial({ color: 0xffffff });
          const pupil = new THREE.MeshStandardMaterial({ color: 0x111111 });
          [-0.16, 0.16].forEach((ex) => {
            const e = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 12), eyeWhite);
            e.position.set(ex, 0.3, 0.18);
            frog.add(e);
            const p = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), pupil);
            p.position.set(ex, 0.31, 0.28);
            frog.add(p);
          });
          root.add(frog);
          animatedItems.push({ mesh: frog, phase: 0, mode: 'hop' });
        }
      }
    }

    // ================= 9. 3D BREAK-APART SPLIT BLOCKS =================
    else if (kind === 'split-blocks') {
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
    }

    // ================= 10. ADD, SUB, LULU HERO & FOREST/MUL TRAYS =================
    else {
      if (kind === 'ops-add') {
        // Exact `a` red spheres + exact `b` green spheres!
        for (let i = 0; i < a; i++) {
          const s = new THREE.Mesh(
            new THREE.SphereGeometry(0.36, 18, 18),
            new THREE.MeshStandardMaterial({ color: 0xef4d56, roughness: 0.22 })
          );
          s.position.set(-2.4 + (i % 3) * 0.78, Math.floor(i / 3) * 0.78 - 0.1, 0);
          root.add(s);
          animatedItems.push({ mesh: s, phase: i * 0.4, mode: 'bob' });
        }
        for (let i = 0; i < b; i++) {
          const s = new THREE.Mesh(
            new THREE.SphereGeometry(0.36, 18, 18),
            new THREE.MeshStandardMaterial({ color: 0x2bb673, roughness: 0.22 })
          );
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
          const m = new THREE.Mesh(
            item.geo,
            new THREE.MeshStandardMaterial({ color: item.color, roughness: 0.22, metalness: 0.15 })
          );
          m.position.set(item.pos[0], item.pos[1], item.pos[2]);
          root.add(m);
          animatedItems.push({ mesh: m, phase: i * 0.8, mode: 'spin' });
        });
      } else {
        // Exact `a` equal 3D pedestals with exact `b` berries each!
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
                new THREE.MeshStandardMaterial({ color: 0xef4d56, roughness: 0.2 })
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
    }

    // Touch/Mouse drag-to-spin interaction!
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
        targetRotY = celebrateRef.current
          ? targetRotY + 0.045
          : Math.sin(t * 0.55) * 0.2;
      }
      currentRotY += (targetRotY - currentRotY) * 0.1;
      root.rotation.y = currentRotY;
      root.position.y = celebrateRef.current ? Math.abs(Math.sin(t * 7)) * 0.32 : 0;

      for (const item of animatedItems) {
        if (item.mode === 'bob') {
          item.mesh.position.y += Math.sin(t * 2.4 + item.phase) * 0.0038;
        } else if (item.mode === 'spin') {
          item.mesh.rotation.y = t * 1.1 + item.phase;
          item.mesh.rotation.x = Math.sin(t + item.phase) * 0.25;
        } else if (item.mode === 'rain') {
          item.mesh.position.y -= 0.018;
          if (item.mesh.position.y < -1.45) item.mesh.position.y = 0.35;
        } else if (item.mode === 'energy') {
          const cycle = ((t * 0.9 + item.phase) % 2.4) / 2.4;
          item.mesh.position.x = 3.8 - cycle * 4.8;
          item.mesh.position.y = 1.4 - cycle * 0.9;
        } else if (item.mode === 'hop') {
          item.mesh.position.y = 0.22 + Math.abs(Math.sin(t * 3.8)) * 0.55;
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
    kind === 'solar-station' || kind === 'space-rockets'
      ? 'linear-gradient(160deg, #111630 0%, #1F2A56 100%)'
      : kind === 'sky-clouds'
        ? 'linear-gradient(180deg, #5BBBF5 0%, #BFE9FF 78%, #7FD474 78%, #63BE58 100%)'
        : kind === 'circus-hoops'
          ? 'linear-gradient(180deg, #252E52 0%, #39487A 76%, #D96B1B 76%, #B8540F 100%)'
          : kind === 'ocean-pearls'
            ? 'linear-gradient(180deg, #29BCE0 0%, #167CA8 78%, #E5C17A 78%, #D4A95B 100%)'
            : kind === 'castle-gems'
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
