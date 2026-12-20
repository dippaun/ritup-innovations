import * as THREE from 'three'
import { SITES } from './sites.js'

const ROWS = 15
const COLS = 12
const RADIUS = 6.35
const ARC = (Math.PI * 2) / COLS
const SCREEN_W = RADIUS * ARC * 0.972
const SCREEN_H = SCREEN_W * (9 / 16)
const PITCH = SCREEN_H * 1.018
const BOTTOM_Y = 1.2
const TOP_Y = BOTTOM_Y + (ROWS - 1) * PITCH
const BEND = (RADIUS - Math.sqrt(Math.max(0.01, RADIUS * RADIUS - (SCREEN_W / 2) ** 2))) / ((SCREEN_W / 2) ** 2)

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
varying vec2 vUv;
void main() {
  vec3 color = texture2D(uMap, vUv).rgb * uDim;
  gl_FragColor = vec4(color, 1.0);
  #include <colorspace_fragment>
}
`

function smoother(t) {
  const x = Math.min(1, Math.max(0, t))
  return x * x * x * (x * (x * 6 - 15) + 10)
}
function clamp(v, a, b) { return Math.min(b, Math.max(a, v)) }

function configureTex(tex, aniso) {
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = aniso
  tex.minFilter = THREE.LinearFilter
  tex.magFilter = THREE.LinearFilter
  tex.generateMipmaps = false
  tex.needsUpdate = true
  return tex
}

function makeMat(tex) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: tex },
      uCurve: { value: 1 },
      uBend: { value: BEND },
      uDim: { value: 1 }
    },
    vertexShader: VERT,
    fragmentShader: FRAG,
    toneMapped: false
  })
}

export async function createRotunda(canvas, hooks) {
  const gl = canvas.getContext('webgl2', {
    antialias: true,
    alpha: false,
    depth: true,
    stencil: false,
    powerPreference: 'high-performance',
    failIfMajorPerformanceCaveat: false
  })
  if (!gl) throw new Error('WebGL2 unavailable')

  const renderer = new THREE.WebGLRenderer({ canvas, context: gl, antialias: true, alpha: false, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.0
  renderer.setClearColor(0x000000, 1)

  const aniso = renderer.capabilities.getMaxAnisotropy()
  const base = import.meta.env.BASE_URL
  const loader = new THREE.TextureLoader()
  const posters = await Promise.all(SITES.map((s) => loader.loadAsync(base + 'videos/' + s.poster)))
  posters.forEach((t) => configureTex(t, aniso))

  let active = null
  const videos = SITES.map((site) => {
    const video = document.createElement('video')
    video.src = base + 'videos/' + site.video
    video.muted = true
    video.defaultMuted = true
    video.loop = true
    video.playsInline = true
    video.autoplay = true
    video.preload = 'auto'
    video.setAttribute('playsinline', '')
    video.setAttribute('muted', '')
    video.playbackRate = 1
    video.play().catch(() => {})
    return video
  })

  const materials = posters.map((poster) => makeMat(poster))
  videos.forEach((video, i) => {
    const swap = () => {
      if (materials[i].userData.live) return
      const vt = new THREE.VideoTexture(video)
      configureTex(vt, aniso)
      materials[i].uniforms.uMap.value = vt
      materials[i].userData.live = true
      if (active && active.userData.site === i && active.material !== materials[i] && active.material.uniforms) {
        active.material.uniforms.uMap.value = vt
      }
    }
    video.addEventListener('loadeddata', swap)
    video.addEventListener('canplay', swap)
  })

  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x000000)
  scene.fog = new THREE.FogExp2(0x000000, 0.006)
  const camera = new THREE.PerspectiveCamera(58, 1, 0.06, 120)

  const floorMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    uniforms: {},
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `
      varying vec2 vUv;
      void main() {
        float r = length(vUv - vec2(0.5)) * 2.0;
        vec3 warm = vec3(0.878, 0.788, 0.620);
        float core = smoothstep(1.0, 0.0, r);
        float alpha = smoothstep(1.02, 0.18, r) * 0.98;
        vec3 col = warm * (0.45 + 0.55 * core);
        gl_FragColor = vec4(col, alpha);
        #include <colorspace_fragment>
      }
    `
  })
  const floor = new THREE.Mesh(new THREE.CircleGeometry(3.55, 72), floorMat)
  floor.rotation.x = -Math.PI / 2
  floor.position.y = 0.0
  scene.add(floor)

  const dot = new THREE.Mesh(
    new THREE.CircleGeometry(0.07, 20),
    new THREE.MeshBasicMaterial({ color: 0x1a120c })
  )
  dot.rotation.x = -Math.PI / 2
  dot.position.y = 0.02
  scene.add(dot)

  const shadowCanvas = document.createElement('canvas')
  shadowCanvas.width = 256
  shadowCanvas.height = 256
  const sg = shadowCanvas.getContext('2d')
  const grd = sg.createRadialGradient(128, 90, 8, 128, 140, 120)
  grd.addColorStop(0, 'rgba(40,24,12,0.45)')
  grd.addColorStop(1, 'rgba(40,24,12,0)')
  sg.fillStyle = grd
  sg.fillRect(0, 0, 256, 256)
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.35, 1.7),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(shadowCanvas), transparent: true, depthWrite: false, toneMapped: false })
  )
  shadow.rotation.x = -Math.PI / 2
  shadow.position.set(0, 0.025, -0.35)
  scene.add(shadow)

  const obsTex = await loader.loadAsync(base + 'images/observer.png')
  obsTex.colorSpace = THREE.SRGBColorSpace
  obsTex.anisotropy = aniso
  obsTex.minFilter = THREE.LinearFilter
  obsTex.magFilter = THREE.LinearFilter
  obsTex.generateMipmaps = false
  const obsH = 1.78
  const obsW = obsH * (obsTex.image.width / Math.max(1, obsTex.image.height))
  const observer = new THREE.Mesh(
    new THREE.PlaneGeometry(obsW, obsH),
    new THREE.MeshBasicMaterial({ map: obsTex, transparent: true, alphaTest: 0.08, depthWrite: true, toneMapped: false })
  )
  observer.position.set(0, obsH / 2, 0.05)
  observer.rotation.y = Math.PI
  scene.add(observer)

  const drum = new THREE.Group()
  scene.add(drum)
  const geo = new THREE.PlaneGeometry(SCREEN_W, SCREEN_H, 24, 1)
  const screens = []
  const glowMats = SITES.map((site) => new THREE.MeshBasicMaterial({
    color: new THREE.Color(site.glow),
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false
  }))

  for (let row = 0; row < ROWS; row++) {
    const y = BOTTOM_Y + row * PITCH
    for (let col = 0; col < COLS; col++) {
      const siteIndex = (col + row) % SITES.length
      const angle = (col / COLS) * Math.PI * 2 + row * ARC
      const mesh = new THREE.Mesh(geo, materials[siteIndex])
      mesh.position.set(Math.sin(angle) * RADIUS, y, Math.cos(angle) * RADIUS)
      mesh.rotation.y = angle + Math.PI
      mesh.userData.site = siteIndex
      mesh.userData.homePos = mesh.position.clone()
      mesh.userData.homeQuat = mesh.quaternion.clone()
      mesh.userData.sharedMat = materials[siteIndex]
      const glow = new THREE.Mesh(geo, glowMats[siteIndex])
      glow.scale.set(1.1, 1.16, 1)
      glow.position.z = -0.05
      glow.visible = false
      mesh.add(glow)
      mesh.userData.glow = glow
      drum.add(mesh)
      screens.push(mesh)
    }
  }

  const raycaster = new THREE.Raycaster()
  const pointer = new THREE.Vector2()
  const dummy = new THREE.Object3D()
  const stagePos = new THREE.Vector3()
  const stageQuat = new THREE.Quaternion()
  const tmp = new THREE.Vector3()
  const tmp2 = new THREE.Vector3()
  const camDir = new THREE.Vector3()

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  let progress = 0
  let progressTarget = 0
  let prevTarget = 0
  let velocity = 0
  let rate = 1
  let mode = 'wall'
  let flight = 0
  let ready = false
  let frames = 0
  let fps = 60
  let fpsAccum = 0
  let fpsFrames = 0
  let glErrorCount = 0
  const clock = new THREE.Clock()

  function resize() {
    const w = window.innerWidth
    const h = window.innerHeight
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(w, h, false)
    canvas.style.width = w + 'px'
    canvas.style.height = h + 'px'
    camera.aspect = w / Math.max(1, h)
    camera.fov = w < 760 ? 68 : 58
    camera.updateProjectionMatrix()
  }

  function scrollTarget() {
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
    return clamp(window.scrollY / max, 0, 1)
  }

  function frameCamera(t) {
    const drop = smoother(clamp(t / 0.86, 0, 1))
    const settle = smoother(clamp((t - 0.58) / 0.42, 0, 1))
    const y = THREE.MathUtils.lerp(TOP_Y + 1.15, 1.58, drop)
    const z = THREE.MathUtils.lerp(0.0, -4.25, settle)
    const lookY = THREE.MathUtils.lerp(0.15, 1.42, settle)
    const lookZ = THREE.MathUtils.lerp(0.02, 8.2, settle)
    camera.position.set(0, y, z)
    camera.up.set(0, 1, 0)
    camera.lookAt(0, lookY, lookZ)
  }

  function stagePose() {
    camera.getWorldDirection(camDir)
    camera.updateMatrixWorld()
    const dist = window.innerWidth < 800 ? 4.4 : 6.15
    const lift = window.innerWidth < 800 ? 0.55 : 1.05
    stagePos.copy(camera.position).addScaledVector(camDir, dist)
    stagePos.addScaledVector(camera.up, lift)
    dummy.position.copy(stagePos)
    dummy.up.copy(camera.up)
    dummy.lookAt(camera.position)
    stageQuat.copy(dummy.quaternion)
  }

  function setDim(value, except) {
    for (let i = 0; i < screens.length; i++) {
      const m = screens[i]
      const mat = m.material
      if (mat.uniforms) mat.uniforms.uDim.value = m === except ? 1 : value
    }
  }

  function pull(mesh) {
    if (!mesh) return
    if (active && active !== mesh) forceHome(active)
    active = mesh
    const clone = mesh.userData.sharedMat.clone()
    clone.uniforms.uMap.value = mesh.userData.sharedMat.uniforms.uMap.value
    mesh.material = clone
    mesh.userData.glow.visible = true
    mesh.updateWorldMatrix(true, true)
    mesh.renderOrder = 10
    scene.attach(mesh)
    mode = 'pull'
    flight = 0
    setDim(0.55, mesh)
    if (hooks.onPull) hooks.onPull(mesh.userData.site)
  }

  function forceHome(mesh) {
    mesh.userData.glow.visible = false
    if (mesh.material !== mesh.userData.sharedMat) {
      mesh.material.dispose()
      mesh.material = mesh.userData.sharedMat
    }
    drum.attach(mesh)
    mesh.position.copy(mesh.userData.homePos)
    mesh.quaternion.copy(mesh.userData.homeQuat)
    mesh.scale.set(1, 1, 1)
    if (mesh.material.uniforms) mesh.material.uniforms.uCurve.value = 1
  }

  function closeScreen() {
    if (!active) return
    if (active.material.uniforms) active.material.uniforms.uCurve.value = 0
    drum.attach(active)
    mode = 'return'
    flight = 0
  }

  function bestMesh(siteIndex) {
    let best = null
    let bestScore = -Infinity
    for (let i = 0; i < screens.length; i++) {
      const m = screens[i]
      if (m.userData.site !== siteIndex || m === active) continue
      m.getWorldPosition(tmp)
      const dist = tmp.distanceTo(camera.position)
      tmp2.copy(camera.position).sub(tmp).normalize()
      const n = new THREE.Vector3(0, 0, 1).applyQuaternion(m.getWorldQuaternion(new THREE.Quaternion()))
      const score = n.dot(tmp2) * 2 - dist * 0.02
      if (score > bestScore) { bestScore = score; best = m }
    }
    return best || screens.find((m) => m.userData.site === siteIndex) || null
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
          site: m.userData.site
        }
      }
    }
    return best
  }

  resize()
  window.addEventListener('resize', resize)

  let pointerOn = false
  let px = 0
  let py = 0
  canvas.addEventListener('pointermove', (e) => { pointerOn = true; px = e.clientX; py = e.clientY })
  canvas.addEventListener('pointerleave', () => { pointerOn = false; canvas.style.cursor = 'default' })

  function tick() {
    const raw = clock.getDelta() || 0.016
    const dt = Math.min(0.05, raw)
    const followDt = Math.min(0.45, raw)
    progressTarget = scrollTarget()
    const inst = (progressTarget - prevTarget) / Math.max(raw, 1 / 120)
    prevTarget = progressTarget
    velocity += (inst - velocity) * (1 - Math.exp(-8 * followDt))
    progress += (progressTarget - progress) * (1 - Math.exp((reduce ? -28 : -5.5) * followDt))
    frameCamera(progress)

    const spin = 0.06 + Math.min(0.7, Math.abs(velocity) * 1.5)
    drum.rotation.y += (reduce ? 0 : spin) * dt

    const targetRate = 1 + Math.min(2.5, Math.abs(velocity) * 6.5)
    rate += (targetRate - rate) * (1 - Math.exp(-6 * followDt))
    for (let i = 0; i < videos.length; i++) {
      if (Math.abs(videos[i].playbackRate - rate) > 0.04) videos[i].playbackRate = rate
      if (videos[i].paused && videos[i].readyState >= 2) videos[i].play().catch(() => {})
    }

    const breathe = reduce ? 1 : 1 + Math.sin(clock.elapsedTime * 1.1) * 0.01
    observer.scale.y = breathe
    observer.position.y = (obsH * breathe) / 2

    if (mode === 'pull' && active) {
      flight += followDt
      stagePose()
      const k = 1 - Math.exp((reduce ? -24 : -5.4) * followDt)
      active.position.lerp(stagePos, k)
      active.quaternion.slerp(stageQuat, k)
      active.scale.lerp(tmp.set(1.35, 1.35, 1.35), k)
      if (active.material.uniforms) {
        active.material.uniforms.uCurve.value = THREE.MathUtils.lerp(active.material.uniforms.uCurve.value, 0, k)
      }
      if ((flight > 0.45 && active.position.distanceTo(stagePos) < 0.08) || flight > 1.2 || reduce) {
        mode = 'open'
        if (hooks.onArrive) hooks.onArrive(active.userData.site)
      }
    } else if (mode === 'return' && active) {
      flight += followDt
      const k = 1 - Math.exp(-5 * followDt)
      active.position.lerp(active.userData.homePos, k)
      active.quaternion.slerp(active.userData.homeQuat, k)
      active.scale.lerp(tmp.set(1, 1, 1), k)
      if (active.material.uniforms) {
        active.material.uniforms.uCurve.value = THREE.MathUtils.lerp(active.material.uniforms.uCurve.value, 1, k)
      }
      if (active.position.distanceTo(active.userData.homePos) < 0.05 || flight > 1.2 || reduce) {
        const mesh = active
        forceHome(mesh)
        active = null
        mode = 'wall'
        setDim(1, null)
        if (hooks.onClosed) hooks.onClosed()
      }
    } else if (mode === 'wall' && pointerOn) {
      const hit = pick(px, py)
      canvas.style.cursor = hit ? 'pointer' : 'default'
    }

    renderer.render(scene, camera)
    frames += 1
    fpsAccum += raw
    fpsFrames += 1
    if (fpsAccum >= 0.4) {
      fps = Math.round(fpsFrames / fpsAccum)
      fpsAccum = 0
      fpsFrames = 0
    }
    if (hooks.onFrame) hooks.onFrame(progress, fps, mode)
    if (!ready && frames === 2) {
      const err = gl.getError()
      if (err) glErrorCount += 1
      ready = true
      if (hooks.onReady) hooks.onReady()
    }
    requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)

  return {
    get ready() { return ready },
    get screenCount() { return screens.length },
    get progress() { return progress },
    get mode() { return mode },
    get glErrorCount() { return glErrorCount },
    get fps() { return fps },
    get activeSite() { return active ? active.userData.site : -1 },
    videosPlaying() {
      return videos.filter((v) => v.readyState >= 2 && !v.paused).length
    },
    openSite(index) { pull(bestMesh(index)) },
    closeScreen,
    nearestScreenPoint,
    clickAt(x, y) {
      if (mode !== 'wall') return null
      const mesh = pick(x, y)
      if (mesh) pull(mesh)
      return mesh
    },
    isOpen() { return mode === 'open' || mode === 'pull' },
    pixelRatio: () => renderer.getPixelRatio(),
    bufferSize: () => ({ w: canvas.width, h: canvas.height })
  }
}
