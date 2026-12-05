import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

/**
 * Stylised 3D character (built from primitives, no external model).
 * - arms cross / relax with a spring when `crossed.current` changes
 * - head and eyes follow the pointer, blinking, breathing
 */

const UP = new THREE.Vector3(0, 1, 0);
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

const SKIN = "#b97a52";
const SKIN_DARK = "#a56a43";
const BLAZER = "#1c2438";
const BLAZER_LIGHT = "#2a3550";
const HAIR = "#1a0f0c";

// arm poses: shoulder, elbow, wrist  (right arm; the left arm is mirrored in x)
const SHOULDER = V(0.62, 0.74, 0);
const RELAXED = { e: V(0.7, -0.06, 0.12), w: V(0.64, -1.05, 0.24) };
// crossed: the right forearm goes across the chest under the left one
const CROSS_R = { e: V(0.62, 0.1, 0.52), w: V(-0.38, 0.34, 0.58) };
const CROSS_L = { e: V(-0.62, 0.1, 0.58), w: V(0.4, 0.3, 0.84) };

function segProps(a: THREE.Vector3, b: THREE.Vector3) {
  const d = new THREE.Vector3().subVectors(b, a);
  const len = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(UP, d.clone().normalize());
  const p = a.clone().addScaledVector(d, 0.5);
  return { position: p.toArray() as [number, number, number], quaternion: q, scale: [1, len, 1] as [number, number, number] };
}

function setSeg(m: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3, tmp: THREE.Vector3) {
  tmp.subVectors(b, a);
  const len = tmp.length();
  m.position.copy(a).addScaledVector(tmp, 0.5);
  m.quaternion.setFromUnitVectors(UP, tmp.normalize());
  m.scale.set(1, len, 1);
}

type Shared = { pose: { v: number }; look: { x: number; y: number } };

function Arm({ side, shared }: { side: 1 | -1; shared: Shared }) {
  const upper = useRef<THREE.Mesh>(null!);
  const fore = useRef<THREE.Mesh>(null!);
  const elbow = useRef<THREE.Mesh>(null!);
  const hand = useRef<THREE.Mesh>(null!);
  const cuff = useRef<THREE.Mesh>(null!);

  const k = useMemo(() => {
    const crossed = side === 1 ? CROSS_R : CROSS_L;
    const mirror = (v: THREE.Vector3) => V(v.x * side, v.y, v.z);
    return {
      s: mirror(SHOULDER),
      re: mirror(RELAXED.e),
      rw: mirror(RELAXED.w),
      ce: crossed.e,
      cw: crossed.w,
      e: new THREE.Vector3(),
      w: new THREE.Vector3(),
      dir: new THREE.Vector3(),
      tmp: new THREE.Vector3(),
    };
  }, [side]);

  useFrame(() => {
    const t = shared.pose.v;
    k.e.lerpVectors(k.re, k.ce, t);
    k.w.lerpVectors(k.rw, k.cw, t);
    // lift the elbow slightly while moving so the cross reads as an action
    k.e.y += Math.sin(Math.min(Math.max(t, 0), 1) * Math.PI) * 0.1;
    setSeg(upper.current, k.s, k.e, k.tmp);
    setSeg(fore.current, k.e, k.w, k.tmp);
    elbow.current.position.copy(k.e);
    k.dir.subVectors(k.w, k.e).normalize();
    cuff.current.position.copy(k.w).addScaledVector(k.dir, -0.02);
    cuff.current.quaternion.setFromUnitVectors(UP, k.dir);
    hand.current.position.copy(k.w).addScaledVector(k.dir, 0.1);
    hand.current.quaternion.setFromUnitVectors(UP, k.dir);
  });

  return (
    <group>
      <mesh ref={upper}>
        <cylinderGeometry args={[0.115, 0.105, 1, 24]} />
        <meshStandardMaterial color={BLAZER} roughness={0.62} />
      </mesh>
      <mesh ref={elbow}>
        <sphereGeometry args={[0.108, 24, 24]} />
        <meshStandardMaterial color={BLAZER} roughness={0.62} />
      </mesh>
      <mesh ref={fore}>
        <cylinderGeometry args={[0.1, 0.088, 1, 24]} />
        <meshStandardMaterial color={BLAZER} roughness={0.62} />
      </mesh>
      <mesh ref={cuff}>
        <cylinderGeometry args={[0.092, 0.092, 0.05, 24]} />
        <meshStandardMaterial color="#f4f4f8" roughness={0.5} />
      </mesh>
      <mesh ref={hand} scale={[0.082, 0.125, 0.052]}>
        <sphereGeometry args={[1, 24, 24]} />
        <meshStandardMaterial color={SKIN} roughness={0.55} />
      </mesh>
    </group>
  );
}

function Eye({ x, shared }: { x: number; shared: Shared }) {
  const iris = useRef<THREE.Group>(null!);
  useFrame(() => {
    iris.current.position.x = shared.look.x * 0.018;
    iris.current.position.y = shared.look.y * 0.014;
  });
  return (
    <group position={[x, 0, 0.342]}>
      <mesh scale={[1, 1.05, 0.55]}>
        <sphereGeometry args={[0.062, 24, 24]} />
        <meshStandardMaterial color="#fbfbff" roughness={0.3} />
      </mesh>
      <group ref={iris} position={[0, 0, 0.022]}>
        <mesh scale={[1, 1, 0.5]}>
          <sphereGeometry args={[0.04, 20, 20]} />
          <meshStandardMaterial color="#2a1710" roughness={0.25} />
        </mesh>
        <mesh position={[0.012, 0.014, 0.022]}>
          <sphereGeometry args={[0.009, 10, 10]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      </group>
    </group>
  );
}

function Character({ crossed }: { crossed: { current: boolean } }) {
  const root = useRef<THREE.Group>(null!);
  const head = useRef<THREE.Group>(null!);
  const torso = useRef<THREE.Group>(null!);
  const eyes = useRef<THREE.Group>(null!);
  const vel = useRef(0);
  const shared = useMemo<Shared>(() => ({ pose: { v: 0 }, look: { x: 0, y: 0 } }), []);
  const mouse = useRef({ x: 0, y: 0 });
  const blink = useRef({ next: 2.5, t: -1 });

  // pointer anywhere on the page, relative to the canvas
  const gl = useMemo(() => ({ el: null as HTMLElement | null }), []);
  useFrame((state) => {
    gl.el = state.gl.domElement;
  });
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (!gl.el) return;
      const r = gl.el.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height * 0.3;
      mouse.current.x = THREE.MathUtils.clamp((e.clientX - cx) / (window.innerWidth * 0.45), -1, 1);
      mouse.current.y = THREE.MathUtils.clamp((e.clientY - cy) / (window.innerHeight * 0.55), -1, 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [gl]);

  useFrame((state, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05);
    const time = state.clock.elapsedTime;

    // spring for the arm pose (slight overshoot = feels alive)
    const target = crossed.current ? 1 : 0;
    vel.current += ((target - shared.pose.v) * 110 - vel.current * 12) * dt;
    shared.pose.v += vel.current * dt;

    // look-at smoothing
    shared.look.x += (mouse.current.x - shared.look.x) * (1 - Math.exp(-dt * 6));
    shared.look.y += (mouse.current.y - shared.look.y) * (1 - Math.exp(-dt * 6));

    head.current.rotation.y = shared.look.x * 0.55;
    head.current.rotation.x = shared.look.y * 0.22 + Math.sin(time * 1.3) * 0.012;
    head.current.rotation.z = -shared.look.x * 0.05 + (crossed.current ? 0.04 : 0);
    root.current.rotation.y = shared.look.x * 0.22 + Math.sin(time * 0.7) * 0.025;
    root.current.position.y = Math.sin(time * 1.6) * 0.012;
    torso.current.scale.set(1, 1 + Math.sin(time * 1.9) * 0.006, 1);

    // blink
    const b = blink.current;
    if (time > b.next && b.t < 0) b.t = 0;
    if (b.t >= 0) {
      b.t += dt;
      const k = b.t < 0.07 ? 1 - b.t / 0.07 : b.t < 0.14 ? (b.t - 0.07) / 0.07 : 1;
      eyes.current.scale.y = Math.max(0.08, k);
      if (b.t > 0.14) {
        b.t = -1;
        b.next = time + 2.2 + Math.random() * 3;
        eyes.current.scale.y = 1;
      }
    }
  });

  const lockL = useMemo(() => segProps(V(-0.35, 1.44, 0.05), V(-0.38, 0.5, 0.24)), []);
  const lockR = useMemo(() => segProps(V(0.35, 1.44, 0.05), V(0.38, 0.5, 0.24)), []);

  return (
    <group ref={root} position={[0, 0, 0]}>
      {/* torso: blazer */}
      <group ref={torso}>
        <mesh position={[0, -0.4, 0]} scale={[1, 1, 0.62]}>
          <capsuleGeometry args={[0.58, 1.6, 12, 32]} />
          <meshStandardMaterial color={BLAZER} roughness={0.62} />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.6, 0.76, 0]}>
            <sphereGeometry args={[0.2, 24, 24]} />
            <meshStandardMaterial color={BLAZER} roughness={0.62} />
          </mesh>
        ))}
        {/* white shirt V + lapels */}
        <mesh position={[0, 0, 0.372]}>
          <shapeGeometry
            args={[
              (() => {
                const s = new THREE.Shape();
                s.moveTo(-0.2, 1.0);
                s.lineTo(0.2, 1.0);
                s.lineTo(0, 0.3);
                s.closePath();
                return s;
              })(),
            ]}
          />
          <meshStandardMaterial color="#f6f6fb" roughness={0.5} side={THREE.DoubleSide} />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[0, 0, 0.376]}>
            <shapeGeometry
              args={[
                (() => {
                  const sh = new THREE.Shape();
                  sh.moveTo(s * 0.2, 1.0);
                  sh.lineTo(s * 0.4, 0.92);
                  sh.lineTo(s * 0.1, 0.28);
                  sh.lineTo(0, 0.3);
                  sh.closePath();
                  return sh;
                })(),
              ]}
            />
            <meshStandardMaterial color={BLAZER_LIGHT} roughness={0.6} side={THREE.DoubleSide} />
          </mesh>
        ))}
        <mesh position={[0, 0.3, 0.378]}>
          <sphereGeometry args={[0.03, 12, 12]} />
          <meshStandardMaterial color="#ffc300" metalness={0.8} roughness={0.25} />
        </mesh>
      </group>

      {/* neck */}
      <mesh position={[0, 1.06, 0]}>
        <cylinderGeometry args={[0.125, 0.14, 0.3, 24]} />
        <meshStandardMaterial color={SKIN_DARK} roughness={0.6} />
      </mesh>

      <Arm side={1} shared={shared} />
      <Arm side={-1} shared={shared} />

      {/* head */}
      <group ref={head} position={[0, 1.0, 0]}>
        <group position={[0, 0.55, 0]}>
          <mesh scale={[1, 1.1, 1]}>
            <sphereGeometry args={[0.4, 48, 48]} />
            <meshStandardMaterial color={SKIN} roughness={0.52} />
          </mesh>
          {/* hair */}
          <mesh position={[0, 0.02, -0.08]} scale={[1.13, 1.26, 1.04]}>
            <sphereGeometry args={[0.4, 48, 48]} />
            <meshStandardMaterial color={HAIR} roughness={0.35} metalness={0.15} />
          </mesh>
          <mesh position={[0, 0.5, -0.1]}>
            <sphereGeometry args={[0.13, 24, 24]} />
            <meshStandardMaterial color={HAIR} roughness={0.35} metalness={0.15} />
          </mesh>
          {/* brows */}
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.15, 0.2, 0.355]} rotation={[0, 0, Math.PI / 2 + s * 0.1]}>
              <capsuleGeometry args={[0.014, 0.1, 6, 12]} />
              <meshStandardMaterial color={HAIR} roughness={0.5} />
            </mesh>
          ))}
          <group ref={eyes} position={[0, 0.048, 0]}>
            <Eye x={-0.15} shared={shared} />
            <Eye x={0.15} shared={shared} />
          </group>
          {/* nose, cheeks, smile */}
          <mesh position={[0, -0.04, 0.382]}>
            <sphereGeometry args={[0.04, 16, 16]} />
            <meshStandardMaterial color={SKIN_DARK} roughness={0.5} />
          </mesh>
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.22, -0.06, 0.3]} scale={[1, 0.7, 0.4]}>
              <sphereGeometry args={[0.07, 16, 16]} />
              <meshStandardMaterial color="#e0806f" transparent opacity={0.45} roughness={0.8} />
            </mesh>
          ))}
          <mesh position={[0, -0.145, 0.378]} rotation={[0, 0, Math.PI]}>
            <torusGeometry args={[0.07, 0.012, 10, 28, Math.PI * 0.9]} />
            <meshStandardMaterial color="#d9576b" roughness={0.4} />
          </mesh>
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.4, -0.08, 0.03]}>
              <sphereGeometry args={[0.032, 14, 14]} />
              <meshStandardMaterial color="#f5f1ea" roughness={0.2} metalness={0.2} />
            </mesh>
          ))}
        </group>
      </group>

      {/* long hair falling over the shoulders (does not rotate with the head) */}
      {[lockL, lockR].map((l, i) => (
        <group key={i}>
          <mesh position={l.position} quaternion={l.quaternion} scale={l.scale}>
            <cylinderGeometry args={[0.1, 0.075, 1, 20]} />
            <meshStandardMaterial color={HAIR} roughness={0.35} metalness={0.15} />
          </mesh>
          <mesh position={i === 0 ? [-0.38, 0.5, 0.24] : [0.38, 0.5, 0.24]}>
            <sphereGeometry args={[0.075, 20, 20]} />
            <meshStandardMaterial color={HAIR} roughness={0.35} metalness={0.15} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export default function Avatar({ crossed, active }: { crossed: { current: boolean }; active: boolean }) {
  return (
    <Canvas
      dpr={[1, 2]}
      frameloop={active ? "always" : "never"}
      camera={{ position: [0, 0.75, 5.2], fov: 30 }}
      onCreated={({ camera }) => camera.lookAt(0, 0.75, 0)}
      gl={{ alpha: true, antialias: true }}
      style={{ background: "transparent" }}
    >
      <ambientLight intensity={0.75} />
      <directionalLight position={[2, 3, 4]} intensity={2.4} color="#fff3e0" />
      <directionalLight position={[-3, 2, -2]} intensity={3} color="#ffc300" />
      <directionalLight position={[3, 1, -2]} intensity={1.6} color="#4da3ff" />
      <Character crossed={crossed} />
    </Canvas>
  );
}
