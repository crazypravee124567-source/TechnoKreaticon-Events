import { Suspense, useLayoutEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Line } from '@react-three/drei'
import { MathUtils, Vector3 } from 'three'
import HeroCanvas from '../hero/HeroCanvas'

function SignalGlobe({ input, onReady, rotation }) {
  const group = useRef()
  const { camera } = useThree()
  useLayoutEffect(() => {
    camera.position.set(0, 0, 5)
    camera.fov = 38
    camera.updateProjectionMatrix()
    onReady()
  }, [camera, onReady])
  const arcs = useMemo(() => [0.6, 1, 2].map((length, i) => {
    const start = new Vector3(0.54, 0.22, 0.82).normalize()
    const end = new Vector3(Math.cos(length * 3), Math.sin(i + 1.5), 0.55).normalize()
    return Array.from({ length: 50 }, (_, k) => {
      const t = k / 49
      return start.clone().lerp(end, t).normalize().multiplyScalar(1.025 + 0.4 * Math.sin(Math.PI * t))
    })
  }), [])
  useFrame(({ clock }, dt) => {
    group.current.rotation.y = MathUtils.damp(group.current.rotation.y, input.current.x * 0.5 +
      Math.sin(clock.elapsedTime * 0.45) * 0.3 + MathUtils.degToRad(rotation), 5, dt)
    group.current.rotation.x = input.current.y * 0.2
  })
  return <group ref={group} rotation-z={-0.28}>
    <mesh><sphereGeometry args={[0.99, 48, 40]} /><meshBasicMaterial color="#f7f8fa" /></mesh>
    <mesh><sphereGeometry args={[1, 34, 22]} /><meshBasicMaterial color="#5c6472" transparent opacity={0.25} wireframe /></mesh>
    <points><sphereGeometry args={[1.008, 64, 40]} /><pointsMaterial color="#111112" size={0.014} /></points>
    {arcs.map((arc, i) => <group key={i}>
      <Line points={arc} color="#ff3344" lineWidth={1.6} />
      <mesh position={arc[49]}><sphereGeometry args={[0.04]} /><meshBasicMaterial color="#ff3344" /></mesh>
    </group>)}
    <mesh position={arcs[0][0]}><sphereGeometry args={[0.075]} /><meshBasicMaterial color="#ff3344" /></mesh>
  </group>
}

export default function World({ active, home, onFailure, ...props }) {
  return <Canvas dpr={[1, 1.6]} frameloop={active ? 'always' : 'never'}
    camera={{ fov: 38, near: 0.1, far: 4000, position: [0, 0, 1100] }}
    gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
    onCreated={({ gl }) => gl.domElement.addEventListener('webglcontextlost', onFailure, { once: true })}
    >
    <Suspense fallback={null}>
      {home ? <HeroCanvas {...props} /> : <SignalGlobe {...props} />}
    </Suspense>
  </Canvas>
}
