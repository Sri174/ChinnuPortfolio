import { useMemo, useRef } from "react";
import { heroEnergy } from "@/lib/heroEnergy";
import type { MutableRefObject, ReactNode } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

type Pointer = MutableRefObject<{ x: number; y: number }>;

interface SceneProps {
  section: MutableRefObject<number>;
  pointer: Pointer;
  mobile: boolean;
  reducedMotion: boolean;
}

const damp = THREE.MathUtils.damp;
type Vec = { x: number; y: number; z: number };

/* -------------------------------------------------------------------------- */
/* helpers                                                                    */
/* -------------------------------------------------------------------------- */

let dotTexture: THREE.CanvasTexture | null = null;
/** Soft round glow sprite so points render as dots instead of squares. */
function getDot() {
  if (dotTexture) return dotTexture;
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.35, "rgba(255,255,255,0.85)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  dotTexture = new THREE.CanvasTexture(c);
  return dotTexture;
}

/** True when the scene slot this object lives in is currently hidden (skip work). */
function hidden(obj: THREE.Object3D | null | undefined) {
  let p = obj?.parent;
  while (p) {
    if (!p.visible) return true;
    p = p.parent;
  }
  return false;
}

const gauss = () => Math.random() + Math.random() + Math.random() - 1.5;

/**
 * One scene per section. The weight of a slot follows the continuous section index,
 * so scenes grow in as their section arrives and shrink away as it leaves.
 */
function Slot({
  index,
  section,
  x,
  y = 0,
  scale = 0.85,
  mobile,
  children,
}: {
  index: number;
  section: MutableRefObject<number>;
  x: number;
  y?: number;
  scale?: number;
  mobile: boolean;
  children: ReactNode;
}) {
  const ref = useRef<THREE.Group>(null);
  const weight = useRef(index === 0 ? 1 : 0);

  useFrame((_, dt) => {
    const g = ref.current;
    if (!g) return;
    const target = Math.max(0, 1 - Math.abs(section.current - index) * 1.15);
    weight.current = damp(weight.current, target, 4, dt);
    const e = weight.current;
    g.visible = e > 0.02;
    const s = (mobile ? scale * 0.6 : scale) * (0.35 + 0.65 * e) * Math.min(1, e * 1.6);
    g.scale.setScalar(Math.max(s, 0.0001));
    g.position.x = (mobile ? 0 : x) * (1 + (1 - e) * 0.35);
    g.position.y = (mobile ? 1.6 : y) - (1 - e) * 0.8;
  });

  return <group ref={ref}>{children}</group>;
}

function CameraRig({ pointer }: { pointer: Pointer }) {
  useFrame((state, dt) => {
    const m = pointer.current;
    const cam = state.camera;
    cam.position.x = damp(cam.position.x, m.x * 0.6, 2, dt);
    cam.position.y = damp(cam.position.y, m.y * 0.4, 2, dt);
    cam.lookAt(0, 0, 0);
  });
  return null;
}

/** Faint drifting "data dust" behind everything. */
function DataDust({ count, speed }: { count: number; speed: number }) {
  const ref = useRef<THREE.Points>(null);
  const dot = getDot();

  const { positions, colors } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const gold = new THREE.Color("#ffc300");
    const blue = new THREE.Color("#4da3ff");
    for (let i = 0; i < count; i++) {
      const r = 6 + Math.random() * 14;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);
      const c = Math.random() < 0.3 ? gold : blue;
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    return { positions, colors };
  }, [count]);

  useFrame((_, dt) => {
    if (!ref.current) return;
    ref.current.rotation.y += dt * 0.015 * speed;
    ref.current.rotation.x += dt * 0.004 * speed;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.09}
        map={dot}
        vertexColors
        transparent
        opacity={0.5}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

/* -------------------------------------------------------------------------- */
/* 0 — HERO: neural network                                                   */
/* -------------------------------------------------------------------------- */

function buildNetwork() {
  const layers = [5, 8, 8, 5];
  const nodes: (Vec & { layer: number })[] = [];
  const layerStart: number[] = [];

  layers.forEach((count, l) => {
    layerStart.push(nodes.length);
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + l * 0.45;
      const radius = count > 6 ? 1.9 : 1.4;
      nodes.push({
        x: (l - (layers.length - 1) / 2) * 2.2,
        y: Math.sin(angle) * radius,
        z: Math.cos(angle) * radius,
        layer: l,
      });
    }
  });

  const edges: [number, number][] = [];
  for (let l = 0; l < layers.length - 1; l++) {
    for (let a = 0; a < layers[l]; a++) {
      for (let b = 0; b < layers[l + 1]; b++) {
        edges.push([layerStart[l] + a, layerStart[l + 1] + b]);
      }
    }
  }
  return { nodes, edges, lastLayer: layers.length - 1 };
}

function Pulses({
  nodes,
  edges,
  count,
  speed,
}: {
  nodes: Vec[];
  edges: [number, number][];
  count: number;
  speed: number;
}) {
  const ref = useRef<THREE.Points>(null);
  const dot = getDot();
  const positions = useMemo(() => new Float32Array(count * 3), [count]);
  const signals = useMemo(
    () =>
      Array.from({ length: count }, () => ({
        edge: Math.floor(Math.random() * edges.length),
        t: Math.random(),
        speed: 0.3 + Math.random() * 0.5,
      })),
    [count, edges.length],
  );

  useFrame((_, dt) => {
    const geo = ref.current?.geometry;
    if (!geo || hidden(ref.current)) return;
    signals.forEach((s, i) => {
      s.t += dt * s.speed * speed;
      if (s.t >= 1) {
        s.t = 0;
        s.edge = Math.floor(Math.random() * edges.length);
      }
      const [a, b] = edges[s.edge];
      const na = nodes[a];
      const nb = nodes[b];
      positions[i * 3] = na.x + (nb.x - na.x) * s.t;
      positions[i * 3 + 1] = na.y + (nb.y - na.y) * s.t;
      positions[i * 3 + 2] = na.z + (nb.z - na.z) * s.t;
    });
    (geo.attributes.position as THREE.BufferAttribute).needsUpdate = true;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.34}
        map={dot}
        color="#ffd60a"
        transparent
        opacity={0.95}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

function HeroNetwork({ speed, pointer, mobile }: { speed: number; pointer: Pointer; mobile: boolean }) {
  const group = useRef<THREE.Group>(null);
  const nodesGroup = useRef<THREE.Group>(null);
  const lineMat = useRef<THREE.LineBasicMaterial>(null);
  const { nodes, edges, lastLayer } = useMemo(buildNetwork, []);
  const lineBase = useMemo(() => new THREE.Color("#4da3ff"), []);
  const lineHot = useMemo(() => new THREE.Color("#d6ecff"), []);

  const linePositions = useMemo(() => {
    const arr = new Float32Array(edges.length * 6);
    edges.forEach(([a, b], i) => {
      arr.set([nodes[a].x, nodes[a].y, nodes[a].z, nodes[b].x, nodes[b].y, nodes[b].z], i * 6);
    });
    return arr;
  }, [nodes, edges]);

  useFrame((state, dt) => {
    const g = group.current;
    if (!g || hidden(g)) return;
    const m = pointer.current;
    const t = state.clock.elapsedTime;
    g.rotation.y = damp(g.rotation.y, t * 0.1 * speed + m.x * 0.6, 3, dt);
    g.rotation.x = damp(g.rotation.x, -m.y * 0.35, 3, dt);
    // brightens while the visitor interacts with the character
    heroEnergy.value = damp(heroEnergy.value, heroEnergy.target, 3.5, dt);
    const e = heroEnergy.value;
    if (lineMat.current) {
      lineMat.current.opacity = 0.3 + 0.62 * e;
      lineMat.current.color.copy(lineBase).lerp(lineHot, e * 0.8);
    }
    g.scale.setScalar(1 + 0.05 * e);
    nodesGroup.current?.children.forEach((child, i) => {
      child.scale.setScalar((1 + Math.sin(t * 2.2 * speed + i * 0.9) * 0.2 * speed) * (1 + 0.4 * e));
      const mat = (child as THREE.Mesh).material as THREE.MeshStandardMaterial;
      const n = nodes[i];
      const base = n && (n.layer === 0 || n.layer === lastLayer) ? 0.9 : 0.8;
      mat.emissiveIntensity = base * (1 + 2.6 * e);
    });
  });

  return (
    <group ref={group}>
      <lineSegments>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[linePositions, 3]} />
        </bufferGeometry>
        <lineBasicMaterial ref={lineMat} color="#4da3ff" transparent opacity={0.3} />
      </lineSegments>

      <group ref={nodesGroup}>
        {nodes.map((n, i) => {
          const edge = n.layer === 0 || n.layer === lastLayer;
          return (
            <mesh key={i} position={[n.x, n.y, n.z]}>
              <sphereGeometry args={[edge ? 0.17 : 0.12, 20, 20]} />
              <meshStandardMaterial
                color={edge ? "#ffc300" : "#0a3d7a"}
                emissive={edge ? "#ffc300" : "#4da3ff"}
                emissiveIntensity={edge ? 0.9 : 0.8}
                metalness={0.4}
                roughness={0.35}
              />
            </mesh>
          );
        })}
      </group>

      <Pulses nodes={nodes} edges={edges} count={mobile ? 40 : 90} speed={speed} />
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/* 1 — ABOUT: embedding space (clustered point cloud)                         */
/* -------------------------------------------------------------------------- */

function EmbeddingSpace({ speed }: { speed: number }) {
  const group = useRef<THREE.Group>(null);
  const dot = getDot();

  const { positions, colors, centers } = useMemo(() => {
    const centers: [number, number, number][] = [
      [-1.7, 0.9, 0],
      [1.7, -0.7, 0.8],
      [0.1, 1.3, -1.6],
      [-0.4, -1.5, 1.3],
    ];
    const palette = ["#ffc300", "#4da3ff", "#ffffff", "#ffd60a"].map((c) => new THREE.Color(c));
    const perCluster = 190;
    const positions = new Float32Array(centers.length * perCluster * 3);
    const colors = new Float32Array(centers.length * perCluster * 3);
    centers.forEach((c, ci) => {
      for (let i = 0; i < perCluster; i++) {
        const k = (ci * perCluster + i) * 3;
        positions[k] = c[0] + gauss() * 0.9;
        positions[k + 1] = c[1] + gauss() * 0.9;
        positions[k + 2] = c[2] + gauss() * 0.9;
        colors[k] = palette[ci].r;
        colors[k + 1] = palette[ci].g;
        colors[k + 2] = palette[ci].b;
      }
    });
    return { positions, colors, centers };
  }, []);

  useFrame((state, dt) => {
    const g = group.current;
    if (!g || hidden(g)) return;
    g.rotation.y += dt * 0.15 * speed;
    g.rotation.x = Math.sin(state.clock.elapsedTime * 0.3 * speed) * 0.15;
  });

  return (
    <group ref={group}>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
          <bufferAttribute attach="attributes-color" args={[colors, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={0.16}
          map={dot}
          vertexColors
          transparent
          opacity={0.75}
          sizeAttenuation
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
      {centers.map((c, i) => (
        <mesh key={i} position={c}>
          <icosahedronGeometry args={[0.28, 0]} />
          <meshBasicMaterial color={i % 2 ? "#4da3ff" : "#ffc300"} wireframe transparent opacity={0.7} />
        </mesh>
      ))}
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/* 2 — EXPERIENCE: gradient descent on a loss landscape                       */
/* -------------------------------------------------------------------------- */

const loss = (x: number, y: number) =>
  0.07 * ((x - 1) ** 2 + (y + 0.5) ** 2) + 0.42 * Math.sin(1.4 * x) * Math.cos(1.2 * y);

function LossLandscape({ speed }: { speed: number }) {
  const ball = useRef<THREE.Mesh>(null);
  const trailRef = useRef<THREE.Points>(null);
  const started = useRef(false);
  const dot = getDot();
  const trail = useMemo(() => new Float32Array(46 * 3), []);

  const geometry = useMemo(() => {
    const g = new THREE.PlaneGeometry(10, 8, 34, 28);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, loss(p.getX(i), p.getY(i)));
    return g;
  }, []);

  useFrame((state) => {
    if (hidden(ball.current)) return;
    const t = (state.clock.elapsedTime * 0.1 * speed) % 1;
    const r = 1 - t;
    const x = THREE.MathUtils.lerp(-4, 1, t) + Math.sin(t * 10) * r * 1.4;
    const y = THREE.MathUtils.lerp(3, -0.5, t) + Math.cos(t * 10) * r * 1.4;
    const z = loss(x, y) + 0.18;
    ball.current?.position.set(x, y, z);

    if (!started.current) {
      for (let i = 0; i < trail.length; i += 3) {
        trail[i] = x;
        trail[i + 1] = y;
        trail[i + 2] = z;
      }
      started.current = true;
    }
    trail.copyWithin(3, 0, trail.length - 3);
    trail[0] = x;
    trail[1] = y;
    trail[2] = z;
    const geo = trailRef.current?.geometry;
    if (geo) (geo.attributes.position as THREE.BufferAttribute).needsUpdate = true;
  });

  return (
    <group rotation={[-Math.PI / 2.5, 0, 0]}>
      <mesh geometry={geometry}>
        <meshBasicMaterial color="#4da3ff" wireframe transparent opacity={0.3} />
      </mesh>
      <mesh ref={ball}>
        <sphereGeometry args={[0.17, 20, 20]} />
        <meshStandardMaterial color="#ffc300" emissive="#ffc300" emissiveIntensity={1} />
      </mesh>
      <points ref={trailRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[trail, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={0.22}
          map={dot}
          color="#ffd60a"
          transparent
          opacity={0.8}
          sizeAttenuation
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/* 3 — PROJECTS: transformer attention matrix                                 */
/* -------------------------------------------------------------------------- */

const GRID = 8;

function AttentionMatrix({ speed }: { speed: number }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const group = useRef<THREE.Group>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const color = useMemo(() => new THREE.Color(), []);
  const low = useMemo(() => new THREE.Color("#0a5cb8"), []);
  const high = useMemo(() => new THREE.Color("#ffc300"), []);

  useFrame((state, dt) => {
    const m = mesh.current;
    if (!m || hidden(m)) return;
    const t = state.clock.elapsedTime * speed;
    for (let i = 0; i < GRID; i++) {
      for (let j = 0; j < GRID; j++) {
        const v = 0.5 + 0.25 * Math.sin(i * 0.7 + t * 1.2) + 0.25 * Math.sin(j * 0.9 - t * 0.9);
        const h = 0.15 + v * 1.7;
        dummy.position.set((i - (GRID - 1) / 2) * 0.55, h / 2, (j - (GRID - 1) / 2) * 0.55);
        dummy.scale.set(0.4, h, 0.4);
        dummy.updateMatrix();
        m.setMatrixAt(i * GRID + j, dummy.matrix);
        color.copy(low).lerp(high, v);
        m.setColorAt(i * GRID + j, color);
      }
    }
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    if (group.current) group.current.rotation.y += dt * 0.12 * speed;
  });

  return (
    <group ref={group} rotation={[0.35, 0, 0]}>
      <instancedMesh ref={mesh} args={[undefined, undefined, GRID * GRID]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial transparent opacity={0.7} metalness={0.5} roughness={0.35} />
      </instancedMesh>
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/* 4 — SKILLS: token rain                                                     */
/* -------------------------------------------------------------------------- */

function TokenRain({ count, speed }: { count: number; speed: number }) {
  const ref = useRef<THREE.Points>(null);
  const dot = getDot();

  const { positions, colors, speeds } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const speeds = new Float32Array(count);
    const gold = new THREE.Color("#ffc300");
    const blue = new THREE.Color("#4da3ff");
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 14;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 10;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 6;
      const c = Math.random() < 0.35 ? gold : blue;
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
      speeds[i] = 0.4 + Math.random() * 1.4;
    }
    return { positions, colors, speeds };
  }, [count]);

  useFrame((_, dt) => {
    const geo = ref.current?.geometry;
    if (!geo || hidden(ref.current)) return;
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < count; i++) {
      let y = pos.getY(i) - speeds[i] * dt * speed;
      if (y < -5) y = 5;
      pos.setY(i, y);
    }
    pos.needsUpdate = true;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.14}
        map={dot}
        vertexColors
        transparent
        opacity={0.7}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

/* -------------------------------------------------------------------------- */
/* 5 — CERTIFICATIONS: model training curves                                  */
/* -------------------------------------------------------------------------- */

const CURVE_POINTS = 90;

function TrainingCurve({ speed }: { speed: number }) {
  const dotA = useRef<THREE.Mesh>(null);
  const dotB = useRef<THREE.Mesh>(null);

  const { acc, lossPts, accLine, lossLine, axes } = useMemo(() => {
    const acc: THREE.Vector3[] = [];
    const lossPts: THREE.Vector3[] = [];
    for (let i = 0; i < CURVE_POINTS; i++) {
      const u = i / (CURVE_POINTS - 1);
      const x = -3.4 + u * 6.8;
      acc.push(new THREE.Vector3(x, -1.5 + 3.1 * (1 - Math.exp(-3.2 * u)) + Math.sin(u * 40) * 0.05 * (1 - u), 0));
      lossPts.push(new THREE.Vector3(x, 1.6 - 3.0 * (1 - Math.exp(-3 * u)) + Math.sin(u * 36) * 0.07 * (1 - u), 0));
    }
    const mk = (pts: THREE.Vector3[], color: string, opacity: number) =>
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(pts),
        new THREE.LineBasicMaterial({ color, transparent: true, opacity }),
      );
    const axes = new THREE.LineSegments(
      new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(-3.6, -1.7, 0),
        new THREE.Vector3(3.6, -1.7, 0),
        new THREE.Vector3(-3.6, -1.7, 0),
        new THREE.Vector3(-3.6, 1.9, 0),
      ]),
      new THREE.LineBasicMaterial({ color: "#ffc300", transparent: true, opacity: 0.35 }),
    );
    return { acc, lossPts, accLine: mk(acc, "#ffc300", 0.9), lossLine: mk(lossPts, "#4da3ff", 0.9), axes };
  }, []);

  useFrame((state) => {
    if (hidden(dotA.current)) return;
    const p = (state.clock.elapsedTime * 0.2 * speed) % 1.3;
    const count = Math.max(2, Math.floor(CURVE_POINTS * Math.min(1, p)));
    accLine.geometry.setDrawRange(0, count);
    lossLine.geometry.setDrawRange(0, count);
    dotA.current?.position.copy(acc[count - 1]);
    dotB.current?.position.copy(lossPts[count - 1]);
  });

  return (
    <group rotation={[0, -0.35, 0]}>
      <primitive object={axes} />
      <primitive object={accLine} />
      <primitive object={lossLine} />
      <mesh ref={dotA}>
        <sphereGeometry args={[0.11, 16, 16]} />
        <meshStandardMaterial color="#ffc300" emissive="#ffc300" emissiveIntensity={1} />
      </mesh>
      <mesh ref={dotB}>
        <sphereGeometry args={[0.11, 16, 16]} />
        <meshStandardMaterial color="#4da3ff" emissive="#4da3ff" emissiveIntensity={1} />
      </mesh>
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/* 6 — CONTACT: pulsing AI core                                               */
/* -------------------------------------------------------------------------- */

function AICore({ speed }: { speed: number }) {
  const shell = useRef<THREE.Mesh>(null);
  const rings = useRef<(THREE.Mesh | null)[]>([]);

  useFrame((state, dt) => {
    if (hidden(shell.current)) return;
    const t = state.clock.elapsedTime * speed;
    if (shell.current) {
      shell.current.rotation.y += dt * 0.4 * speed;
      shell.current.rotation.x += dt * 0.15 * speed;
    }
    rings.current.forEach((m, i) => {
      if (!m) return;
      const f = (t * 0.35 + i / 3) % 1;
      m.scale.setScalar(1 + f * 1.8);
      (m.material as THREE.MeshBasicMaterial).opacity = 0.7 * (1 - f);
    });
  });

  return (
    <group>
      <mesh>
        <sphereGeometry args={[0.85, 32, 32]} />
        <meshStandardMaterial color="#ffc300" emissive="#ffc300" emissiveIntensity={0.9} roughness={0.4} />
      </mesh>
      <mesh ref={shell}>
        <icosahedronGeometry args={[1.35, 1]} />
        <meshBasicMaterial color="#ffd60a" wireframe transparent opacity={0.5} />
      </mesh>
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          ref={(el) => {
            rings.current[i] = el;
          }}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <torusGeometry args={[1.6, 0.012, 8, 120]} />
          <meshBasicMaterial color="#4da3ff" transparent opacity={0.6} />
        </mesh>
      ))}
    </group>
  );
}

/* -------------------------------------------------------------------------- */

export default function Scene({ section, pointer, mobile, reducedMotion }: SceneProps) {
  const speed = reducedMotion ? 0.15 : 1;
  const slot = { section, mobile };

  return (
    <Canvas
      dpr={[1, mobile ? 1.5 : 1.75]}
      camera={{ position: [0, 0, 9], fov: 50 }}
      gl={{ antialias: !mobile, alpha: true, powerPreference: "high-performance" }}
      style={{ position: "fixed", inset: 0, zIndex: 1, pointerEvents: "none" }}
    >
      <ambientLight intensity={0.5} />
      <pointLight position={[4, 3, 4]} color="#ffc300" intensity={60} />
      <pointLight position={[-5, -2, 3]} color="#4da3ff" intensity={50} />
      <CameraRig pointer={pointer} />
      <DataDust count={mobile ? 350 : 900} speed={speed} />

      <Slot index={0} x={2.4} scale={0.95} {...slot}>
        <HeroNetwork speed={speed} pointer={pointer} mobile={mobile} />
      </Slot>
      <Slot index={1} x={5.4} scale={0.75} {...slot}>
        <EmbeddingSpace speed={speed} />
      </Slot>
      <Slot index={2} x={-5.4} scale={0.8} {...slot}>
        <LossLandscape speed={speed} />
      </Slot>
      <Slot index={3} x={5.4} scale={0.8} {...slot}>
        <AttentionMatrix speed={speed} />
      </Slot>
      <Slot index={4} x={0} scale={1.3} {...slot}>
        <TokenRain count={mobile ? 260 : 650} speed={speed} />
      </Slot>
      <Slot index={5} x={4.7} y={-0.5} scale={0.62} {...slot}>
        <TrainingCurve speed={speed} />
      </Slot>
      <Slot index={6} x={5.2} scale={0.9} {...slot}>
        <AICore speed={speed} />
      </Slot>
    </Canvas>
  );
}
