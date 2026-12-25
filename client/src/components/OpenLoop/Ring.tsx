import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import {
  BackSide,
  BoxGeometry,
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  type Group,
} from 'three'
import { RADIUS, RING_EMISSIVE, RING_FRAGMENT, RING_VERTEX } from './ringShader'
import type { RingState } from './ringState'

export const FIELD_OF_VIEW = 26
// Turned far enough that both cut faces can be seen.
const LEAN = { x: -0.1, y: -0.62 }

const CUT_STEPS = 8

/** The tube, plus a flat disc for each cut. ringShader explains the attributes. */
function createGrid(along: number, around: number) {
  const positions: number[] = []
  const parts: number[] = []
  const indices: number[] = []

  const addSheet = (
    rows: number,
    part: number,
    point: (row: number) => [along: number, fromCore: number],
  ) => {
    const first = positions.length / 3
    for (let i = 0; i <= rows; i++) {
      const [u, fromCore] = point(i / rows)
      for (let j = 0; j <= around; j++) {
        positions.push(u, j / around, fromCore)
        parts.push(part, 0, 0)
      }
    }
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < around; j++) {
        const a = first + i * (around + 1) + j
        const b = a + around + 1
        if (part > 0) indices.push(a, a + 1, b, b, a + 1, b + 1)
        else indices.push(a, b, a + 1, b, b + 1, a + 1)
      }
    }
  }

  addSheet(along, 0, (row) => [row, 1])
  // Just short of 1, which is how the shader tells a cut from the tube.
  addSheet(CUT_STEPS, -1, (row) => [0, row * 0.9998])
  addSheet(CUT_STEPS, 1, (row) => [1, row * 0.9998])

  const grid = new BufferGeometry()
  grid.setAttribute('position', new Float32BufferAttribute(positions, 3))
  grid.setAttribute('normal', new Float32BufferAttribute(parts, 3))
  grid.setIndex(indices)
  return grid
}

function createMaterial(pitch: number) {
  const uniforms = {
    uTime: { value: 0 },
    uGap: { value: 1 },
    uRipple: { value: 0 },
    uPitch: { value: pitch },
    uColor: { value: new Color() },
    uGlow: { value: 0 },
  }
  const material = new MeshStandardMaterial({ color: '#4a5a53', metalness: 0.6, roughness: 0.36 })
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms)
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${RING_VERTEX}`)
      .replace(
        '#include <beginnormal_vertex>',
        'float around = position.y * TAU;\nvec3 objectNormal = ringNormal(position.x, around, normal.x);\nvEnd = endDistance(position.x);\nvCore = position.z;\nvValley = 1.0 - ridgeShape(position.x);',
      )
      .replace('#include <begin_vertex>', 'vec3 transformed = ringPoint(position.x, around, position.z);')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${RING_FRAGMENT}`)
      .replace('#include <emissivemap_fragment>', RING_EMISSIVE)
  }
  return { material, uniforms }
}

/** Fits the ring to the screen. On wide screens it sits right of centre, so it
    passes through the space between STILL and OPEN. */
function useFraming() {
  const camera = useThree((state) => state.camera)
  const size = useThree((state) => state.size)
  const isWide = innerWidth >= 700 && innerWidth >= innerHeight

  useEffect(() => {
    const [width, height] = isWide ? [7.76, 4.85] : [3.3, 4.15]
    const visibleHeight = Math.max(height, (width * size.height) / size.width)
    camera.position.z = visibleHeight / (2 * Math.tan((FIELD_OF_VIEW * Math.PI) / 360))
    camera.updateProjectionMatrix()
  }, [camera, size, isWide])

  return isWide ? ([1, 0.1] as const) : ([0, 0] as const)
}

/** A dark room with one large soft light, for the satin reflections. */
function useStudioLight() {
  const gl = useThree((state) => state.gl)
  const scene = useThree((state) => state.scene)

  useEffect(() => {
    const room = new Scene()
    const walls = new Mesh(
      new BoxGeometry(20, 20, 20),
      new MeshBasicMaterial({ color: '#0a0f0d', side: BackSide }),
    )
    const softbox = new Mesh(new PlaneGeometry(12, 14), new MeshBasicMaterial({ color: '#f1efe7' }))
    softbox.position.set(-8, 5, 3)
    softbox.lookAt(0, 0, 0)
    room.add(walls, softbox)

    const generator = new PMREMGenerator(gl)
    const target = generator.fromScene(room, 0.05)
    scene.environment = target.texture
    scene.environmentIntensity = 3.2
    return () => {
      scene.environment = null
      target.dispose()
      generator.dispose()
      for (const mesh of [walls, softbox]) {
        mesh.geometry.dispose()
        mesh.material.dispose()
      }
    }
  }, [gl, scene])
}

interface RingProps {
  state: RingState
  /** Fewer points and wider ridges, for phones. */
  simple: boolean
  still: boolean
}

function Ring({ state, simple, still }: RingProps) {
  const groupRef = useRef<Group>(null)
  const pointer = useRef({ x: 0, y: 0 })
  const geometry = useMemo(() => (simple ? createGrid(640, 28) : createGrid(1900, 56)), [simple])
  const { material, uniforms } = useMemo(() => createMaterial(simple ? 0.09 : 0.055), [simple])
  const [x, y] = useFraming()
  useStudioLight()

  useEffect(
    () => () => {
      geometry.dispose()
      material.dispose()
    },
    [geometry, material],
  )

  useEffect(() => {
    uniforms.uGap.value = state.gap
    uniforms.uRipple.value = state.ripple
    uniforms.uColor.value.set(state.color)
    uniforms.uGlow.value = state.glow
  }, [state, uniforms])

  useEffect(() => {
    if (still) return
    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      pointer.current.x = (event.clientX / innerWidth) * 2 - 1
      pointer.current.y = (event.clientY / innerHeight) * 2 - 1
    }
    window.addEventListener('pointermove', onPointerMove)
    return () => window.removeEventListener('pointermove', onPointerMove)
  }, [still])

  useFrame((_, delta) => {
    const group = groupRef.current
    if (!group || still) return
    // Capped, so nothing jumps after the page was hidden.
    const step = Math.min(delta, 0.05)
    uniforms.uTime.value += step
    const ease = 1 - Math.exp(-step * 4)
    group.rotation.x += (LEAN.x + pointer.current.y * 0.1 - group.rotation.x) * ease
    group.rotation.y += (LEAN.y + pointer.current.x * 0.14 - group.rotation.y) * ease
  })

  return (
    <group ref={groupRef} position={[x, y, 0]} rotation={[LEAN.x, LEAN.y, 0]}>
      {/* The grid's own size means nothing once the shader has rolled it up. */}
      <mesh geometry={geometry} material={material} frustumCulled={false} />
      <pointLight
        position={[RADIUS, 0, 0.35]}
        color={state.color}
        intensity={state.glow * 3}
        distance={2.6}
        decay={1.6}
      />
    </group>
  )
}

export default Ring
