import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

const pearl = '#dedaff';
const ink = '#161222';
const hide = '#292537';
const trim = '#ae8cff';
const steel = '#a9a5c3';
const ice = '#77faff';
function Finish({ color, shine = false, lit = false }) {
  return lit ? <meshBasicMaterial color={color} toneMapped={false} /> : <meshStandardMaterial color={color} roughness={shine ? 0.22 : 0.41} metalness={shine ? 0.36 : 0.12} />;
}
function Oval({ at, size, color, rot, shine, lit }) {
  return (
    <mesh position={at} rotation={rot} scale={size}>
      <sphereGeometry args={[1, 28, 20]} />
      <Finish color={color} shine={shine} lit={lit} />
    </mesh>
  );
}
function Block({ at, size, color, rot, r = 0.08, shine, lit }) {
  return (
    <RoundedBox position={at} rotation={rot} args={size} radius={Math.min(r, Math.min(...size) * 0.48)} smoothness={2}>
      <Finish color={color} shine={shine} lit={lit} />
    </RoundedBox>
  );
}
function Ring({ at, r, t, color, rot }) {
  return (
    <mesh position={at} rotation={rot}>
      <torusGeometry args={[r, t, 10, 56]} />
      <Finish color={color} shine />
    </mesh>
  );
}
const sides = [-1, 1];
function Head({ eyes }) {
  return (
    <>
      <Block at={[0, 0, 0]} size={[2.08, 1.55, 1.43]} r={0.55} color={pearl} shine />
      <Block at={[0, -0.04, 0.38]} size={[1.98, 1.32, 0.79]} r={0.38} color="#0b0920" shine />
      {sides.map((s) => (
        <group key={s}>
          <Oval at={[s * 1.04, -0.03, 0]} size={[0.21, 0.41, 0.39]} color={ink} shine />
          <Oval at={[s * 1.15, -0.03, 0]} size={[0.15, 0.33, 0.32]} color={trim} shine />
          <Ring at={[s * 1.28, -0.03, 0]} rot={[0, Math.PI / 2, 0]} r={0.18} t={0.025} color={ice} />
          <Ring at={[s * 0.44, 0.01, 0.805]} r={0.36} t={0.025} color="#b5a7e2" />
          <Block at={[s * 0.88, 0.06, 0.66]} size={[0.07, 0.06, 0.38]} color={steel} />
          <Oval at={[s * 0.62, -0.255, 0.788]} size={[0.105, 0.024, 0.012]} color="#ff99ce" lit />
        </group>
      ))}
      <Block at={[0, 0.04, 0.807]} size={[0.16, 0.035, 0.036]} color={steel} />
      <group ref={eyes} position={[0, 0.02, 0.79]}>
        {sides.map((s) => (
          <group key={s} position={[s * 0.43, 0, 0]}>
            <Oval at={[0, 0, 0]} size={[0.082, 0.16, 0.024]} color={ice} lit />
            <Oval at={[-0.023, 0.07, 0.022]} size={[0.029, 0.037, 0.01]} color="white" lit />
          </group>
        ))}
      </group>
      <mesh rotation={[0, 0, Math.PI]} position={[0, -0.16, 0.793]}>
        <torusGeometry args={[0.105, 0.017, 10, 28, Math.PI]} />
        <meshBasicMaterial color={ice} />
      </mesh>

      <Oval at={[0, 0.66, 0.03]} size={[1.01, 0.36, 0.71]} color={ink} shine />
      {[-0.78, -0.53, -0.22, 0.12, 0.45, 0.72].map((x, i) => (
        <Oval key={x} at={[x, 0.73 + 0.11 * Math.cos(x * 3), 0.48]} size={[0.27, 0.37 + 0.07 * Math.sin(i * 2), 0.3]} rot={[0.2, 0, -0.72 + x * 0.45]} color={i % 2 ? '#211c33' : '#191628'} shine />
      ))}
      <Oval at={[-0.67, 0.52, 0.65]} size={[0.17, 0.38, 0.13]} rot={[0, 0, -0.55]} color={ink} shine />
      <Oval at={[0.16, 1.07, 0.12]} size={[0.12, 0.31, 0.16]} rot={[0, 0, -0.86]} color={hide} shine />
    </>
  );
}
function Arm({ side: s, wrist }) {
  return (
    <group position={[s * 0.65, 0.29, 0]} rotation={[0, 0, s > 0 ? 1.19 : -0.2]}>
      <Block at={[0, -0.27, 0]} size={[0.43, 0.69, 0.49]} color={hide} r={0.19} shine />
      <group position={[0, -0.54, 0]} rotation={[s > 0 ? -0.27 : 0, 0, s > 0 ? 1.93 : 0]} ref={wrist}>
        <Block at={[0, -0.2, 0]} size={[0.4, 0.54, 0.45]} color={ink} r={0.15} shine />
        <Block at={[0, -0.44, 0]} size={[0.4, 0.11, 0.44]} color={trim} />
        <Block at={[0, -0.63, 0]} size={[0.35, 0.33, 0.24]} color={pearl} r={0.1} />
        {[-1, 0, 1].map((i) => (
          <Block key={i} at={[i * 0.125, -0.82, 0]} size={[0.107, 0.28 - Math.abs(i) * 0.045, 0.16]} rot={[0, 0, i * 0.1]} color={pearl} />
        ))}
        <Oval at={[s * 0.2, -0.62, 0.05]} size={[0.085, 0.15, 0.09]} rot={[0, 0, s * 0.7]} color={pearl} />
      </group>
    </group>
  );
}
// Keep the rig local. A future skinned GLB can replace Character inside the same stage.
function Character({ progress, aim }) {
  const body = useRef();
  const head = useRef();
  const eyes = useRef();
  const wrist = useRef();
  const camera = useThree((state) => state.camera);
  useEffect(() => {
    aim.current = () =>
      sides.map((side) => {
        const point = eyes.current.localToWorld(new THREE.Vector3(side * 0.43, 0, 0)).project(camera);
        return [(point.x + 1) * 50, (1 - point.y) * 50];
      });
    return () => {
      aim.current = null;
    };
  }, [aim, camera]);
  useFrame(({ clock, pointer }) => {
    const t = clock.elapsedTime;
    const k = progress.current;
    body.current.scale.y = 1 + 0.009 * Math.sin(t * 1.65);
    body.current.position.y = -0.1 + 0.045 * Math.sin(t * 1.65) + k * 0.15;
    body.current.rotation.y = 0.12 + pointer.x * 0.13 + Math.sin(t * 0.65) * 0.045 - k * 0.42;
    head.current.rotation.set(-0.04 - pointer.y * 0.09 + 0.035 * Math.sin(t * 1.4), 0.09 + pointer.x * 0.16, 0.055 + 0.045 * Math.sin(t));
    eyes.current.scale.y = 1 - 0.95 * Math.exp(-(((t % 3.9) - 2.6) ** 2) / 0.004);
    wrist.current.rotation.z = 1.47 + 0.29 * Math.sin(t * 5) * Math.max(0, Math.cos(t * 0.63));
  });
  return (
    <group ref={body}>
      <group position={[0, 1.23, 0]} ref={head}>
        <Head eyes={eyes} />
      </group>
      <Block at={[0, -0.08, 0]} size={[1.25, 1.18, 0.78]} color={ink} r={0.26} shine />
      <Block at={[0, 0.04, 0.38]} size={[0.31, 0.92, 0.07]} color="#77728e" />
      <Ring at={[0, 0.48, 0]} r={0.39} t={0.105} color={hide} rot={[Math.PI / 2, 0, 0]} />
      {sides.map((s) => (
        <group key={s}>
          <Block at={[s * 0.321, -0.09, 0.344]} size={[0.57, 1.02, 0.16]} color={hide} r={0.075} shine />
          <Block at={[s * 0.246, 0.26, 0.452]} size={[0.255, 0.66, 0.075]} rot={[0, 0, -s * 0.53]} color="#393349" shine />
          <Block at={[s * 0.38, -0.28, 0.439]} size={[0.22, 0.029, 0.025]} rot={[0, 0, s * 0.38]} color={steel} />
          <Oval at={[s * 0.38, 0.39, 0.5]} size={[0.035, 0.035, 0.015]} color={steel} />
          <Arm side={s} wrist={s > 0 ? wrist : undefined} />
          <group position={[s * 0.34, -0.66, 0]} rotation={[0, 0, s * 0.09]}>
            <Block at={[0, -0.32, 0]} size={[0.5, 0.77, 0.55]} color="#242038" r={0.15} />
            <Block at={[0, -0.72, 0]} size={[0.48, 0.37, 0.52]} color={ink} />
            <Block at={[0, -0.98, 0.11]} size={[0.63, 0.43, 0.86]} r={0.18} color={pearl} shine />
            <Block at={[0, -1.14, 0.11]} size={[0.65, 0.13, 0.88]} color={trim} />
            <Block at={[0, -0.89, 0.49]} size={[0.27, 0.065, 0.04]} color={hide} />
          </group>
        </group>
      ))}
      <Block at={[0, -0.17, 0.44]} size={[0.025, 0.83, 0.025]} color={steel} />
      <Block at={[0, 0.14, 0.46]} size={[0.056, 0.14, 0.04]} color={steel} />
      <Block at={[-0.4, 0.04, 0.444]} size={[0.18, 0.042, 0.024]} color={trim} lit />
    </group>
  );
}
function Ready({ onReady }) {
  const canvas = useThree((state) => state.gl.domElement);
  useEffect(() => {
    const lost = () => onReady(false);
    const restored = () => onReady(true);
    restored();
    canvas.addEventListener('webglcontextlost', lost);
    canvas.addEventListener('webglcontextrestored', restored);
    return () => {
      canvas.removeEventListener('webglcontextlost', lost);
      canvas.removeEventListener('webglcontextrestored', restored);
    };
  }, [canvas, onReady]);
  return null;
}
export default function Robot({ progress, visible, aim }) {
  const [ready, setReady] = useState(false);
  return (
    <div className={ready ? 'model ready' : 'model'} aria-hidden="true">
      <Canvas
        camera={{ position: [0, 0.14, 8], fov: 35 }}
        dpr={[1, window.matchMedia('(max-width: 800px)').matches ? 1.15 : 1.55]}
        frameloop={visible ? 'always' : 'never'}
        gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
        }}
        fallback={null}
      >
        <hemisphereLight intensity={1.65} color="#efeaff" groundColor="#8268c1" />
        <directionalLight position={[-3, 5, 5]} intensity={3.1} color="#fff3ec" />
        <directionalLight position={[4, 1, -2]} intensity={8} color="#f472b6" />
        <directionalLight position={[-4, 2, -3]} intensity={5} color="#22d3ee" />
        <pointLight position={[1, -1.8, 1.5]} intensity={4} color="#8b5cf6" />
        <Character aim={aim} progress={progress} />
        <Ready onReady={setReady} />
      </Canvas>
    </div>
  );
}
