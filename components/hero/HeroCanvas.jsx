import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useTexture } from '@react-three/drei'
import { Color, MathUtils, SRGBColorSpace, Vector2 } from 'three'
import { gsap } from 'gsap'
import { chapters } from '../../lib/summit'
import { tileLayout, subjectBox } from './composition'

const distance = 1100

// The reference plane is one world unit per CSS pixel. Scale distant layers
// around their projected centres, so the composition survives FOV changes.
function projected(x, y, z, size) {
  const scale = 1 - z / distance
  return [(x - size.width / 2) * scale, (size.height / 2 - y) * scale, z]
}

function Photograph({ tile, texture, motion }) {
  const size = useThree(s => s.size)
  const ref = useRef()
  const base = projected(tile.x * size.width, tile.y * size.height, tile.z, size)
  const width = size.width * tile.w * (1 - tile.z / distance)
  useFrame(({ clock }) => {
    const { x, y } = motion.current
    const t = clock.elapsedTime * 0.68 + tile.z
    const card = ref.current
    card.position.x = base[0] + Math.cos(t) * 3 - 0.12 * x * tile.z
    card.position.y = base[1] + Math.sin(t) * 6 + 0.1 * y * tile.z
    card.rotation.set(0.065 * y, 0.21 * x, -MathUtils.degToRad(tile.angle) + Math.sin(t) * 0.022)
  })
  return <group ref={ref} position={base}>
    <mesh>
      <planeGeometry args={[width, width * texture.image.height / texture.image.width]} />
      <meshStandardMaterial map={texture} roughness={0.83} transparent opacity={tile.z < -180 ? 0.53 : 0.97} toneMapped={false} />
    </mesh>
  </group>
}

// Rounded relief in the head and neck areas gives the portrait a changing
// silhouette under camera movement. The photograph supplies fine surface detail.
const vertex = `
  varying vec2 vUv;
  varying float vHeight;
  uniform vec2 dimensions;
  uniform vec2 origin;
  uniform float portrait;
  uniform vec2 cursor;
  void main() {
    vUv = uv;
    vec3 p = position;
    vec2 q = (uv - vec2(.34, .70)) / vec2(.34,.32);
    float head = pow(max(0.,1. - dot(q,q)), 1.55);
    float body = exp(-23. * pow(abs(uv.x-.44),2.)) * (1.-smoothstep(.11,.57,uv.y));
    float height = head * .10 + body * .05;
    vHeight = height;
    p.z += portrait * height * dimensions.x;
    p.xy -= (p.xy + origin) * p.z/1100.;
    p.xy += portrait * cursor * height * dimensions.x * .17;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p,1.);
  }
`
const fragment = `
  varying vec2 vUv;
  varying float vHeight;
  uniform sampler2D photo;
  uniform vec2 fit;
  uniform vec2 cursor;
  uniform float portrait;
  uniform float time;
  uniform float enter;
  void main() {
    vec2 uv = (vUv - .5) * fit + .5;
    uv.x += sin(uv.y*7. + time) * (1.-enter) * .023;
    vec4 texel = texture2D(photo, uv);
    if(texel.a < .01) discard;
    float light = .6 + cursor.x*.26 + sin(time*.44)*.13;
    float shine = pow(max(0., 1.-abs(vUv.x + vUv.y*.28 - light)), 18.);
    vec3 silver = vec3(.69,.79,1.);
    texel.rgb += silver * shine * vHeight * .75 * portrait;
    gl_FragColor = vec4(texel.rgb, texel.a * enter);
    #include <colorspace_fragment>
  }
`
function Subject({ texture, motion, chapter }) {
  const size = useThree(s => s.size)
  const ref = useRef()
  const box = subjectBox(size.width, size.height, chapter)
  const aspect = (box.width / box.height) / (texture.image.width / texture.image.height)
  const uniforms = useMemo(() => ({
    origin: { value: new Vector2() }, photo: { value: texture }, dimensions: { value: new Vector2() }, portrait: { value: chapter === 0 ? 1 : 0 },
    fit: { value: new Vector2() }, cursor: { value: new Vector2() }, time: { value: 0 }, enter: { value: 1 },
  }), [texture, chapter])
  uniforms.dimensions.value.set(box.width, box.height)
  uniforms.fit.value.set(Math.min(aspect, 1), Math.min(1 / aspect, 1))
  useLayoutEffect(() => {
    if (!chapter) return
    const tween = gsap.fromTo(uniforms.enter, { value: 0 }, { value: 1, duration: 0.58, ease: 'power3.out' })
    return () => tween.kill()
  }, [uniforms, chapter])
  useFrame(({ clock }) => {
    const { x, y } = motion.current
    const mesh = ref.current
    uniforms.cursor.value.set(x, -y)
    uniforms.time.value = clock.elapsedTime
    mesh.rotation.y = x * 0.045 + (1 - uniforms.enter.value) * 0.47
    mesh.rotation.x = -y * 0.018
    mesh.position.x = box.x - size.width / 2 + x * 5
    mesh.position.y = size.height / 2 - box.y + (chapter ? Math.sin(clock.elapsedTime) * 4 : -8)
    uniforms.origin.value.set(mesh.position.x, mesh.position.y)
  })
  return <mesh ref={ref} renderOrder={2}>
    <planeGeometry args={[box.width, box.height, 72, 64]} />
    <shaderMaterial vertexShader={vertex} fragmentShader={fragment} uniforms={uniforms} transparent toneMapped={false} />
  </mesh>
}

function Particles({ motion }) {
  const ref = useRef()
  const { width, height } = useThree(s => s.size)
  const positions = useMemo(() => {
    const points = []
    for (let i = 1; i < 45; i++) points.push(Math.sin(i * 289.87) * width * 0.53, Math.cos(i * 652.1) * height * 0.51, -i * 3)
    return new Float32Array(points)
  }, [width, height])
  useFrame(({ clock }) => {
    ref.current.position.set(motion.current.x * 24, 10 * Math.sin(clock.elapsedTime * 0.4), 0)
  })
  return <points ref={ref}>
    <bufferGeometry><bufferAttribute attach="attributes-position" args={[positions, 3]} /></bufferGeometry>
    <pointsMaterial color={new Color('#8d949f')} size={4.4} transparent opacity={0.48} />
  </points>
}

const sources = Object.fromEntries(['stage', 'vr', 'robotics', 'design', 'hackathon', 'campus'].map(name => [name, '/media/' + name + '.webp']))

export default function HeroCanvas({ chapter, input, onReady }) {
  const { camera, size } = useThree()
  const textures = useTexture(sources)
  const motion = useRef({ x: 0, y: 0 })
  Object.values(textures).forEach(t => { t.colorSpace = SRGBColorSpace })
  useLayoutEffect(() => {
    camera.fov = MathUtils.radToDeg(2 * Math.atan(size.height / (2 * distance)))
    camera.position.set(0, 0, distance)
    camera.rotation.set(0, 0, 0)
    camera.updateProjectionMatrix()
    const id = requestAnimationFrame(onReady)
    return () => cancelAnimationFrame(id)
  }, [size, camera, onReady])
  useFrame((_, dt) => {
    const m = motion.current
    m.x = MathUtils.damp(m.x, input.current.x, 5, dt)
    m.y = MathUtils.damp(m.y, input.current.y, 5, dt)
    const p = Math.min(window.scrollY / size.height, 1)
    camera.position.z = distance - p * p * 490
    camera.position.x = -m.x * 5 + size.width * p * p * 0.115
    camera.position.y = m.y * 3 - p * size.height * 0.12
  })
  return <>
    <ambientLight intensity={1.95} />
    <directionalLight position={[400, 800, 900]} intensity={1.4} />
    <directionalLight position={[-500, -100, 400]} intensity={0.38} color="#ccdfff" />
    {tileLayout(size.width).map(tile =>
      <Photograph key={tile.name} tile={tile} texture={textures[tile.name]} motion={motion} />)}
    <Particles motion={motion} />
    {chapters[chapter].image && <Subject chapter={chapter} texture={textures[chapters[chapter].image]} motion={motion} />}
  </>
}
