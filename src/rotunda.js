import * as THREE from 'three'
import { paintProject, loadImages } from './paint.js'

const RINGS = 12
const PER_RING = 15
const SCREEN_COUNT = RINGS * PER_RING
const SHAFT_H = 26
const SHAFT_R0 = 6.85
const SHAFT_R1 = 11.8
const SCREEN_W = 2.04
const SCREEN_H = 1.275
const PITCH = 1.62
const BOTTOM_Y = 2.05

const VERT = /* glsl */ `
uniform float uCurve;
uniform float uBend;
varying vec2 vUv;
void main() {
  vUv = uv;
  vec3 p = position;
  p.z -= uCurve * uBend * position.x * position.x;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}
`

const FRAG = /* glsl */ `
uniform sampler2D uMap;
uniform float uDim;
uniform float uTime;
uniform float uPlay;
uniform float uHover;
varying vec2 vUv;
void main() {
  float speed = 0.16 + uPlay * 0.62;
  float zoom = 1.085 + 0.04 * sin(uTime * speed);
  vec2 uv = (vUv - 0.5) / zoom + 0.5;
  uv.x += 0.016 * sin(uTime * speed * 0.7);
  uv.y += 0.011 * cos(uTime * speed * 0.55);
  vec3 color = texture2D(uMap, clamp(uv, 0.0, 1.0)).rgb;

  float sweep = abs(fract(vUv.x * 0.32 + vUv.y * 0.07 - uTime * (0.035 + uPlay * 0.1)) - 0.5);
  float spec = smoothstep(0.016, 0.0, sweep);
  color += spec * vec3(1.0, 0.94, 0.84) * 0.18;

  float head = fract(uTime * (0.12 + uPlay));
  float track = step(vUv.y, 0.018) * step(0.01, vUv.y) * step(0.08, vUv.x) * step(vUv.x, 0.92);
  float filled = step(vUv.x, 0.08 + 0.84 * head);
  color = mix(color, vec3(1.0, 0.76, 0.4), track * filled);

  float e = 0.004;
  float edge = step(vUv.x, e) + step(1.0 - e, vUv.x) + step(vUv.y, e) + step(1.0 - e, vUv.y);
  color = mix(color, vec3(1.0, 0.84, 0.55), clamp(edge, 0.0, 1.0) * uHover);
  color *= uDim;
  gl_FragColor = vec4(color, 1.0);
  #include <colorspace_fragment>
}
`

function wallRadius(y) {
  return SHAFT_R0 + (SHAFT_R1 - SHAFT_R0) * (y / SHAFT_H)
}

function smoother(t) {
  const x = Math.min(1, Math.max(0, t))
  return x * x * x * (x * (x * 6 - 15) + 10)
}

function clamp(v, a, b) {
  return Math.min(b, Math.max(a, v))
}

function stoneTexture(renderer) {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 1024
  const g = canvas.getContext('2d', { alpha: false })
  g.fillStyle = '#2A241E'
  g.fillRect(0, 0, 1024, 1024)
  g.strokeStyle = '#1A1612'
  g.lineWidth = 3
  for (let y = 0; y <= 1024; y += 64) {
    g.beginPath()
    g.moveTo(0, y + 0.5)
    g.lineTo(1024, y + 0.5)
    g.stroke()
  }
  g.strokeStyle = '#3A322A'
  g.lineWidth = 2
  for (let row = 0; row < 16; row++) {
    const y0 = row * 64
    const shift = row % 2 === 0 ? 0 : 128
    for (let x = -128 + shift; x < 1024; x += 256) {
      g.beginPath()
      g.moveTo(x + 0.5, y0)
      g.lineTo(x + 0.5, y0 + 64)
      g.stroke()
    }
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(8, 5)
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy()
  tex.generateMipmaps = true
  tex.minFilter = THREE.LinearMipmapLinearFilter
  tex.magFilter = THREE.LinearFilter
  tex.needsUpdate = true
  return tex
}

function floorTexture(renderer) {
  const canvas = document.createElement('canvas')
  const size = 2048
  canvas.width = size
  canvas.height = size
  const g = canvas.getContext('2d', { alpha: false })
  g.fillStyle = '#140E0A'
  g.fillRect(0, 0, size, size)
  const cx = size / 2
  const cy = size / 2
  const glow = g.createRadialGradient(cx, cy + 40, 40, cx, cy, size * 0.48)
  glow.addColorStop(0, '#FFC27A')
  glow.addColorStop(0.18, '#E8893A')
  glow.addColorStop(0.42, '#7A3E16')
  glow.addColorStop(1, '#140E0A')
  g.fillStyle = glow
  g.fillRect(0, 0, size, size)
  g.strokeStyle = '#FFD7A8'
  g.lineWidth = 3
  const rings = [180, 300, 440, 600, 780, 960]
  rings.forEach((r) => {
    g.beginPath()
    g.arc(cx, cy, r, 0, Math.PI * 2)
    g.stroke()
  })
  g.strokeStyle = 'rgba(255, 210, 160, 0.45)'
  g.lineWidth = 2
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2
    g.beginPath()
    g.moveTo(cx + Math.cos(a) * 200, cy + Math.sin(a) * 200)
    g.lineTo(cx + Math.cos(a) * 940, cy + Math.sin(a) * 940)
    g.stroke()
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy()
  tex.generateMipmaps = true
  tex.minFilter = THREE.LinearMipmapLinearFilter
  tex.magFilter = THREE.LinearFilter
  tex.needsUpdate = true
  return tex
}

function makeMaterial(texture) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: texture },
      uCurve: { value: 1 },
      uBend: { value: 0.1 },
      uTime: { value: 0 },
      uPlay: { value: 0.25 },
      uHover: { value: 0 },
      uDim: { value: 1 }
    },
    vertexShader: VERT,
    fragmentShader: FRAG,
    toneMapped: false,
    side: THREE.FrontSide
  })
}

export async function createRotunda(canvas, projects, hooks) {
  const gl = canvas.getContext('webgl2', {
    antialias: true,
    alpha: false,
    depth: true,
    stencil: false,
    powerPreference: 'high-performance',
    failIfMajorPerformanceCaveat: false
  })
  if (!gl) throw new Error('WebGL2 unavailable')

  const renderer = new THREE.WebGLRenderer({
    canvas,
    context: gl,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance'
  })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05
  renderer.setClearColor(0x070605, 1)

  const maxAniso = renderer.capabilities.getMaxAnisotropy()
  const photos = await loadImages()
  const base = import.meta.env.BASE_URL
  const observerTex = await new THREE.TextureLoader().loadAsync(base + 'images/observer.png')
  observerTex.colorSpace = THREE.SRGBColorSpace
  observerTex.anisotropy = maxAniso
  observerTex.generateMipmaps = true
  observerTex.minFilter = THREE.LinearMipmapLinearFilter
  observerTex.magFilter = THREE.LinearFilter
  observerTex.needsUpdate = true
  const textures = []
  for (let i = 0; i < projects.length; i++) {
    const painted = paintProject(projects[i], photos)
    const tex = new THREE.CanvasTexture(painted)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.anisotropy = maxAniso
    tex.generateMipmaps = true
    tex.minFilter = THREE.LinearMipmapLinearFilter
    tex.magFilter = THREE.LinearFilter
    tex.needsUpdate = true
    textures.push(tex)
    if (i % 3 === 2) await new Promise((r) => setTimeout(r, 0))
  }

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(48, 1, 0.08, 90)

  const shaftMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    uniforms: { uTime: { value: 0 }, uGlow: { value: 0 } },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vWorld;
      void main() {
        vUv = uv;
        vec4 wpos = modelMatrix * vec4(position, 1.0);
        vWorld = wpos.xyz;
        gl_Position = projectionMatrix * viewMatrix * wpos;
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      varying vec3 vWorld;
      uniform float uTime;
      uniform float uGlow;
      void main() {
        float ribs = abs(sin(vUv.x * 240.0));
        float flute = smoothstep(0.18, 0.92, ribs);
        vec3 concrete = mix(vec3(0.012, 0.011, 0.01), vec3(0.075, 0.068, 0.06), flute);
        float amberH = smoothstep(11.0, 0.15, vWorld.y);
        float spec = pow(flute, 3.5) * (0.06 + amberH * 0.4 + uGlow * 0.25);
        vec3 col = concrete;
        col += vec3(1.0, 0.52, 0.16) * amberH * (0.04 + flute * 0.14);
        col += vec3(1.0, 0.8, 0.5) * spec;
        col += vec3(1.0, 0.62, 0.22) * (0.5 + 0.5 * sin(vWorld.y * 0.4 - uTime * 0.2)) * uGlow * 0.04;
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `
  })
  const shaftGeo = new THREE.CylinderGeometry(SHAFT_R1, SHAFT_R0, SHAFT_H, 96, 1, true)
  shaftGeo.translate(0, SHAFT_H / 2, 0)
  scene.add(new THREE.Mesh(shaftGeo, shaftMat))

  const lip = new THREE.Mesh(
    new THREE.TorusGeometry(SHAFT_R1, 0.055, 12, 90),
    new THREE.MeshBasicMaterial({ color: 0x2a241c })
  )
  lip.rotation.x = Math.PI / 2
  lip.position.y = SHAFT_H - 0.04
  scene.add(lip)

  const floorMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uGlow: { value: 1 } },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      uniform float uTime;
      uniform float uGlow;
      void main() {
        vec2 p = vUv - vec2(0.5);
        float r = length(p);
        float speck = fract(sin(dot(floor(vUv * 110.0), vec2(12.9898, 78.233))) * 43758.5453);
        vec3 stone = vec3(0.018, 0.015, 0.013) + step(0.945, speck) * 0.04;
        float pool = smoothstep(0.46, 0.02, r);
        float core = smoothstep(0.2, 0.0, r);
        vec3 amber = vec3(0.55, 0.24, 0.06) * pool + vec3(0.9, 0.5, 0.16) * core * 0.45;
        float sheen = pow(max(0.0, 1.0 - r * 1.7), 2.2);
        float sweep = pow(max(0.0, sin(p.x * 7.0 + uTime * 0.4)), 16.0) * sheen;
        vec3 col = stone + amber * (0.7 + uGlow * 0.45);
        col += vec3(1.0, 0.78, 0.45) * sweep * 0.14;
        col *= smoothstep(0.55, 0.12, r);
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `
  })
  const floor = new THREE.Mesh(new THREE.CircleGeometry(SHAFT_R0 + 0.55, 80), floorMat)
  floor.rotation.x = -Math.PI / 2
  floor.position.y = 0.0
  scene.add(floor)

  const obsH = 1.96
  const obsW = obsH * (observerTex.image.width / observerTex.image.height)
  const observer = new THREE.Mesh(
    new THREE.PlaneGeometry(obsW, obsH),
    new THREE.MeshBasicMaterial({
      map: observerTex,
      transparent: true,
      alphaTest: 0.08,
      depthWrite: true,
      toneMapped: false
    })
  )
  observer.position.set(0, obsH / 2, -0.02)
  observer.rotation.y = Math.PI
  scene.add(observer)

  const shadowCanvas = document.createElement('canvas')
  shadowCanvas.width = 256
  shadowCanvas.height = 256
  const sg = shadowCanvas.getContext('2d')
  const shadowGrad = sg.createRadialGradient(128, 128, 8, 128, 128, 122)
  shadowGrad.addColorStop(0, 'rgba(0,0,0,0.62)')
  shadowGrad.addColorStop(1, 'rgba(0,0,0,0)')
  sg.fillStyle = shadowGrad
  sg.fillRect(0, 0, 256, 256)
  const shadowTex = new THREE.CanvasTexture(shadowCanvas)
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.25, 0.46),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, toneMapped: false })
  )
  shadow.rotation.x = -Math.PI / 2
  shadow.position.set(0, 0.015, 0.08)
  scene.add(shadow)

  const shaftLights = []
  ;[[-2.7, 0.6, 14, 1.35], [2.75, 0.35, 15, 1.45]].forEach(([x, z, height, radius]) => {
    const geo = new THREE.CylinderGeometry(radius * 0.12, radius, height, 20, 1, true)
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      uniforms: { uTime: { value: 0 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `
        varying vec2 vUv;
        uniform float uTime;
        void main() {
          float v = vUv.y;
          float pulse = 0.72 + 0.28 * sin(uTime * 0.55 + v * 5.0);
          float alpha = smoothstep(0.0, 0.18, v) * smoothstep(1.0, 0.25, v) * 0.055 * pulse;
          gl_FragColor = vec4(1.0, 0.58, 0.18, alpha);
        }
      `
    })
    const beam = new THREE.Mesh(geo, mat)
    beam.position.set(x, height * 0.42, z)
    scene.add(beam)
    shaftLights.push(mat)
  })

  const dustCount = 220
  const dustPositions = new Float32Array(dustCount * 3)
  for (let i = 0; i < dustCount; i++) {
    const a = Math.random() * Math.PI * 2
    const rad = 0.4 + Math.random() * 4.1
    dustPositions[i * 3] = Math.cos(a) * rad
    dustPositions[i * 3 + 1] = 0.25 + Math.random() * 13.5
    dustPositions[i * 3 + 2] = Math.sin(a) * rad
  }
  const dustGeo = new THREE.BufferGeometry()
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3))
  const mote = document.createElement('canvas')
  mote.width = 32
  mote.height = 32
  const mg = mote.getContext('2d')
  const mgd = mg.createRadialGradient(16, 16, 0, 16, 16, 15)
  mgd.addColorStop(0, 'rgba(255,226,180,1)')
  mgd.addColorStop(0.45, 'rgba(255,176,80,0.75)')
  mgd.addColorStop(1, 'rgba(255,150,40,0)')
  mg.fillStyle = mgd
  mg.fillRect(0, 0, 32, 32)
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({
    map: new THREE.CanvasTexture(mote),
    color: 0xffc48a,
    size: 0.05,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true
  }))
  scene.add(dust)

  const drum = new THREE.Group()
  scene.add(drum)

  const plane = new THREE.PlaneGeometry(SCREEN_W, SCREEN_H, 32, 8)
  const screens = []
  const sillMat = new THREE.MeshBasicMaterial({
    color: 0xffb15a,
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
    toneMapped: false
  })

  for (let ring = 0; ring < RINGS; ring++) {
    const y = BOTTOM_Y + ring * PITCH
    const radius = wallRadius(y) - 0.62
    const phase = ring * ((Math.PI * 2) / PER_RING) * 0.5
    const sill = new THREE.Mesh(new THREE.RingGeometry(radius - 0.06, radius + 0.015, 80), sillMat)
    sill.rotation.x = -Math.PI / 2
    sill.position.y = y - SCREEN_H / 2 - 0.05
    drum.add(sill)

    for (let i = 0; i < PER_RING; i++) {
      const projectIndex = (ring * PER_RING + i) % projects.length
      const angle = phase + (i / PER_RING) * Math.PI * 2
      const mesh = new THREE.Mesh(plane, makeMaterial(textures[projectIndex]))
      mesh.position.set(Math.sin(angle) * radius, y, Math.cos(angle) * radius)
      mesh.rotation.y = angle + Math.PI
      mesh.userData.project = projectIndex
      mesh.userData.homePos = mesh.position.clone()
      mesh.userData.homeQuat = mesh.quaternion.clone()
      mesh.userData.angle = angle
      drum.add(mesh)
      screens.push(mesh)
    }
  }

  const raycaster = new THREE.Raycaster()
  const pointer = new THREE.Vector2()
  const dummy = new THREE.Object3D()
  const tmp = new THREE.Vector3()
  const tmp2 = new THREE.Vector3()
  const tmp3 = new THREE.Vector3()
  const tmpQ = new THREE.Quaternion()
  const stagePos = new THREE.Vector3()
  const stageQuat = new THREE.Quaternion()
  const camRight = new THREE.Vector3()
  const camDir = new THREE.Vector3()

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  let progress = 0
  let progressTarget = 0
  let prevTarget = 0
  let velocity = 0
  let spin = 0.15
  let playRate = 0.25
  let running = true
  let mode = 'wall'
  let active = null
  let flight = 0
  let hover = null
  let pointerX = 0
  let pointerY = 0
  let pointerOn = false
  let glErrorCount = 0
  let ready = false
  const clock = new THREE.Clock()

  function resize() {
    const w = window.innerWidth
    const h = window.innerHeight
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(w, h, false)
    canvas.style.width = w + 'px'
    canvas.style.height = h + 'px'
    camera.aspect = w / Math.max(1, h)
    camera.fov = w < 760 ? 56 : 48
    camera.updateProjectionMatrix()
  }

  function scrollTarget() {
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
    return clamp(window.scrollY / max, 0, 1)
  }

  function frameCamera(t, dt) {
    const drop = smoother(clamp(t / 0.92, 0, 1))
    const settle = smoother(clamp((t - 0.42) / 0.58, 0, 1))
    const y = THREE.MathUtils.lerp(17.4, 1.52, drop)
    const z = THREE.MathUtils.lerp(-0.35, -4.55, settle)
    const lookY = THREE.MathUtils.lerp(y - 5.4, 1.95, settle)
    const lookZ = THREE.MathUtils.lerp(8.2, 8.6, settle)
    camera.position.set(0, y, z)
    camera.up.set(0, 1, 0)
    camera.lookAt(0, lookY, lookZ)
    const kick = clamp(velocity, -1.1, 1.1)
    if (!reduce) camera.rotateZ(kick * 0.025)
    return { drop, settle, dt }
  }

  function stagePose() {
    const mobile = window.innerWidth < 800
    const dist = mobile ? 1.72 : 2.55
    const shift = mobile ? 0 : -0.15
    const lift = mobile ? 0.28 : 0.05
    camera.getWorldDirection(camDir)
    camera.updateMatrixWorld()
    camRight.setFromMatrixColumn(camera.matrixWorld, 0)
    stagePos.copy(camera.position).addScaledVector(camDir, dist)
    stagePos.addScaledVector(camRight, shift)
    stagePos.addScaledVector(camera.up, lift)
    dummy.position.copy(stagePos)
    dummy.up.copy(camera.up)
    dummy.lookAt(camera.position)
    dummy.rotateY(Math.PI)
    stageQuat.copy(dummy.quaternion)
  }

  function setDim(value, except) {
    for (let i = 0; i < screens.length; i++) {
      const m = screens[i]
      m.material.uniforms.uDim.value = m === except ? 1 : value
    }
  }

  function placeStage(mesh) {
    stagePose()
    mesh.position.copy(stagePos)
    mesh.quaternion.copy(stageQuat)
    mesh.material.uniforms.uCurve.value = 0
  }

  function forceHome(mesh) {
    drum.attach(mesh)
    mesh.position.copy(mesh.userData.homePos)
    mesh.quaternion.copy(mesh.userData.homeQuat)
    mesh.visible = true
    mesh.material.uniforms.uCurve.value = 1
    mesh.material.uniforms.uHover.value = 0
  }

  function pull(mesh) {
    if (!mesh) return
    if (active && active !== mesh) forceHome(active)
    active = mesh
    mesh.updateWorldMatrix(true, true)
    scene.attach(mesh)
    mode = 'pull'
    flight = 0
    mesh.visible = true
    setDim(0.34, mesh)
    if (hooks.onPull) hooks.onPull(mesh.userData.project)
  }

  function bestMesh(projectIndex) {
    let best = null
    let bestScore = -Infinity
    for (let i = 0; i < screens.length; i++) {
      const m = screens[i]
      if (m.userData.project !== projectIndex || m === active) continue
      m.getWorldPosition(tmp)
      tmp2.copy(camera.position).sub(tmp)
      const dist = tmp2.length()
      tmp2.multiplyScalar(1 / Math.max(0.001, dist))
      m.getWorldQuaternion(tmpQ)
      tmp3.set(0, 0, 1).applyQuaternion(tmpQ)
      const facing = tmp3.dot(tmp2)
      const score = facing * 2 - dist * 0.02
      if (score > bestScore) {
        bestScore = score
        best = m
      }
    }
    return best || screens.find((m) => m.userData.project === projectIndex && m !== active) || null
  }

  function openProject(index) {
    const mesh = bestMesh(index)
    if (mesh) pull(mesh)
  }

  function closeScreen() {
    if (!active) return
    active.visible = true
    placeStage(active)
    drum.attach(active)
    mode = 'return'
    flight = 0
  }

  function nearestScreenPoint() {
    let best = null
    for (let i = 0; i < screens.length; i++) {
      const m = screens[i]
      if (m === active) continue
      m.getWorldPosition(tmp)
      tmp.project(camera)
      if (tmp.z > 1 || Math.abs(tmp.x) > 0.92 || Math.abs(tmp.y) > 0.86) continue
      const score = tmp.x * tmp.x + tmp.y * tmp.y
      if (!best || score < best.score) {
        const rect = canvas.getBoundingClientRect()
        best = {
          score,
          x: rect.left + (tmp.x * 0.5 + 0.5) * rect.width,
          y: rect.top + (-tmp.y * 0.5 + 0.5) * rect.height,
          project: m.userData.project
        }
      }
    }
    return best
  }

  function pick(clientX, clientY) {
    camera.updateMatrixWorld(true)
    drum.updateMatrixWorld(true)
    const rect = canvas.getBoundingClientRect()
    pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1
    pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1
    raycaster.setFromCamera(pointer, camera)
    const hits = raycaster.intersectObjects(screens, false)
    return hits.length ? hits[0].object : null
  }

  function onPointerMove(e) {
    pointerX = e.clientX
    pointerY = e.clientY
    pointerOn = true
  }

  function onPointerLeave() {
    pointerOn = false
    if (hover) {
      hover.material.uniforms.uHover.value = 0
      hover = null
    }
    if (hooks.onHover) hooks.onHover(null)
  }

  function onClick(clientX, clientY) {
    if (mode !== 'wall') return null
    const mesh = pick(clientX, clientY)
    if (mesh) pull(mesh)
    return mesh
  }

  canvas.addEventListener('pointermove', onPointerMove)
  canvas.addEventListener('pointerleave', onPointerLeave)

  function resizeAndCamera() {
    resize()
  }
  resize()
  window.addEventListener('resize', resizeAndCamera)

  let frames = 0
  function tick() {
    if (!running) return
    const rawDt = clock.getDelta() || 0.016
    const dt = Math.min(0.05, rawDt)
    const followDt = Math.min(0.45, rawDt)
    progressTarget = scrollTarget()
    const inst = (progressTarget - prevTarget) / Math.max(rawDt, 1 / 120)
    prevTarget = progressTarget
    const damp = 1 - Math.exp((reduce ? -40 : -8) * followDt)
    velocity += (inst - velocity) * damp
    const follow = 1 - Math.exp((reduce ? -28 : -6) * followDt)
    progress += (progressTarget - progress) * follow

    const posed = frameCamera(progress, dt)
    const speed = Math.abs(velocity)
    const idle = mode === 'wall' ? 0.045 : 0.012
    let targetSpin = idle + Math.min(1.25, speed * 5.5)
    if (velocity < -0.01) targetSpin = -targetSpin
    if (progress > 0.94 && speed < 0.03) targetSpin = reduce ? 0 : 0.01
    spin += (targetSpin - spin) * (1 - Math.exp(-3 * dt))
    drum.rotation.y += (reduce ? 0 : spin) * dt

    playRate = 0.22 + Math.min(3.2, speed * 12)
    const time = clock.elapsedTime
    shaftMat.uniforms.uTime.value = time
    shaftMat.uniforms.uGlow.value = progress
    floorMat.uniforms.uTime.value = time
    floorMat.uniforms.uGlow.value = 0.4 + progress * 0.8
    for (let s = 0; s < shaftLights.length; s++) shaftLights[s].uniforms.uTime.value = time
    const breathe = reduce ? 1 : 1 + Math.sin(time * 1.15) * 0.012
    observer.scale.y = breathe
    observer.position.y = (obsH * breathe) / 2
    if (!reduce) {
      const attr = dust.geometry.attributes.position
      const rise = dt * (0.12 + playRate * 0.08)
      for (let i = 0; i < attr.count; i++) {
        let y = attr.getY(i) + rise * (0.4 + (i % 5) * 0.15)
        if (y > 14.2) y = 0.3
        attr.setY(i, y)
      }
      attr.needsUpdate = true
    }
    for (let i = 0; i < screens.length; i++) {
      const uniforms = screens[i].material.uniforms
      uniforms.uTime.value = time
      uniforms.uPlay.value = playRate
    }

    if (mode === 'pull' && active) {
      flight += followDt
      stagePose()
      const k = 1 - Math.exp((reduce ? -28 : -6.2) * followDt)
      active.position.lerp(stagePos, k)
      active.quaternion.slerp(stageQuat, k)
      active.material.uniforms.uCurve.value = THREE.MathUtils.lerp(
        active.material.uniforms.uCurve.value,
        0,
        k
      )
      const dist = active.position.distanceTo(stagePos)
      if ((flight > 0.55 && dist < 0.06) || flight > 1.15 || reduce) {
        placeStage(active)
        active.visible = false
        mode = 'open'
        if (hooks.onArrive) hooks.onArrive(active.userData.project)
      }
    } else if (mode === 'return' && active) {
      flight += followDt
      const k = 1 - Math.exp((reduce ? -28 : -5.4) * followDt)
      active.position.lerp(active.userData.homePos, k)
      active.quaternion.slerp(active.userData.homeQuat, k)
      active.material.uniforms.uCurve.value = THREE.MathUtils.lerp(
        active.material.uniforms.uCurve.value,
        1,
        k
      )
      const dist = active.position.distanceTo(active.userData.homePos)
      if (dist < 0.04 || flight > 1.2 || reduce) {
        const mesh = active
        forceHome(mesh)
        active = null
        mode = 'wall'
        setDim(1, null)
      }
    } else if (mode === 'wall' && pointerOn) {
      const mesh = pick(pointerX, pointerY)
      if (mesh !== hover) {
        if (hover) hover.material.uniforms.uHover.value = 0
        hover = mesh
        if (hover) hover.material.uniforms.uHover.value = 1
        canvas.style.cursor = hover ? 'pointer' : 'default'
        if (hooks.onHover) hooks.onHover(hover ? hover.userData.project : null, pointerX, pointerY)
      } else if (hooks.onHover && hover) {
        hooks.onHover(hover.userData.project, pointerX, pointerY)
      }
    }

    renderer.render(scene, camera)
    if (hooks.onFrame) hooks.onFrame(progress, mode)
    frames += 1
    if (!ready && frames === 2) {
      const err = gl.getError()
      if (err) glErrorCount += 1
      ready = true
      if (hooks.onReady) hooks.onReady()
    }
    requestAnimationFrame(tick)
  }

  requestAnimationFrame(tick)

  const api = {
    get ready() { return ready },
    get screenCount() { return SCREEN_COUNT },
    get projectCount() { return projects.length },
    get progress() { return progress },
    get mode() { return mode },
    get glErrorCount() { return glErrorCount },
    get activeProject() { return active ? active.userData.project : -1 },
    openProject,
    closeScreen,
    nearestScreenPoint,
    clickAt: onClick,
    isOpen() { return mode === 'open' || mode === 'pull' },
    pixelRatio: () => renderer.getPixelRatio(),
    bufferSize: () => ({ w: canvas.width, h: canvas.height }),
    dispose() {
      running = false
      window.removeEventListener('resize', resizeAndCamera)
      renderer.dispose()
    }
  }
  return api
}

export { SCREEN_COUNT }
