'use client';

import { Suspense, useEffect, useMemo, useRef, type MutableRefObject, Component, type ReactNode } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, useGLTF } from '@react-three/drei';
import { Bloom, EffectComposer, Noise } from '@react-three/postprocessing';
import * as T from 'three';
import { clinic } from '../lib/clinic';

export type Rig = { progress: number; pointerX: number; pointerY: number };

const vertex = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.999, 1.0);
  }
`;
const fragment = `
  varying vec2 vUv;
  uniform float time;
  uniform float mobile;
  void main() {
    vec2 p = vUv - vec2(0.68, 0.5);
    float glow = exp(-5.8 * dot(p * vec2(1.0, 1.36), p * vec2(1.0, 1.36)));
    float wave = sin(13.0 * p.x + 11.0 * p.y + 1.3 * sin(10.0 * p.y - time));
    float crossing = sin(16.0 * p.x - 9.0 * p.y + 1.4 * sin(p.x * 12.0));
    float caustic = pow(max(0.0, wave * crossing), 7.0) * glow * (1.0 - 0.68 * mobile);
    vec3 color = vec3(0.017, 0.022, 0.030) + glow * vec3(0.037, 0.038, 0.044);
    color += caustic * vec3(0.039, 0.027, 0.015);
    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`;

function CausticField({ compact, reduced }: { compact: boolean; reduced: boolean }) {
  const uniforms = useMemo(() => ({ time: { value: 0 }, mobile: { value: compact ? 1 : 0 } }), [compact]);
  useFrame((state) => { uniforms.time.value = reduced ? 0 : state.clock.elapsedTime * 0.18; });
  return <mesh frustumCulled={false} renderOrder={-100}>
    <planeGeometry args={[2, 2]} />
    <shaderMaterial uniforms={uniforms} vertexShader={vertex} fragmentShader={fragment} depthWrite={false} depthTest={false} toneMapped={false} />
  </mesh>;
}

function Porcelain({ compact, opacity = 1 }: { compact: boolean; opacity?: number }) {
  return <meshPhysicalMaterial color="#eee5d5" roughness={0.22} metalness={0.03} clearcoat={0.74}
    clearcoatRoughness={0.18} transmission={compact ? 0 : 0.12} thickness={compact ? 0 : 0.55}
    attenuationColor="#e8c79d" attenuationDistance={2.5} ior={1.46}
    transparent={opacity < 1} opacity={opacity} />;
}

function titaniumGeometry() {
  const profile = [
    [0, -0.96], [0.14, -0.94], [0.24, -0.86], [0.29, -0.77], [0.34, -0.32],
    [0.39, 0.24], [0.45, 0.37], [0.45, 0.48], [0.38, 0.56], [0, 0.56],
  ].map(([x, y]) => new T.Vector2(x, y));
  return new T.LatheGeometry(profile, 64);
}

class ThreadCurve extends T.Curve<T.Vector3> {
  constructor() { super(); }

  getPoint(t: number, target = new T.Vector3()) {
    const angle = t * Math.PI * 14;
    const radius = 0.26 + t * 0.142;
    return target.set(Math.cos(angle) * radius, -0.81 + 1.14 * t, Math.sin(angle) * radius);
  }
}

function crownGeometry(compact: boolean) {
  const geometry = new T.SphereGeometry(1, compact ? 32 : 64, compact ? 22 : 48);
  const points = geometry.attributes.position;
  for (let index = 0; index < points.count; index++) {
    const x = points.getX(index), y = points.getY(index), z = points.getZ(index);
    const width = 0.78 + 0.13 * y;
    const cusp = y > 0 ? Math.abs(x * z) * 0.64 * y : 0;
    points.setXYZ(index, width * x, 0.62 * y + cusp, width * z * 0.9);
  }
  geometry.computeVertexNormals();
  return geometry;
}

function Model({ path }: { path: string }) {
  const { scene } = useGLTF(path, 'https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
  const clone = useMemo(() => scene.clone(true), [scene]);
  return <primitive object={clone} dispose={null} />;
}

class ModelBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

function Implant({ compact, crown }: { compact: boolean; crown: MutableRefObject<T.Group | null> }) {
  const ceramic = useMemo(() => crownGeometry(compact), [compact]);
  const body = useMemo(titaniumGeometry, []);
  const thread = useMemo(() => new T.TubeGeometry(new ThreadCurve(), compact ? 110 : 210, 0.039, compact ? 6 : 10), [compact]);
  useEffect(() => () => { ceramic.dispose(); body.dispose(); thread.dispose(); }, [ceramic, body, thread]);

  const procedural = <>
    <group ref={crown} position={[0, 0.67, 0]}>
      <mesh geometry={ceramic}><Porcelain compact={compact} /></mesh>
      <mesh rotation-x={Math.PI / 2} position-y={-0.47}>
        <torusGeometry args={[0.346, 0.035, 10, 64]} />
        <meshStandardMaterial color="#c8a97e" metalness={0.83} roughness={0.28} />
      </mesh>
    </group>
    <group position-y={-0.51}>
      <mesh geometry={body}><meshStandardMaterial color="#a6a8ab" metalness={0.91} roughness={0.35} /></mesh>
      <mesh geometry={thread}><meshStandardMaterial color="#d9d2c7" metalness={0.87} roughness={0.25} /></mesh>
      <mesh rotation-x={Math.PI / 2} position-y={0.475}>
        <torusGeometry args={[0.444, 0.024, 12, 64]} />
        <meshStandardMaterial color="#c8a97e" metalness={0.82} roughness={0.2} />
      </mesh>
    </group>
  </>;
  return clinic.model ? <ModelBoundary fallback={procedural}><Suspense fallback={procedural}><Model path={clinic.model} /></Suspense></ModelBoundary> : procedural;
}

function Aligner({ compact, shell }: { compact: boolean; shell: MutableRefObject<T.Group | null> }) {
  const geometry = useMemo(() => crownGeometry(compact), [compact]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  const order = [-3, -2, -1, 0, 1, 2, 3];
  return <>
    <group rotation-x={0.26} position-y={-0.14}>
      {order.map((index) => <mesh key={index} geometry={geometry} position={[index * 0.32, 0, (index * index) * -0.089]} rotation-y={index * -0.17} scale={[0.25, 0.34, 0.27]}><Porcelain compact={compact} /></mesh>)}
      <group ref={shell}>
        {order.map((index) => <mesh key={index} geometry={geometry} position={[index * 0.32, 0.17, (index * index) * -0.089]} rotation-y={index * -0.17} scale={[0.28, 0.47, 0.30]}>
          <meshPhysicalMaterial color="#e2eff9" roughness={0.1} clearcoat={1} transmission={compact ? 0 : 0.45} thickness={0.08} transparent opacity={0.55} depthWrite={false} />
        </mesh>)}
      </group>
    </group>
  </>;
}

function Orbit({ compact }: { compact: boolean }) {
  return <>
    <mesh scale={[0.82, 1.25, 0.42]}><sphereGeometry args={[0.75, 40, 26]} /><Porcelain compact={compact} /></mesh>
    {[0, 1, 2].map((index) => <mesh key={index} rotation={[0.45 + index * 0.45, index * 1.2, -0.45]} scale={[1, 1.19, 1]}>
      <torusGeometry args={[0.94 + 0.08 * index, 0.025, 8, compact ? 56 : 100]} />
      <meshStandardMaterial color="#c8a97e" metalness={0.85} roughness={0.26} />
    </mesh>)}
  </>;
}

function Sculptures({ rig, compact, reduced }: { rig: MutableRefObject<Rig>; compact: boolean; reduced: boolean }) {
  const root = useRef<T.Group | null>(null);
  const implant = useRef<T.Group | null>(null);
  const aligner = useRef<T.Group | null>(null);
  const orbit = useRef<T.Group | null>(null);
  const crown = useRef<T.Group | null>(null);
  const alignerShell = useRef<T.Group | null>(null);
  const elapsed = useRef(0);
  const p = useRef(0);
  const { viewport, invalidate } = useThree();
  useEffect(() => { if (reduced) invalidate(); }, [invalidate, reduced, viewport]);

  useFrame((state, delta) => {
    if (!root.current || !implant.current || !aligner.current || !orbit.current) return;
    const ease = T.MathUtils.smoothstep;
    p.current = reduced ? 0 : T.MathUtils.damp(p.current, rig.current.progress, 7, delta);
    const value = p.current;
    elapsed.current += delta;
    const settle = reduced ? 1 : ease(elapsed.current, 0, 1.15);
    const first = ease(value, 0.35, 0.46);
    const second = ease(value, 0.61, 0.73);
    const x = compact ? 0.62 : Math.min(viewport.width * 0.27, 2.5);
    root.current.position.set(x + (reduced ? 0 : rig.current.pointerX * 0.1), (compact ? -0.29 : -0.04) + (reduced ? 0 : Math.sin(state.clock.elapsedTime * 0.52) * 0.035 + rig.current.pointerY * 0.08), 0);
    root.current.scale.setScalar((compact ? 0.85 : 1.17) * (0.85 + 0.15 * settle));
    root.current.rotation.set(0.12 + value * 0.25, -0.42 + value * 1.75, -0.21 + value * 0.32);
    implant.current.scale.setScalar(1 - first);
    aligner.current.scale.setScalar((first - second) * 1.32);
    orbit.current.scale.setScalar(second);
    implant.current.visible = first < 0.999;
    aligner.current.visible = first - second > 0.001;
    orbit.current.visible = second > 0.001;
    if (crown.current) crown.current.position.y = 0.67 + 0.6 * ease(value, 0.06, 0.31);
    if (alignerShell.current) alignerShell.current.position.y = 0.35 * ease(value, 0.42, 0.6);
    state.camera.position.z = 7.6 - 0.65 * ease(value, 0, 0.85) + (1 - settle) * 0.45;
    state.camera.updateMatrixWorld();
  });

  return <group ref={root}>
    <group ref={implant}><Implant compact={compact} crown={crown} /></group>
    <group ref={aligner} visible={false}><Aligner compact={compact} shell={alignerShell} /></group>
    <group ref={orbit} visible={false}><Orbit compact={compact} /></group>
  </group>;
}

function ContextWatcher({ onError, onReady }: { onError: () => void; onReady: () => void }) {
  const { gl } = useThree();
  const announced = useRef(false);
  useFrame(() => {
    if (!announced.current) {
      announced.current = true;
      onReady();
    }
  });
  useEffect(() => {
    const canvas = gl.domElement;
    canvas.addEventListener('webglcontextlost', onError);
    return () => canvas.removeEventListener('webglcontextlost', onError);
  }, [gl, onError]);
  return null;
}

export default function Scene({ rig, compact, reduced, active, onCreated, onReady, onError }: {
  rig: MutableRefObject<Rig>; compact: boolean; reduced: boolean; active: boolean;
  onCreated: () => void; onReady: () => void; onError: () => void;
}) {
  return <Canvas camera={{ position: [0, 0, 7.6], fov: 38, near: 0.1, far: 50 }}
    dpr={compact ? [1, 1.35] : [1, 2]} frameloop={active && !reduced ? 'always' : 'demand'}
    gl={{ antialias: compact ? false : true, powerPreference: 'high-performance', alpha: false }}
    onCreated={onCreated} fallback={<span className="scene-fallback-indicator" />}>
    <CausticField compact={compact} reduced={reduced} />
    <ambientLight intensity={0.53} />
    <directionalLight position={[-4, 5, 5]} intensity={2.3} color="#fff1d9" />
    <directionalLight position={[5, 2, -4]} intensity={3} color="#c1d5f4" />
    <Environment resolution={compact ? 64 : 128}>
      <Lightformer intensity={3.2} color="#fff2e0" position={[-3, 4, 3]} target={[0, 0, 0]} scale={[4, 5, 1]} />
      <Lightformer intensity={2.7} color="#dbe8ff" position={[5, 2, -3]} target={[0, 0, 0]} scale={[2, 6, 1]} />
      <Lightformer intensity={1.9} color="#e3ab6b" position={[0, -3, 0]} rotation-x={-Math.PI / 2} scale={[6, 4, 1]} />
    </Environment>
    <Sculptures rig={rig} compact={compact} reduced={reduced} />
    {!compact && !reduced && <EffectComposer multisampling={0}>
      <Bloom intensity={0.3} luminanceThreshold={0.78} luminanceSmoothing={0.3} mipmapBlur />
      <Noise opacity={0.028} />
    </EffectComposer>}
    <ContextWatcher onReady={onReady} onError={onError} />
  </Canvas>;
}
