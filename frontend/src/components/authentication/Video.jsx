import { Suspense, useEffect, useMemo, useRef } from 'react'
import styled from 'styled-components'
import tw from 'twin.macro'
import * as THREE from 'three'
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js'
import { Canvas, useFrame } from '@react-three/fiber'
import { useGLTF, OrbitControls, Center } from '@react-three/drei'

// how tall the model is on screen: increase to make it bigger
const MODEL_HEIGHT = 4.1

// files inside /public are served from the root, so no "/public" in the path
const MODEL = '/models/reference_character.glb'

const ModelContainer = styled.div`
  ${tw`lg:absolute right-0 h-screen pl-10 py-4 rounded-l-full`}
  width: 55vw;
  overflow: hidden;
  background: radial-gradient(
    circle at 50% 50%,
    #47494c 0%,
    #1d1e21 55%,
    #0e0f11 100%
  );

  &:focus {
    outline: none;
  }

  @media (max-width: 1024px) {
    width: 100%;
    height: 65vh;
    padding-left: 0;
    border-radius: 0;
  }
`

const vertexShader = /* glsl */ `
  #include <common>
  #include <skinning_pars_vertex>

  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vView;
  varying float vY;
  varying float vGlitch;

  float glitchRand(vec2 p) {
    return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
  }

  void main() {
    vUv = uv;
    #include <beginnormal_vertex>
    #include <skinbase_vertex>
    #include <skinnormal_vertex>
    #include <begin_vertex>
    #include <skinning_vertex>

    vec4 world = modelMatrix * vec4(transformed, 1.0);
    vY = world.y;
    vec4 mv = viewMatrix * world;

    // glitch: short bursts that shift horizontal slices sideways
    float tick = floor(uTime * 12.0);
    float burst = step(0.95, glitchRand(vec2(floor(uTime * 3.0), 1.0)));
    float slice = floor(world.y * 14.0);
    float hit = step(0.85, glitchRand(vec2(slice, tick))) * burst;
    mv.x += (glitchRand(vec2(slice, tick + 7.0)) - 0.5) * 0.15 * hit;
    vGlitch = hit;

    vNormal = normalize(normalMatrix * objectNormal);
    vView = -mv.xyz;
    gl_Position = projectionMatrix * mv;
  }
`

const fragmentShader = /* glsl */ `
  uniform float uTime;
  uniform sampler2D uMap;
  uniform bool uHasMap;
  uniform vec3 uColor;
  uniform vec3 uRim;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vView;
  varying float vY;
  varying float vGlitch;

  void main() {
    vec3 n = normalize(vNormal) * (gl_FrontFacing ? 1.0 : -1.0);
    float facing = abs(dot(n, normalize(vView)));
    float fresnel = pow(1.0 - facing, 2.0);

    // keep some of the model's own texture so the face stays readable
    vec3 base = uHasMap ? texture2D(uMap, vUv).rgb : vec3(0.5);
    float light = max(dot(n, normalize(vec3(0.4, 0.7, 0.8))), 0.0);
    float luma = dot(base, vec3(0.299, 0.587, 0.114));

    vec3 color = mix(base * 0.35, uColor * (0.25 + luma), 0.65);
    color += uColor * light * 0.25;
    color += uRim * fresnel * 0.9;

    float scan = 0.5 + 0.5 * sin(vY * 140.0 - uTime * 6.0);
    float sweep = smoothstep(0.96, 1.0, fract(vY * 0.25 - uTime * 0.2));
    color += uRim * (scan * 0.05 + sweep * 0.25 + vGlitch * 0.15);

    float flicker = 0.96 + 0.04 * sin(uTime * 37.0) * sin(uTime * 13.0);
    float alpha = clamp(0.5 + fresnel * 0.5 + sweep * 0.2, 0.0, 1.0) * flicker;

    gl_FragColor = vec4(color, alpha);
    #include <colorspace_fragment>
  }
`

const Character = () => {
  const { scene } = useGLTF(MODEL)
  const time = useMemo(() => ({ value: 0 }), [])

  const model = useMemo(() => {
    const copy = clone(scene)
    const meshes = []
    copy.traverse((child) => child.isMesh && meshes.push(child))

    meshes.forEach((mesh) => {
      const map = mesh.material.map
      const material = new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader,
        uniforms: {
          uTime: time,
          uMap: { value: map },
          uHasMap: { value: Boolean(map) },
          uColor: { value: new THREE.Color('#7fe9d6') },
          uRim: { value: new THREE.Color('#4dffe0') },
        },
        transparent: true,
        depthWrite: false,
      })

      // depth-only pass first, so inner and back faces don't show as noise
      const depth = mesh.clone()
      depth.material = material.clone()
      depth.material.uniforms.uTime = time
      depth.material.colorWrite = false
      depth.material.depthWrite = true
      depth.renderOrder = 1
      mesh.parent.add(depth)

      mesh.material = material
      mesh.renderOrder = 2
    })
    return copy
  }, [scene, time])

  // fit any model to the same height, whatever units it was exported in
  const scale = useMemo(() => {
    const size = new THREE.Box3()
      .setFromObject(scene)
      .getSize(new THREE.Vector3())
    return MODEL_HEIGHT / size.y
  }, [scene])

  // turn left and right with the cursor (x goes from -1 to 1)
  const group = useRef()
  const pointer = useRef({ x: 0 })
  useEffect(() => {
    const move = (e) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1
    }
    window.addEventListener('pointermove', move)
    return () => window.removeEventListener('pointermove', move)
  }, [])

  useFrame(({ clock }, delta) => {
    time.value = clock.elapsedTime
    // the panel is on the right, so "facing forward" is around x = 0.5
    const g = group.current
    const target = (pointer.current.x - 0.5) * 0.5
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, target, 4, delta)
  })

  return (
    <group ref={group} position={[0, 2, 0]}>
      <Center>
        <primitive object={model} scale={scale} />
      </Center>
    </group>
  )
}

useGLTF.preload(MODEL)

const Video = ({ className }) => {
  return (
    <ModelContainer className={className}>
      <Canvas
        camera={{ position: [10, 4, 2], fov: 25 }}
        gl={{ antialias: true, alpha: true }}
        dpr={[1, 1.5]}
      >
        <Suspense fallback={null}>
          <Character />
        </Suspense>

        <OrbitControls
          enablePan={false}
          enableRotate={false}
          minDistance={4}
          maxDistance={12}
          enableDamping
          dampingFactor={0.05}
          target={[0, 2, 0]}
        />
      </Canvas>
    </ModelContainer>
  )
}

export default Video
