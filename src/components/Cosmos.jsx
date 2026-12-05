import { useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

// ---------- Shaders ----------
const starVert = /* glsl */ `
  attribute vec3 aColor;
  attribute float aSize;
  attribute float aSeed;
  uniform float uTime;
  uniform float uCollapse;
  uniform float uPixelRatio;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float c = uCollapse * uCollapse * (3.0 - 2.0 * uCollapse);
    // Spiral inward as the universe collapses before the bang
    float ang = c * (2.0 + aSeed * 3.0);
    mat2 rot = mat2(cos(ang), -sin(ang), sin(ang), cos(ang));
    vec3 p = position;
    p.xz = rot * p.xz;
    p = mix(p, vec3(0.0), c);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float tw = 0.65 + 0.35 * sin(uTime * (0.6 + aSeed * 2.2) + aSeed * 40.0);
    gl_PointSize = aSize * uPixelRatio * (300.0 / -mv.z) * (1.0 + c * 1.5);
    vColor = aColor;
    vAlpha = tw;
  }
`
const pointFrag = /* glsl */ `
  uniform float uOpacity;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    a = pow(a, 1.5);
    gl_FragColor = vec4(vColor, a * vAlpha * uOpacity);
  }
`
const bangVert = /* glsl */ `
  attribute vec3 aDir;
  attribute float aSpeed;
  attribute vec3 aColor;
  attribute float aSize;
  uniform float uT;
  uniform float uPixelRatio;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float t = max(uT, 0.0);
    float travel = (1.0 - exp(-t * (0.9 + aSpeed))) * aSpeed * 55.0 + t * 0.6;
    vec3 p = aDir * travel;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float heat = exp(-t * 0.9);
    vColor = mix(aColor, vec3(1.0, 0.98, 0.92), heat);
    vAlpha = (uT > 0.0 ? 1.0 : 0.0) * (0.35 + 0.65 * exp(-t * 0.35));
    gl_PointSize = aSize * uPixelRatio * (220.0 / -mv.z) * (1.0 + heat * 2.0);
  }
`

function rand(seed) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

const PALETTE = [
  new THREE.Color('#fff7e6'),
  new THREE.Color('#f3dfb0'),
  new THREE.Color('#e2c27d'),
  new THREE.Color('#bcd0ff'),
  new THREE.Color('#ffffff'),
]

function useStarGeometry(count, r) {
  return useMemo(() => {
    const pos = new Float32Array(count * 3)
    const col = new Float32Array(count * 3)
    const size = new Float32Array(count)
    const seed = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      const u = r() * 2 - 1
      const th = r() * Math.PI * 2
      const rad = 25 + Math.pow(r(), 0.6) * 170
      const s = Math.sqrt(1 - u * u)
      pos.set([rad * s * Math.cos(th), rad * u, rad * s * Math.sin(th)], i * 3)
      const c = PALETTE[Math.floor(r() * PALETTE.length)]
      col.set([c.r, c.g, c.b], i * 3)
      size[i] = r() < 0.04 ? 3.2 + r() * 2 : 0.8 + r() * 1.4
      seed[i] = r()
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('aColor', new THREE.BufferAttribute(col, 3))
    g.setAttribute('aSize', new THREE.BufferAttribute(size, 1))
    g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1))
    return g
  }, [count, r])
}

function useGalaxyGeometry(count, r, { arms = 3, radius = 26, inner = '#fff1cf', outer = '#5a7bd8' }) {
  return useMemo(() => {
    const pos = new Float32Array(count * 3)
    const col = new Float32Array(count * 3)
    const size = new Float32Array(count)
    const seed = new Float32Array(count)
    const ci = new THREE.Color(inner)
    const co = new THREE.Color(outer)
    const c = new THREE.Color()
    for (let i = 0; i < count; i++) {
      const rad = Math.pow(r(), 1.5) * radius
      const arm = ((i % arms) / arms) * Math.PI * 2
      const spin = rad * 0.32
      const sc = (1 - rad / radius) * 0.6 + 0.4
      const rx = Math.pow(r(), 3) * (r() < 0.5 ? 1 : -1) * 2.4 * sc
      const ry = Math.pow(r(), 3) * (r() < 0.5 ? 1 : -1) * 0.9 * sc
      const rz = Math.pow(r(), 3) * (r() < 0.5 ? 1 : -1) * 2.4 * sc
      pos.set([Math.cos(arm + spin) * rad + rx, ry, Math.sin(arm + spin) * rad + rz], i * 3)
      c.copy(ci).lerp(co, rad / radius)
      col.set([c.r, c.g, c.b], i * 3)
      size[i] = 0.6 + r() * 1.3
      seed[i] = r()
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('aColor', new THREE.BufferAttribute(col, 3))
    g.setAttribute('aSize', new THREE.BufferAttribute(size, 1))
    g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1))
    return g
  }, [count, r, arms, radius, inner, outer])
}

function useStarMaterial(dpr) {
  return useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: starVert,
        fragmentShader: pointFrag,
        uniforms: {
          uTime: { value: 0 },
          uCollapse: { value: 0 },
          uOpacity: { value: 0 },
          uPixelRatio: { value: dpr },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [dpr],
  )
}

function glowTexture(inner, outer) {
  const s = 256
  const c = document.createElement('canvas')
  c.width = c.height = s
  const ctx = c.getContext('2d')
  const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2)
  g.addColorStop(0, inner)
  g.addColorStop(0.35, outer)
  g.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, s, s)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

const damp = (cur, target, speed, dt) => cur + (target - cur) * (1 - Math.exp(-speed * dt))

function Universe({ phase }) {
  const { gl, camera } = useThree()
  const dpr = gl.getPixelRatio()
  const r = useMemo(() => rand(1992), [])
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 700
  const stars = useStarGeometry(isMobile ? 3500 : 7000, r)
  const gal1 = useGalaxyGeometry(isMobile ? 4000 : 9000, r, { arms: 3, radius: 26 })
  const gal2 = useGalaxyGeometry(isMobile ? 1500 : 3000, r, { arms: 2, radius: 12, inner: '#ffe9c4', outer: '#b07acb' })
  const starMat = useStarMaterial(dpr)
  const galMat = useStarMaterial(dpr)
  const gal2Mat = useStarMaterial(dpr)
  const g1 = useRef()
  const g2 = useRef()
  const core = useRef()
  const nebulae = useRef()
  const bangT = useRef(-1)

  const bang = useMemo(() => {
    const n = isMobile ? 4000 : 9000
    const dir = new Float32Array(n * 3)
    const speed = new Float32Array(n)
    const col = new Float32Array(n * 3)
    const size = new Float32Array(n)
    const v = new THREE.Vector3()
    for (let i = 0; i < n; i++) {
      v.set(r() * 2 - 1, r() * 2 - 1, r() * 2 - 1).normalize()
      dir.set([v.x, v.y, v.z], i * 3)
      speed[i] = 0.15 + Math.pow(r(), 0.7) * 1.4
      const c = PALETTE[Math.floor(r() * 3)]
      col.set([c.r, c.g, c.b], i * 3)
      size[i] = 0.8 + r() * 2.2
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3))
    g.setAttribute('aDir', new THREE.BufferAttribute(dir, 3))
    g.setAttribute('aSpeed', new THREE.BufferAttribute(speed, 1))
    g.setAttribute('aColor', new THREE.BufferAttribute(col, 3))
    g.setAttribute('aSize', new THREE.BufferAttribute(size, 1))
    const m = new THREE.ShaderMaterial({
      vertexShader: bangVert,
      fragmentShader: pointFrag,
      uniforms: { uT: { value: -1 }, uPixelRatio: { value: dpr }, uOpacity: { value: 1 } },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    return { g, m }
  }, [r, dpr, isMobile])

  const nebulaTex = useMemo(
    () => [
      glowTexture('rgba(90,120,220,0.55)', 'rgba(40,60,140,0.18)'),
      glowTexture('rgba(226,194,125,0.5)', 'rgba(140,100,60,0.15)'),
      glowTexture('rgba(150,90,190,0.45)', 'rgba(70,40,110,0.14)'),
    ],
    [],
  )
  const coreTex = useMemo(() => glowTexture('rgba(255,250,235,1)', 'rgba(255,210,140,0.55)'), [])

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime
    dt = Math.min(dt, 0.05)
    const collapse = phase === 'converge' ? 1 : 0
    const visible = phase === 'stars' || phase === 'converge' ? 1 : 0

    for (const m of [starMat, galMat, gal2Mat]) {
      m.uniforms.uTime.value = t
      m.uniforms.uOpacity.value = damp(m.uniforms.uOpacity.value, visible, phase === 'bang' ? 12 : 1.1, dt)
      m.uniforms.uCollapse.value = damp(m.uniforms.uCollapse.value, collapse, phase === 'converge' ? 0.9 : 3, dt)
    }
    if (g1.current) g1.current.rotation.y += dt * 0.05
    if (g2.current) {
      g2.current.rotation.y -= dt * 0.08
      // Pull the distant galaxy into the singularity as the universe collapses
      const k = 1 - starMat.uniforms.uCollapse.value
      g2.current.position.set(-34 * k, 14 * k, -40 * k)
    }

    // Nebula clouds fade with the universe
    if (nebulae.current) {
      nebulae.current.children.forEach((s, i) => {
        s.material.opacity = damp(s.material.opacity, visible * (1 - starMat.uniforms.uCollapse.value) * 0.55, 0.8, dt)
        s.material.rotation += dt * 0.01 * (i % 2 ? 1 : -1)
      })
    }

    // Converging core of light
    if (core.current) {
      const target = phase === 'converge' ? 6 + Math.sin(t * 20) * 0.4 : phase === 'bang' ? 0 : 0
      core.current.scale.setScalar(damp(core.current.scale.x, target, phase === 'bang' ? 6 : 1.2, dt) + 0.0001)
      core.current.material.opacity = phase === 'converge' ? 1 : damp(core.current.material.opacity, 0, 3, dt)
    }

    // Big bang
    if (phase === 'bang' || phase === 'after') {
      if (bangT.current < 0) bangT.current = 0
      bangT.current += dt
    } else bangT.current = -1
    bang.m.uniforms.uT.value = bangT.current

    // Camera: slow cinematic drift forward, shake at the bang
    const baseZ = phase === 'stars' ? 46 : phase === 'converge' ? 38 : 60
    camera.position.z = damp(camera.position.z, baseZ, 0.35, dt)
    const shake = phase === 'bang' ? Math.max(0, 0.9 - bangT.current) * 0.8 : 0
    camera.position.x = Math.sin(t * 0.07) * 4 + (Math.random() - 0.5) * shake
    camera.position.y = 6 + Math.cos(t * 0.05) * 2 + (Math.random() - 0.5) * shake
    camera.lookAt(0, 0, 0)
  })

  return (
    <>
      <points geometry={stars} material={starMat} />
      <group ref={g1} position={[0, 0, 0]} rotation={[0.5, 0, 0.25]}>
        <points geometry={gal1} material={galMat} />
      </group>
      <group ref={g2} position={[-34, 14, -40]} rotation={[1.1, 0.3, -0.4]}>
        <points geometry={gal2} material={gal2Mat} />
      </group>
      <group ref={nebulae}>
        {[
          [-30, 10, -60, 70, 0],
          [30, -12, -70, 80, 2],
          [5, 20, -90, 90, 1],
          [-10, -20, -50, 60, 0],
        ].map(([x, y, z, s, ti], i) => (
          <sprite key={i} position={[x, y, z]} scale={[s, s, 1]}>
            <spriteMaterial map={nebulaTex[ti]} transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} />
          </sprite>
        ))}
      </group>
      <sprite ref={core} scale={[0.0001, 0.0001, 1]}>
        <spriteMaterial map={coreTex} transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>
      <points geometry={bang.g} material={bang.m} frustumCulled={false} />
    </>
  )
}

export default function Cosmos({ phase }) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      gl={{ antialias: false, alpha: true, powerPreference: 'high-performance' }}
      camera={{ position: [0, 6, 70], fov: 60, near: 0.1, far: 600 }}
      style={{ position: 'absolute', inset: 0 }}
    >
      <Universe phase={phase} />
    </Canvas>
  )
}
