import { useCallback, useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RotateCcw, RotateCw, ZoomIn, ZoomOut, Compass } from 'lucide-react';
import type { LabProps } from './types';
import {
  clamp,
  clipSegmentHomogeneous,
  degToRad,
  mat4LookAt,
  mat4Perspective,
  mulMat4,
  mulMat4Vec4,
  roundTo,
  type Vec3,
} from '../domain/math';
import { detectWebGLCapability, getTargetPixelRatio } from '../domain/webgl';
import { formatLocaleNumber, translate } from '../content/translations';

type CameraPreset = 'iso' | 'front' | 'side' | 'top';
type DragPlane = 'XZ' | 'XY' | 'YZ';

const CAM_PRESETS: Record<CameraPreset, { pos: [number, number, number]; target: [number, number, number] }> = {
  iso: { pos: [6.8, 5.2, 7.6], target: [0, 1.0, 0] },
  front: { pos: [0, 1.2, 10.5], target: [0, 1.0, 0] },
  side: { pos: [10.5, 1.2, 0], target: [0, 1.0, 0] },
  top: { pos: [0.001, 11.2, 0.001], target: [0, 0, 0] },
};

const _raycaster = new THREE.Raycaster();
const _ndc = new THREE.Vector2();
const _plane = new THREE.Plane();
const _hit = new THREE.Vector3();
const _desiredPos = new THREE.Vector3();
const _desiredTarget = new THREE.Vector3();
const _offset = new THREE.Vector3();
const _spherical = new THREE.Spherical();
const _normal = new THREE.Vector3();

function makeAxisSprite(text: string, color: string): { sprite: THREE.Sprite; texture: THREE.CanvasTexture } {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 128, 64);
    ctx.fillStyle = color;
    ctx.font = '700 34px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 64, 32);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const material = new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(0.95, 0.48, 1);
  sprite.renderOrder = 10;
  return { sprite, texture };
}

function makeFloorGridTexture(isDark: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = isDark ? '#102038' : '#E7F0FC';
    ctx.fillRect(0, 0, 512, 512);
    const cells = 8; // -4..+4
    const step = 512 / cells;
    ctx.strokeStyle = isDark ? '#21395E' : '#C3D4EC';
    ctx.lineWidth = 2;
    for (let i = 0; i <= cells; i++) {
      const p = i * step;
      ctx.beginPath();
      ctx.moveTo(p, 0);
      ctx.lineTo(p, 512);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, p);
      ctx.lineTo(512, p);
      ctx.stroke();
    }
    ctx.strokeStyle = isDark ? '#355689' : '#94B0DA';
    ctx.lineWidth = 3;
    ctx.strokeRect(1.5, 1.5, 509, 509);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Composite 4-part procedural beacon marker (no single default primitive) */
function createCompositeMarker(primaryHex: number, ringHex: number): THREE.Group {
  const group = new THREE.Group();

  // 1. Chamfered collar base
  const baseGeo = new THREE.CylinderGeometry(0.24, 0.3, 0.14, 24);
  const baseMat = new THREE.MeshStandardMaterial({ color: 0x334c70, roughness: 0.72, metalness: 0.2 });
  const base = new THREE.Mesh(baseGeo, baseMat);
  base.position.y = -0.22;
  base.castShadow = true;
  group.add(base);

  // 2. Lathe-turned amber/cobalt beacon core
  const pts = [
    new THREE.Vector2(0.0, -0.2),
    new THREE.Vector2(0.18, -0.15),
    new THREE.Vector2(0.28, 0.0),
    new THREE.Vector2(0.22, 0.18),
    new THREE.Vector2(0.0, 0.28),
  ];
  const coreGeo = new THREE.LatheGeometry(pts, 28);
  const coreMat = new THREE.MeshStandardMaterial({ color: primaryHex, roughness: 0.28, metalness: 0.18 });
  const core = new THREE.Mesh(coreGeo, coreMat);
  core.castShadow = true;
  group.add(core);

  // 3. Equatorial metallic ring
  const ringGeo = new THREE.TorusGeometry(0.31, 0.035, 12, 32);
  const ringMat = new THREE.MeshStandardMaterial({ color: ringHex, roughness: 0.35, metalness: 0.75 });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = Math.PI / 2;
  group.add(ring);

  // 4. Top finial cap
  const capGeo = new THREE.CylinderGeometry(0.06, 0.1, 0.12, 16);
  const capMat = new THREE.MeshStandardMaterial({ color: 0x102544, roughness: 0.55, metalness: 0.45 });
  const cap = new THREE.Mesh(capGeo, capMat);
  cap.position.y = 0.3;
  group.add(cap);

  return group;
}

function getActiveCoordKeys(params: LabProps['params']): [string, string, string] {
  if (params.roomProject === true) {
    const idx = Number(params.activeMarker ?? 1);
    return [`m${idx}x`, `m${idx}y`, `m${idx}z`];
  }
  return ['x', 'y', 'z'];
}

interface WireframeFallbackProps {
  params: LabProps['params'];
  yaw: number;
  pitch: number;
  dist: number;
  onOrbit: (dyaw: number, dpitch: number) => void;
  isDark: boolean;
}

function XyzWireframeCanvas({ params, yaw, pitch, dist, onOrbit, isDark }: WireframeFallbackProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dragRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const draw = () => {
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(1, Math.floor(rect.width));
      const h = Math.max(1, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = isDark ? '#0D192C' : '#F2F7FF';
      ctx.fillRect(0, 0, w, h);

      const eye: Vec3 = [
        dist * Math.cos(pitch) * Math.sin(yaw),
        1 + dist * Math.sin(pitch),
        dist * Math.cos(pitch) * Math.cos(yaw),
      ];
      const viewRes = mat4LookAt(eye, [0, 1, 0], [0, 1, 0]);
      const projRes = mat4Perspective(degToRad(45), w / h, 0.2, 60);
      if (!viewRes.ok || !projRes.ok) return;
      const vp = mulMat4(projRes.value, viewRes.value);

      const toScreen = (p: Vec3): [number, number] | null => {
        const c = mulMat4Vec4(vp, [p[0], p[1], p[2], 1]);
        if (c[3] <= 0.01) return null;
        return [((c[0] / c[3]) * 0.5 + 0.5) * w, (0.5 - (c[1] / c[3]) * 0.5) * h];
      };

      const drawSeg = (a: Vec3, b: Vec3, color: string, width = 1, dash: number[] = []) => {
        const ca = mulMat4Vec4(vp, [a[0], a[1], a[2], 1]);
        const cb = mulMat4Vec4(vp, [b[0], b[1], b[2], 1]);
        const clipped = clipSegmentHomogeneous(ca, cb);
        if (!clipped) return;
        const [p0, p1] = clipped;
        const x0 = ((p0[0] / p0[3]) * 0.5 + 0.5) * w;
        const y0 = (0.5 - (p0[1] / p0[3]) * 0.5) * h;
        const x1 = ((p1[0] / p1[3]) * 0.5 + 0.5) * w;
        const y1 = (0.5 - (p1[1] / p1[3]) * 0.5) * h;
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.setLineDash(dash);
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
        ctx.restore();
      };

      // Floor grid
      const gridColor = isDark ? '#1E3456' : '#C6D7EE';
      for (let i = -4; i <= 4; i++) {
        drawSeg([i, 0, -4], [i, 0, 4], gridColor, i === 0 ? 1.5 : 1);
        drawSeg([-4, 0, i], [4, 0, i], gridColor, i === 0 ? 1.5 : 1);
      }

      // Room wireframe ceiling outline
      const wallCol = isDark ? '#2C4975' : '#A9C0E2';
      drawSeg([-4, 4, -4], [4, 4, -4], wallCol, 1, [4, 4]);
      drawSeg([-4, 0, -4], [-4, 4, -4], wallCol, 1, [4, 4]);
      drawSeg([4, 0, -4], [4, 4, -4], wallCol, 1, [4, 4]);
      drawSeg([-4, 4, -4], [-4, 4, 4], wallCol, 1, [4, 4]);
      drawSeg([-4, 0, 4], [-4, 4, 4], wallCol, 1, [4, 4]);

      // Axes (color + dash pattern)
      const colX = isDark ? '#FF7B6B' : '#C43B2B';
      const colY = isDark ? '#4CD08A' : '#177A4A';
      const colZ = isDark ? '#6EA6FF' : '#1254C4';
      drawSeg([-4, 0, 0], [4.4, 0, 0], colX, 2.5);
      drawSeg([0, -2, 0], [0, 4.4, 0], colY, 2.5, [8, 4]);
      drawSeg([0, 0, -4], [0, 0, 4.4], colZ, 2.5, [2.5, 4]);

      const drawLabel = (p: Vec3, text: string, color: string) => {
        const s = toScreen(p);
        if (!s) return;
        ctx.fillStyle = color;
        ctx.font = '700 12px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(text, s[0], s[1]);
      };
      drawLabel([4.7, 0, 0], '+X', colX);
      drawLabel([0, 4.7, 0], '+Y', colY);
      drawLabel([0, 0, 4.7], '+Z', colZ);
      drawLabel([0, 0, -4.4], '−Z', colZ);

      const drawMarker = (pt: Vec3, label: string, fill: string, stroke: string, isTarget = false) => {
        drawSeg([pt[0], pt[1], pt[2]], [pt[0], 0, pt[2]], colY, 1.5, [4, 3]);
        drawSeg([pt[0], 0, pt[2]], [pt[0], 0, 0], colZ, 1.2, [2, 3]);
        drawSeg([pt[0], 0, pt[2]], [0, 0, pt[2]], colX, 1.2, [6, 3]);
        const s = toScreen(pt);
        if (!s) return;
        ctx.save();
        ctx.fillStyle = fill;
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        if (isTarget) {
          ctx.moveTo(s[0], s[1] - 10);
          ctx.lineTo(s[0] + 10, s[1]);
          ctx.lineTo(s[0], s[1] + 10);
          ctx.lineTo(s[0] - 10, s[1]);
          ctx.closePath();
        } else {
          ctx.arc(s[0], s[1], 9, 0, Math.PI * 2);
        }
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = isDark ? '#EEF4FD' : '#102544';
        ctx.font = '700 12px ui-monospace, monospace';
        ctx.textAlign = 'left';
        ctx.fillText(label, s[0] + 12, s[1] + 4);
        ctx.restore();
      };

      if (params.roomProject === true) {
        const goals: Vec3[] = [
          [2, 0, -2],
          [-2, 2, -1],
          [1, 3, 2],
        ];
        goals.forEach((g, i) => drawMarker(g, `G${i + 1}`, isDark ? '#172F57' : '#E1ECFD', colZ, true));
        [1, 2, 3].forEach((i) => {
          const active = Number(params.activeMarker ?? 1) === i;
          drawMarker(
            [Number(params[`m${i}x`] ?? 0), Number(params[`m${i}y`] ?? 0), Number(params[`m${i}z`] ?? 0)],
            `M${i}`,
            active ? '#F4AB32' : isDark ? '#2B456F' : '#8FAAD4',
            isDark ? '#EEF4FD' : '#102544',
          );
        });
      } else {
        if (params.showTarget !== false) {
          drawMarker(
            [Number(params.targetX ?? -2), Number(params.targetY ?? 2), Number(params.targetZ ?? -1)],
            'T',
            isDark ? '#172F57' : '#E1ECFD',
            colZ,
            true,
          );
        }
        const px = Number(params.x ?? 2);
        const py = Number(params.y ?? 1);
        const pz = Number(params.z ?? 2);
        drawMarker([px, py, pz], `P(${px},${py},${pz})`, '#F4AB32', isDark ? '#EEF4FD' : '#102544');
      }
    };

    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(canvas);
    return () => ro.disconnect();
  }, [params, yaw, pitch, dist, isDark]);

  const onDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { x: e.clientX, y: e.clientY };
  };
  const onMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    dragRef.current = { x: e.clientX, y: e.clientY };
    onOrbit(-dx * 0.01, dy * 0.008);
  };
  const onUp = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    dragRef.current = null;
  };

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full block cursor-grab active:cursor-grabbing"
      style={{ touchAction: 'none' }}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      aria-label="Interactive 2D wireframe projection of 3D XYZ space. Drag to orbit."
    />
  );
}

export function XyzSpaceLab({
  params,
  onChange,
  highlightKey,
  locale,
  renderMode,
  reducedMotion,
  onToggleRenderMode,
}: LabProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [cap] = useState(() => detectWebGLCapability());
  const [contextLost, setContextLost] = useState(false);
  const [dragPlane, setDragPlane] = useState<DragPlane>('XZ');
  const [activePreset, setActivePreset] = useState<CameraPreset>('iso');
  const [isDark, setIsDark] = useState(() =>
    typeof document !== 'undefined' ? document.documentElement.classList.contains('dark') : false,
  );

  // Wireframe fallback camera state
  const [wfYaw, setWfYaw] = useState(0.72);
  const [wfPitch, setWfPitch] = useState(0.42);
  const [wfDist, setWfDist] = useState(11.2);

  const useWireframe = renderMode === 'wireframe' || !cap.webgl2 || contextLost;

  // Refs synced to Three.js without re-creating renderer
  const paramsRef = useRef(params);
  paramsRef.current = params;
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const highlightRef = useRef(highlightKey);
  highlightRef.current = highlightKey;
  const dragPlaneRef = useRef(dragPlane);
  dragPlaneRef.current = dragPlane;
  const reducedMotionRef = useRef(reducedMotion);
  reducedMotionRef.current = reducedMotion;

  const sceneApiRef = useRef<{
    sync: () => void;
    setPreset: (preset: CameraPreset) => void;
    zoomBy: (factor: number) => void;
    orbitBy: (deltaAzimuth: number) => void;
    updateTheme: (dark: boolean) => void;
  } | null>(null);

  // Watch document dark class
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const obs = new MutationObserver(() => {
      const d = document.documentElement.classList.contains('dark');
      setIsDark(d);
      sceneApiRef.current?.updateTheme(d);
    });
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => obs.disconnect();
  }, []);

  // Mount Three.js once when WebGL is active
  useEffect(() => {
    if (useWireframe) return;
    const host = hostRef.current;
    if (!host) return;

    const { isSoftwareGl } = cap;
    let disposed = false;
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let transitionActive = false;
    let lastTime = performance.now();

    const scene = new THREE.Scene();
    const darkNow = document.documentElement.classList.contains('dark');
    const bgColor = darkNow ? 0x0d192c : 0xf2f7ff;
    scene.background = new THREE.Color(bgColor);
    scene.fog = new THREE.Fog(bgColor, 18, 42);

    const rect = host.getBoundingClientRect();
    const width = Math.max(1, rect.width);
    const height = Math.max(1, rect.height);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(...CAM_PRESETS.iso.pos);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.setPixelRatio(getTargetPixelRatio(isSoftwareGl));
    renderer.setSize(width, height, false);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.touchAction = 'none';
    host.appendChild(renderer.domElement);

    // Procedural RoomEnvironment on every device
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmrem.dispose();

    // Warm key + cool hemisphere fill + rim light
    const hemi = new THREE.HemisphereLight(0xdcebff, 0x8ea4c2, 0.95);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff3e0, 1.5);
    keyLight.position.set(7, 11, 6);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 30;
    keyLight.shadow.camera.left = -6;
    keyLight.shadow.camera.right = 6;
    keyLight.shadow.camera.top = 6;
    keyLight.shadow.camera.bottom = -6;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xc2daff, 0.55);
    rimLight.position.set(-7, 5, -6);
    scene.add(rimLight);

    // Architectural room floor with procedural grid texture
    let floorTex = makeFloorGridTexture(darkNow);
    floorTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const floorMat = new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.88,
      metalness: 0.02,
      transparent: true,
      opacity: 0.92,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.02;
    floor.receiveShadow = true;
    scene.add(floor);

    // Subtle back/side room walls for spatial depth in 01c & project-01
    const wallMat = new THREE.MeshStandardMaterial({
      color: darkNow ? 0x132642 : 0xdde8f8,
      roughness: 0.95,
      metalness: 0,
      transparent: true,
      opacity: 0.24,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const backWall = new THREE.Mesh(new THREE.PlaneGeometry(8, 4), wallMat);
    backWall.position.set(0, 2, -4);
    scene.add(backWall);

    const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(8, 4), wallMat);
    leftWall.rotation.y = Math.PI / 2;
    leftWall.position.set(-4, 2, 0);
    scene.add(leftWall);

    // Axes (distinct colors + distinct line patterns via dashes/beads)
    const makeLine = (pts: Vec3[], color: number, dashed = false, dashSize = 0.25, gapSize = 0.14) => {
      const geo = new THREE.BufferGeometry().setFromPoints(pts.map((p) => new THREE.Vector3(...p)));
      const mat = dashed
        ? new THREE.LineDashedMaterial({ color, dashSize, gapSize })
        : new THREE.LineBasicMaterial({ color });
      const line = new THREE.Line(geo, mat);
      if (dashed) line.computeLineDistances();
      return line;
    };

    scene.add(makeLine([[-4, 0, 0], [4.3, 0, 0]], 0xc43b2b));
    scene.add(makeLine([[0, -3, 0], [0, 4.3, 0]], 0x177a4a, true, 0.32, 0.14));
    scene.add(makeLine([[0, 0, -4], [0, 0, 4.3]], 0x1254c4, true, 0.12, 0.16));

    // Axis tips
    const coneGeo = new THREE.ConeGeometry(0.1, 0.28, 12);
    const tipX = new THREE.Mesh(coneGeo, new THREE.MeshStandardMaterial({ color: 0xc43b2b, roughness: 0.4 }));
    tipX.rotation.z = -Math.PI / 2;
    tipX.position.set(4.35, 0, 0);
    scene.add(tipX);

    const tipY = new THREE.Mesh(coneGeo, new THREE.MeshStandardMaterial({ color: 0x177a4a, roughness: 0.4 }));
    tipY.position.set(0, 4.35, 0);
    scene.add(tipY);

    const tipZ = new THREE.Mesh(coneGeo, new THREE.MeshStandardMaterial({ color: 0x1254c4, roughness: 0.4 }));
    tipZ.rotation.x = Math.PI / 2;
    tipZ.position.set(0, 0, 4.35);
    scene.add(tipZ);

    // Axis sprite labels
    const spriteTextures: THREE.Texture[] = [];
    const addLabel = (text: string, color: string, pos: Vec3) => {
      const { sprite, texture } = makeAxisSprite(text, color);
      sprite.position.set(...pos);
      scene.add(sprite);
      spriteTextures.push(texture);
    };
    addLabel('+X', '#C43B2B', [4.8, 0.25, 0]);
    addLabel('−X', '#C43B2B', [-4.5, 0.25, 0]);
    addLabel('+Y', '#177A4A', [0, 4.85, 0]);
    addLabel('+Z', '#1254C4', [0, 0.25, 4.8]);
    addLabel('−Z', '#1254C4', [0, 0.25, -4.5]);

    // Highlighted drag plane indicator
    const planeMat = new THREE.MeshBasicMaterial({
      color: 0xf4ab32,
      transparent: true,
      opacity: 0.12,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const planeMesh = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), planeMat);
    planeMesh.visible = false;
    scene.add(planeMesh);

    // Primary active marker + invisible enlarged raycast proxy
    const marker = createCompositeMarker(0xf4ab32, 0x102544);
    scene.add(marker);

    const proxy = new THREE.Mesh(
      new THREE.SphereGeometry(0.85, 16, 12),
      new THREE.MeshBasicMaterial({ visible: false }),
    );
    proxy.layers.set(1);
    marker.add(proxy);

    // Floor contact disc under active marker
    const shadowDisc = new THREE.Mesh(
      new THREE.RingGeometry(0.12, 0.26, 24),
      new THREE.MeshBasicMaterial({ color: 0x102544, transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false }),
    );
    shadowDisc.rotation.x = -Math.PI / 2;
    shadowDisc.position.y = 0.01;
    scene.add(shadowDisc);

    // Target beacon (composite octahedron + ring)
    const targetGroup = new THREE.Group();
    const targetCore = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.28, 0),
      new THREE.MeshStandardMaterial({ color: 0x1254c4, roughness: 0.3, metalness: 0.3, transparent: true, opacity: 0.85 }),
    );
    const targetRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.4, 0.028, 10, 28),
      new THREE.MeshStandardMaterial({ color: 0x1254c4, roughness: 0.4, metalness: 0.6 }),
    );
    targetRing.rotation.x = Math.PI / 2;
    targetGroup.add(targetCore, targetRing);
    scene.add(targetGroup);

    // Extra markers for Project 01 (3 markers + 3 goal markers)
    const extraMarkers = [1, 2, 3].map(() => {
      const m = createCompositeMarker(0x526a8e, 0x102544);
      m.visible = false;
      scene.add(m);
      return m;
    });
    const goalMarkers = [
      [2, 0, -2],
      [-2, 2, -1],
      [1, 3, 2],
    ].map(([gx, gy, gz]) => {
      const g = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.26, 0),
        new THREE.MeshStandardMaterial({ color: 0x1254c4, wireframe: true }),
      );
      g.position.set(gx, gy, gz);
      g.visible = false;
      scene.add(g);
      return g;
    });

    // Drop lines (X, Y, Z)
    const dropGeoX = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
    const dropGeoY = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
    const dropGeoZ = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
    const dropMatX = new THREE.LineBasicMaterial({ color: 0xc43b2b });
    const dropMatY = new THREE.LineDashedMaterial({ color: 0x177a4a, dashSize: 0.2, gapSize: 0.12 });
    const dropMatZ = new THREE.LineDashedMaterial({ color: 0x1254c4, dashSize: 0.1, gapSize: 0.12 });
    const dropX = new THREE.Line(dropGeoX, dropMatX);
    const dropY = new THREE.Line(dropGeoY, dropMatY);
    const dropZ = new THREE.Line(dropGeoZ, dropMatZ);
    scene.add(dropX, dropY, dropZ);

    // OrbitControls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...CAM_PRESETS.iso.target);
    controls.enableDamping = !isSoftwareGl && !reducedMotionRef.current;
    controls.dampingFactor = 0.08;
    controls.minDistance = 4;
    controls.maxDistance = 24;
    controls.touches = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN };
    controls.update();

    function afterDraw(cb: () => void) {
      if (disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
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

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        const now = performance.now();
        const dt = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;

        let needsMore = false;
        if (transitionActive) {
          if (reducedMotionRef.current || isSoftwareGl) {
            camera.position.copy(_desiredPos);
            controls.target.copy(_desiredTarget);
            transitionActive = false;
          } else {
            camera.position.x = THREE.MathUtils.damp(camera.position.x, _desiredPos.x, 8, dt);
            camera.position.y = THREE.MathUtils.damp(camera.position.y, _desiredPos.y, 8, dt);
            camera.position.z = THREE.MathUtils.damp(camera.position.z, _desiredPos.z, 8, dt);
            controls.target.x = THREE.MathUtils.damp(controls.target.x, _desiredTarget.x, 8, dt);
            controls.target.y = THREE.MathUtils.damp(controls.target.y, _desiredTarget.y, 8, dt);
            controls.target.z = THREE.MathUtils.damp(controls.target.z, _desiredTarget.z, 8, dt);
            if (
              camera.position.distanceToSquared(_desiredPos) < 0.001 &&
              controls.target.distanceToSquared(_desiredTarget) < 0.001
            ) {
              camera.position.copy(_desiredPos);
              controls.target.copy(_desiredTarget);
              transitionActive = false;
            } else {
              needsMore = true;
            }
          }
        }

        const damped = controls.update();
        if (damped) needsMore = true;
        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (renderDirty || needsMore) requestRender();
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    const sync = () => {
      const p = paramsRef.current;
      const isProject = p.roomProject === true;
      const [kx, ky, kz] = getActiveCoordKeys(p);
      const x = Number(p[kx] ?? 0);
      const y = Number(p[ky] ?? 0);
      const z = Number(p[kz] ?? 0);

      marker.position.set(x, y, z);
      shadowDisc.position.set(x, 0.015, z);

      // Floor opacity adapts when point dips below y=0
      floorMat.opacity = y < 0 ? 0.45 : 0.9;

      // Update drop lines
      const setSeg = (geo: THREE.BufferGeometry, a: Vec3, b: Vec3, line: THREE.Line, dashed: boolean) => {
        const attr = geo.getAttribute('position') as THREE.BufferAttribute;
        attr.setXYZ(0, a[0], a[1], a[2]);
        attr.setXYZ(1, b[0], b[1], b[2]);
        attr.needsUpdate = true;
        if (dashed) line.computeLineDistances();
      };
      setSeg(dropGeoY, [x, y, z], [x, 0, z], dropY, true);
      setSeg(dropGeoX, [0, 0, z], [x, 0, z], dropX, false);
      setSeg(dropGeoZ, [x, 0, 0], [x, 0, z], dropZ, true);

      const hk = highlightRef.current;
      dropMatX.color.setHex(hk === 'x' ? 0xf4ab32 : 0xc43b2b);
      dropMatY.color.setHex(hk === 'y' ? 0xf4ab32 : 0x177a4a);
      dropMatZ.color.setHex(hk === 'z' ? 0xf4ab32 : 0x1254c4);

      if (isProject) {
        targetGroup.visible = false;
        const activeIdx = Number(p.activeMarker ?? 1);
        extraMarkers.forEach((m, i) => {
          const idx = i + 1;
          m.visible = idx !== activeIdx;
          m.position.set(Number(p[`m${idx}x`] ?? 0), Number(p[`m${idx}y`] ?? 0), Number(p[`m${idx}z`] ?? 0));
        });
        goalMarkers.forEach((g) => {
          g.visible = true;
        });
      } else {
        extraMarkers.forEach((m) => (m.visible = false));
        goalMarkers.forEach((g) => (g.visible = false));
        const showT = p.showTarget !== false;
        targetGroup.visible = showT;
        targetGroup.position.set(Number(p.targetX ?? -2), Number(p.targetY ?? 2), Number(p.targetZ ?? -1));
      }

      // Position drag plane guide
      const dp = dragPlaneRef.current;
      if (dp === 'XZ') {
        planeMesh.rotation.set(-Math.PI / 2, 0, 0);
        planeMesh.position.set(0, y, 0);
      } else if (dp === 'XY') {
        planeMesh.rotation.set(0, 0, 0);
        planeMesh.position.set(0, 0, z);
      } else {
        planeMesh.rotation.set(0, Math.PI / 2, 0);
        planeMesh.position.set(x, 0, 0);
      }

      requestRender();
    };

    controls.addEventListener('start', () => {
      transitionActive = false;
      requestRender();
    });
    controls.addEventListener('change', () => requestRender());

    // Handle dragging on selected plane (locking orbit)
    let isDraggingMarker = false;
    let activePointerId: number | null = null;
    _raycaster.layers.set(1);

    const updateNdc = (ev: PointerEvent) => {
      const r = renderer.domElement.getBoundingClientRect();
      _ndc.x = ((ev.clientX - r.left) / r.width) * 2 - 1;
      _ndc.y = -((ev.clientY - r.top) / r.height) * 2 + 1;
    };

    const onPointerDown = (ev: PointerEvent) => {
      if (ev.button !== 0 && ev.pointerType === 'mouse') return;
      updateNdc(ev);
      _raycaster.setFromCamera(_ndc, camera);
      const hits = _raycaster.intersectObject(proxy, false);
      if (hits.length > 0) {
        isDraggingMarker = true;
        activePointerId = ev.pointerId;
        controls.enabled = false;
        transitionActive = false;
        planeMesh.visible = true;
        renderer.domElement.setPointerCapture(ev.pointerId);

        const dp = dragPlaneRef.current;
        if (dp === 'XZ') _normal.set(0, 1, 0);
        else if (dp === 'XY') _normal.set(0, 0, 1);
        else _normal.set(1, 0, 0);
        _plane.setFromNormalAndCoplanarPoint(_normal, marker.position);
        requestRender();
      }
    };

    const onPointerMove = (ev: PointerEvent) => {
      if (!isDraggingMarker || ev.pointerId !== activePointerId) return;
      updateNdc(ev);
      _raycaster.setFromCamera(_ndc, camera);
      if (_raycaster.ray.intersectPlane(_plane, _hit)) {
        const p = paramsRef.current;
        const step = Number(p.step ?? 1);
        const [kx, ky, kz] = getActiveCoordKeys(p);
        const snap = (v: number) => clamp(roundTo(Math.round(v / step) * step, 1), -4, 4);
        const minY = p.roomProject === true ? 0 : -3;
        const snapY = (v: number) => clamp(roundTo(Math.round(v / step) * step, 1), minY, 4);
        const dp = dragPlaneRef.current;
        const patch: Record<string, number> = {};
        if (dp === 'XZ') {
          patch[kx] = snap(_hit.x);
          patch[kz] = snap(_hit.z);
        } else if (dp === 'XY') {
          patch[kx] = snap(_hit.x);
          patch[ky] = snapY(_hit.y);
        } else {
          patch[ky] = snapY(_hit.y);
          patch[kz] = snap(_hit.z);
        }
        onChangeRef.current(patch, false);
      }
    };

    const endMarkerDrag = (ev: PointerEvent) => {
      if (!isDraggingMarker || ev.pointerId !== activePointerId) return;
      isDraggingMarker = false;
      activePointerId = null;
      controls.enabled = true;
      planeMesh.visible = false;
      if (renderer.domElement.hasPointerCapture(ev.pointerId)) {
        renderer.domElement.releasePointerCapture(ev.pointerId);
      }
      onChangeRef.current({}, true);
      requestRender();
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', endMarkerDrag);
    renderer.domElement.addEventListener('pointercancel', endMarkerDrag);

    const onContextLost = (ev: Event) => {
      ev.preventDefault();
      setContextLost(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const ro = new ResizeObserver(() => {
      const r = host.getBoundingClientRect();
      const nw = Math.max(1, r.width);
      const nh = Math.max(1, r.height);
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(getTargetPixelRatio(isSoftwareGl));
      renderer.setSize(nw, nh, false);
      requestRender();
    });
    ro.observe(host);

    sceneApiRef.current = {
      sync,
      setPreset: (preset) => {
        const cfg = CAM_PRESETS[preset];
        _desiredPos.set(...cfg.pos);
        _desiredTarget.set(...cfg.target);
        transitionActive = true;
        lastTime = performance.now();
        requestRender();
      },
      zoomBy: (factor) => {
        _offset.copy(camera.position).sub(controls.target).multiplyScalar(factor);
        const len = clamp(_offset.length(), controls.minDistance, controls.maxDistance);
        _offset.setLength(len);
        _desiredPos.copy(controls.target).add(_offset);
        _desiredTarget.copy(controls.target);
        transitionActive = true;
        lastTime = performance.now();
        requestRender();
      },
      orbitBy: (deltaAzimuth) => {
        _offset.copy(camera.position).sub(controls.target);
        _spherical.setFromVector3(_offset);
        _spherical.theta += deltaAzimuth;
        _offset.setFromSpherical(_spherical);
        _desiredPos.copy(controls.target).add(_offset);
        _desiredTarget.copy(controls.target);
        transitionActive = true;
        lastTime = performance.now();
        requestRender();
      },
      updateTheme: (dark) => {
        const c = dark ? 0x0d192c : 0xf2f7ff;
        scene.background = new THREE.Color(c);
        scene.fog = new THREE.Fog(c, 18, 42);
        const nextTex = makeFloorGridTexture(dark);
        nextTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
        floorMat.map = nextTex;
        floorMat.needsUpdate = true;
        floorTex.dispose();
        floorTex = nextTex;
        wallMat.color.setHex(dark ? 0x132642 : 0xdde8f8);
        requestRender();
      },
    };

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    sync();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      sceneApiRef.current = null;
      ro.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', endMarkerDrag);
      renderer.domElement.removeEventListener('pointercancel', endMarkerDrag);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      controls.dispose();
      envTarget.dispose();
      floorTex.dispose();
      spriteTextures.forEach((t) => t.dispose());
      scene.traverse((obj) => {
        if ('geometry' in obj && obj.geometry instanceof THREE.BufferGeometry) {
          obj.geometry.dispose();
        }
        if ('material' in obj && obj.material) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => {
            if (m instanceof THREE.Material) m.dispose();
          });
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentElement === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [useWireframe, cap]);

  // Sync params/highlight/plane changes into active Three.js scene
  useEffect(() => {
    sceneApiRef.current?.sync();
  }, [params, highlightKey, dragPlane]);

  const handlePreset = useCallback(
    (preset: CameraPreset) => {
      setActivePreset(preset);
      if (useWireframe) {
        if (preset === 'iso') {
          setWfYaw(0.72);
          setWfPitch(0.42);
          setWfDist(11.2);
        } else if (preset === 'front') {
          setWfYaw(0);
          setWfPitch(0.02);
          setWfDist(10.8);
        } else if (preset === 'side') {
          setWfYaw(Math.PI / 2);
          setWfPitch(0.02);
          setWfDist(10.8);
        } else {
          setWfYaw(0);
          setWfPitch(1.42);
          setWfDist(11.5);
        }
      } else {
        sceneApiRef.current?.setPreset(preset);
      }
    },
    [useWireframe],
  );

  const handleZoom = (dir: 'in' | 'out') => {
    const f = dir === 'in' ? 0.8 : 1.25;
    if (useWireframe) setWfDist((d) => clamp(d * f, 4.5, 22));
    else sceneApiRef.current?.zoomBy(f);
  };

  const handleOrbit = (delta: number) => {
    if (useWireframe) setWfYaw((y) => y + delta);
    else sceneApiRef.current?.orbitBy(delta);
  };

  const [kx, ky, kz] = getActiveCoordKeys(params);
  const px = Number(params[kx] ?? 0);
  const py = Number(params[ky] ?? 0);
  const pz = Number(params[kz] ?? 0);
  const t = (k: Parameters<typeof translate>[1]) => translate(locale, k);

  return (
    <div className="relative w-full h-full flex flex-col bg-[var(--l3d-surface-stage)] overflow-hidden">
      {/* Unobstructed 3D viewport */}
      <div className="relative flex-1 min-h-0 w-full">
        {useWireframe ? (
          <XyzWireframeCanvas
            params={params}
            yaw={wfYaw}
            pitch={wfPitch}
            dist={wfDist}
            isDark={isDark}
            onOrbit={(dy, dp) => {
              setWfYaw((v) => v + dy);
              setWfPitch((v) => clamp(v + dp, -1.4, 1.48));
            }}
          />
        ) : (
          <div ref={hostRef} className="w-full h-full" />
        )}

        {/* Minimal solid coordinate readout (no backdrop-blur over WebGL) */}
        <div
          dir="ltr"
          className="pointer-events-none absolute top-2 left-2 px-2.5 py-1 rounded-md border border-[var(--l3d-border)] bg-[var(--l3d-surface)] text-xs font-mono tabular text-[var(--l3d-ink)] ltr-math"
        >
          ({formatLocaleNumber(px, locale, 1)}, {formatLocaleNumber(py, locale, 1)},{' '}
          {formatLocaleNumber(pz, locale, 1)})
          {!useWireframe && (
            <span className="text-[var(--l3d-ink-muted)]"> · {dragPlane}</span>
          )}
        </div>

        {/* Fallback notice when WebGL2 is unavailable */}
        {(!cap.webgl2 || contextLost) && (
          <div className="absolute top-2 right-2 max-w-[240px] px-2.5 py-1 rounded-md border border-[var(--l3d-warning-border)] bg-[var(--l3d-warning-soft)] text-xs text-[var(--l3d-ink)]">
            {t('webglUnavailable')}
          </div>
        )}
      </div>

      {/* Compact single-dock bottom toolbar outside the central viewport (solid surface, zero backdrop-blur) */}
      <div className="shrink-0 border-t border-[var(--l3d-border)] bg-[var(--l3d-surface)] px-2 py-1 flex items-center gap-1 overflow-x-auto">
        {(['iso', 'front', 'side', 'top'] as CameraPreset[]).map((preset) => {
          const label =
            preset === 'iso'
              ? t('cameraPerspective')
              : preset === 'front'
                ? t('cameraFront')
                : preset === 'side'
                  ? t('cameraSide')
                  : t('cameraTop');
          const active = activePreset === preset;
          return (
            <button
              key={preset}
              type="button"
              aria-pressed={active}
              onClick={() => handlePreset(preset)}
              className={`min-h-[48px] min-w-[48px] px-2.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 border transition-colors ${
                active
                  ? 'border-[var(--l3d-primary)] bg-[var(--l3d-primary-soft)] text-[var(--l3d-ink)]'
                  : 'border-transparent text-[var(--l3d-ink-secondary)] hover:bg-[var(--l3d-bg)]'
              }`}
            >
              {label}
            </button>
          );
        })}

        <span className="w-px h-6 bg-[var(--l3d-border)] mx-0.5 shrink-0" aria-hidden="true" />

        <button
          type="button"
          onClick={() => handleOrbit(-Math.PI / 6)}
          aria-label={t('orbitLeft')}
          className="min-h-[48px] min-w-[48px] flex items-center justify-center rounded-lg text-[var(--l3d-ink)] hover:bg-[var(--l3d-bg)] shrink-0"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => handleOrbit(Math.PI / 6)}
          aria-label={t('orbitRight')}
          className="min-h-[48px] min-w-[48px] flex items-center justify-center rounded-lg text-[var(--l3d-ink)] hover:bg-[var(--l3d-bg)] shrink-0"
        >
          <RotateCw className="w-4 h-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => handleZoom('in')}
          aria-label={t('zoomIn')}
          className="min-h-[48px] min-w-[48px] flex items-center justify-center rounded-lg text-[var(--l3d-ink)] hover:bg-[var(--l3d-bg)] shrink-0"
        >
          <ZoomIn className="w-4 h-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => handleZoom('out')}
          aria-label={t('zoomOut')}
          className="min-h-[48px] min-w-[48px] flex items-center justify-center rounded-lg text-[var(--l3d-ink)] hover:bg-[var(--l3d-bg)] shrink-0"
        >
          <ZoomOut className="w-4 h-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => handlePreset('iso')}
          aria-label={t('cameraReset')}
          className="min-h-[48px] min-w-[48px] flex items-center justify-center rounded-lg text-[var(--l3d-ink)] hover:bg-[var(--l3d-bg)] shrink-0"
        >
          <Compass className="w-4 h-4" aria-hidden="true" />
        </button>

        {!useWireframe && (
          <>
            <span className="w-px h-6 bg-[var(--l3d-border)] mx-0.5 shrink-0" aria-hidden="true" />
            <button
              type="button"
              onClick={() =>
                setDragPlane((p) => (p === 'XZ' ? 'XY' : p === 'XY' ? 'YZ' : 'XZ'))
              }
              aria-label={`${t('dragPlane')}: ${dragPlane}`}
              className="min-h-[48px] px-2.5 rounded-lg text-xs font-semibold text-[var(--l3d-ink)] border border-[var(--l3d-border)] hover:bg-[var(--l3d-bg)] whitespace-nowrap shrink-0"
            >
              {t('dragPlane')}: {dragPlane}
            </button>
          </>
        )}

        {onToggleRenderMode && cap.webgl2 && !contextLost && (
          <button
            type="button"
            onClick={onToggleRenderMode}
            className="min-h-[48px] px-2.5 rounded-lg text-xs font-medium text-[var(--l3d-ink-secondary)] hover:bg-[var(--l3d-bg)] whitespace-nowrap shrink-0 ms-auto"
          >
            {useWireframe ? t('webglMode') : t('wireframeMode')}
          </button>
        )}
      </div>
    </div>
  );
}

export default XyzSpaceLab;
