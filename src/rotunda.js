import * as THREE from 'three'
import { paintProject } from './paint.js'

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
  vec4 tex = texture2D(uMap, vUv);
  vec3 color = tex.rgb;

  float x0 = 0.08;
  float x1 = 0.92;
  float head = fract(uTime * (0.12 + uPlay));
  float inTrack = step(vUv.y, 0.016) * step(0.008, vUv.y) * step(x0, vUv.x) * step(vUv.x, x1);
  float filled = step(vUv.x, x0 + (x1 - x0) * head);
  color = mix(color, vec3(1.0, 0.74, 0.38), inTrack * filled);

  float e = 0.0045;
  float edge = step(vUv.x, e) + step(1.0 - e, vUv.x) + step(vUv.y, e) + step(1.0 - e, vUv.y);
  edge = clamp(edge, 0.0, 1.0);
  color = mix(color, vec3(1.0, 0.82, 0.48), edge * uHover);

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

function makeFigure() {
  const group = new THREE.Group()
  const bodyMat = new THREE.MeshBasicMaterial({ color: 0x050403 })
  const rimMat = new THREE.MeshBasicMaterial({ color: 0xff9a3c, side: THREE.BackSide })

  function part(geo, x, y, z, s) {
    const scale = s || 1
    const rim = new THREE.Mesh(geo, rimMat)
    rim.position.set(x, y, z)
    rim.scale.setScalar(scale * 1.045)
    const body = new THREE.Mesh(geo, bodyMat)
    body.position.set(x, y, z)
    body.scale.setScalar(scale)
    group.add(rim)
    group.add(body)
  }

  part(new THREE.SphereGeometry(0.075, 18, 14), -0.11, 0.08, 0.03)
  part(new THREE.SphereGeometry(0.075, 18, 14), 0.12, 0.08, -0.01)
  part(new THREE.CapsuleGeometry(0.075, 0.46, 6, 10), -0.11, 0.4, 0)
  part(new THREE.CapsuleGeometry(0.075, 0.46, 6, 10), 0.12, 0.4, 0)
  part(new THREE.CylinderGeometry(0.2, 0.36, 0.82, 16), 0, 1.02, 0)
  part(new THREE.SphereGeometry(0.2, 18, 14), 0, 1.36, 0)
  part(new THREE.SphereGeometry(0.125, 20, 16), 0, 1.66, 0.02)
  part(new THREE.CapsuleGeometry(0.05, 0.38, 4, 8), -0.32, 1.02, 0.03)
  part(new THREE.CapsuleGeometry(0.05, 0.38, 4, 8), 0.32, 1.02, 0.01)
  group.position.set(0, 0, -0.15)
  return group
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
  const textures = []
  for (let i = 0; i < projects.length; i++) {
    const painted = paintProject(projects[i])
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

  const stone = stoneTexture(renderer)
  const shaftGeo = new THREE.CylinderGeometry(SHAFT_R1, SHAFT_R0, SHAFT_H, 72, 1, true)
  shaftGeo.translate(0, SHAFT_H / 2, 0)
  const shaftMat = new THREE.MeshStandardMaterial({
    color: 0x6a5c4e,
    map: stone,
    roughness: 0.9,
    metalness: 0.02,
    side: THREE.BackSide
  })
  const shaft = new THREE.Mesh(shaftGeo, shaftMat)
  scene.add(shaft)

  const lip = new THREE.Mesh(
    new THREE.TorusGeometry(SHAFT_R1, 0.07, 12, 80),
    new THREE.MeshBasicMaterial({ color: 0xe7d3b0 })
  )
  lip.rotation.x = Math.PI / 2
  lip.position.y = SHAFT_H - 0.05
  scene.add(lip)

  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(SHAFT_R0 + 0.4, 72),
    new THREE.MeshBasicMaterial({ map: floorTexture(renderer), toneMapped: false })
  )
  floor.rotation.x = -Math.PI / 2
  floor.position.y = 0.01
  scene.add(floor)

  scene.add(makeFigure())

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.46, 32),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.55 })
  )
  shadow.rotation.x = -Math.PI / 2
  shadow.position.set(0, 0.03, -0.12)
  scene.add(shadow)

  scene.add(new THREE.AmbientLight(0x3a3128, 0.35))
  scene.add(new THREE.HemisphereLight(0xc5d0de, 0x3a2416, 0.45))
  const sky = new THREE.DirectionalLight(0xd5e2f2, 1.35)
  sky.position.set(-2, 30, 4)
  scene.add(sky)
  const pool = new THREE.PointLight(0xff8a2a, 90, 16, 2)
  pool.position.set(0, 1.6, 0.4)
  scene.add(pool)
  const key = new THREE.PointLight(0xffb15a, 140, 26, 2)
  key.position.set(0, 3.2, 5.2)
  scene.add(key)

  const drum = new THREE.Group()
  scene.add(drum)

  const plane = new THREE.PlaneGeometry(SCREEN_W, SCREEN_H, 32, 8)
  const screens = []
  const sillMat = new THREE.MeshBasicMaterial({
    color: 0xffb15a,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
    toneMapped: false
  })

  for (let ring = 0; ring < RINGS; ring++) {
    const y = BOTTOM_Y + ring * PITCH
    const radius = wallRadius(y) - 0.62
    const phase = ring * ((Math.PI * 2) / PER_RING) * 0.5
    const sill = new THREE.Mesh(new THREE.RingGeometry(radius - 0.22, radius + 0.05, 96), sillMat)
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
