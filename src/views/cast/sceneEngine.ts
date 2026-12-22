import type { HomeTheme } from '../../lib/homeTheme'

/** 背景絵のうち画面に映る範囲（CSS の object-fit: cover と同じ計算） */
interface View {
  width: number
  height: number
  scale: number
  offsetX: number
  offsetY: number
}

export interface SceneTargets {
  background: HTMLCanvasElement
  back: HTMLCanvasElement
  front: HTMLCanvasElement
}

const IMAGE_W = 1280
const IMAGE_H = 720
/** 縦向きのとき、絵のどこを中心に見せるか（CSS の object-position と合わせる） */
export const PORTRAIT_FOCUS = 0.306

const VERTEX = `attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}`
// 木の部分（wind が白い所）だけを風でゆらす
const FRAGMENT = `precision highp float;varying vec2 v;uniform sampler2D img,wind;uniform vec4 crop;uniform float t;
void main(){vec2 u=crop.xy+vec2(v.x,1.-v.y)*crop.zw;float m=texture2D(wind,u).r;float gust=.65+.35*sin(t*.45+u.x*2.);
vec2 d=vec2(sin(t*1.25+u.x*13.+u.y*8.)+.5*sin(t*2.6+u.x*37.+u.y*21.),.6*sin(t*1.6+u.x*17.-u.y*11.)+.35*sin(t*3.1+u.x*43.));
gl_FragColor=vec4(texture2D(img,u+d*m*gust*vec2(.0042,.0052)).rgb,1.);}`

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error(`読み込めません: ${src}`))
    image.src = src
  })
}

function createWind(
  canvas: HTMLCanvasElement,
  image: HTMLImageElement,
  mask: HTMLImageElement,
) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false })
  if (!gl) return null
  const program = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type)
    if (!shader) return null
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
    gl.STATIC_DRAW,
  )
  const position = gl.getAttribLocation(program, 'p')
  gl.enableVertexAttribArray(position)
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)
  ;[image, mask].forEach((source, unit) => {
    gl.activeTexture(gl.TEXTURE0 + unit)
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, source)
  })
  gl.uniform1i(gl.getUniformLocation(program, 'img'), 0)
  gl.uniform1i(gl.getUniformLocation(program, 'wind'), 1)
  const crop = gl.getUniformLocation(program, 'crop')
  const time = gl.getUniformLocation(program, 't')
  return (view: View, t: number) => {
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.uniform4f(
      crop,
      -view.offsetX / (IMAGE_W * view.scale),
      -view.offsetY / (IMAGE_H * view.scale),
      view.width / (IMAGE_W * view.scale),
      view.height / (IMAGE_H * view.scale),
    )
    gl.uniform1f(time, t)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
  }
}

type Kind = 'petal' | 'maple' | 'snow' | 'gold' | 'firefly' | 'ember'

const PARTICLES: Record<
  HomeTheme,
  { kind: Kind; colors: string[]; count: number }[]
> = {
  spring: [{ kind: 'petal', colors: ['#ffd3e0', '#ffb7cd', '#ffe6ee'], count: 46 }],
  summer: [{ kind: 'firefly', colors: ['#e6ff8a'], count: 22 }],
  autumn: [
    { kind: 'maple', colors: ['#d8391c', '#ef7b22', '#f7b13c', '#a81f16'], count: 32 },
  ],
  halloween: [
    { kind: 'maple', colors: ['#e8761c', '#8b3a86'], count: 12 },
    { kind: 'ember', colors: ['#ffb347'], count: 20 },
  ],
  winter: [{ kind: 'snow', colors: ['#ffffff'], count: 80 }],
  christmas: [{ kind: 'snow', colors: ['#ffffff'], count: 80 }],
  newyear: [
    { kind: 'gold', colors: ['#fffbe0', '#d9342b', '#c98a12'], count: 40 },
    { kind: 'petal', colors: ['#ffd9dc', '#e6455c'], count: 14 },
  ],
}

interface Particle {
  kind: Kind
  color: string
  x: number
  y: number
  /** 0=奥, 1=手前 */
  depth: number
  phase: number
  spin: number
}

const random = (min: number, max: number) => min + Math.random() * (max - min)

const mapleLeaf = (() => {
  const points = 5
  const outline: [number, number][] = []
  for (let i = 0; i <= points * 2; i++) {
    const angle = Math.PI * (-1.28 + (1.56 * i) / (points * 2))
    const radius = i % 2 ? 1 - Math.abs(i - points) * 0.05 : 0.36
    outline.push([Math.cos(angle) * radius, Math.sin(angle) * radius])
  }
  return outline
})()

function drawParticle(
  ctx: CanvasRenderingContext2D,
  p: Particle,
  size: number,
  t: number,
) {
  ctx.fillStyle = p.color
  if (p.kind === 'snow') {
    ctx.globalAlpha = 0.55 + p.depth * 0.4
    ctx.beginPath()
    ctx.arc(p.x, p.y, size * 0.38, 0, 7)
    ctx.fill()
    return
  }
  if (p.kind === 'firefly' || p.kind === 'ember') {
    const pulse = 0.5 + 0.5 * Math.sin(t * 2 + p.phase * 5)
    const radius = size * 0.95
    const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, radius)
    glow.addColorStop(0, p.color)
    glow.addColorStop(0.25, p.color)
    glow.addColorStop(1, 'rgba(255,200,80,0)')
    ctx.globalAlpha = 0.2 + pulse * 0.7
    ctx.fillStyle = glow
    ctx.fillRect(p.x - radius, p.y - radius, radius * 2, radius * 2)
    return
  }
  ctx.save()
  ctx.translate(p.x, p.y)
  ctx.rotate(p.phase + t * p.spin)
  // ひらひら裏返る動き
  const flip = Math.cos(t * p.spin * 2.3 + p.phase * 3)
  ctx.scale(1, Math.sign(flip || 1) * Math.max(0.25, Math.abs(flip)))
  ctx.globalAlpha = 0.7 + p.depth * 0.3
  ctx.beginPath()
  if (p.kind === 'maple') {
    const r = size * 0.75
    mapleLeaf.forEach(([x, y], i) =>
      i ? ctx.lineTo(x * r, y * r) : ctx.moveTo(x * r, y * r),
    )
    ctx.lineTo(r * 0.06, r * 0.95)
    ctx.lineTo(-r * 0.06, r * 0.95)
  } else if (p.kind === 'gold') {
    ctx.rect(-size * 0.3, -size * 0.3, size * 0.6, size * 0.6)
  } else {
    const r = size * 0.7
    ctx.moveTo(0, r)
    ctx.bezierCurveTo(-r, r * 0.3, -r * 0.7, -r * 0.8, -r * 0.18, -r)
    ctx.lineTo(0, -r * 0.72)
    ctx.lineTo(r * 0.18, -r)
    ctx.bezierCurveTo(r * 0.7, -r * 0.8, r, r * 0.3, 0, r)
  }
  ctx.fill()
  ctx.restore()
}

function moveParticle(p: Particle, view: View, dt: number, t: number) {
  const unit = view.height / 700
  const gust = 0.7 + 0.5 * Math.sin(t * 0.45)
  if (p.kind === 'firefly' || p.kind === 'ember') {
    p.x += Math.sin(t * 0.7 + p.phase * 9) * 16 * unit * dt
    p.y += (Math.cos(t * 0.9 + p.phase * 7) * 12 - (p.kind === 'ember' ? 22 : 3)) * unit * dt
  } else {
    const fall = p.kind === 'snow' ? 34 : 42
    const drift = p.kind === 'snow' ? 8 : 34
    p.y += (fall * (0.6 + p.depth) + Math.sin(t * 1.7 + p.phase) * 10) * unit * dt
    p.x -= (drift * gust * (0.5 + p.depth) + Math.sin(t * 1.2 + p.phase * 2) * 16) * unit * dt
  }
  const margin = 30
  if (p.y > view.height + margin) {
    p.y = -margin
    p.x = random(0, view.width * 1.15)
  } else if (p.y < -margin) p.y = view.height + margin
  if (p.x < -margin) p.x = view.width + margin
  else if (p.x > view.width * 1.2 + margin) p.x = -margin
}

interface Light {
  x: number
  y: number
  color: string
  phase: number
  size: number
}

const LIGHT_COLORS = ['#ffd76a', '#ff5f57', '#7dff9a', '#7cc8ff', '#fff3c4']

/** 木のある場所にイルミネーションを散らす（座標は背景絵の px） */
function treeLights(mask: HTMLImageElement): Light[] {
  const w = 160
  const h = 90
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  if (!ctx) return []
  ctx.drawImage(mask, 0, 0, w, h)
  const data = ctx.getImageData(0, 0, w, h).data
  const lights: Light[] = []
  for (let tries = 0; tries < 6000 && lights.length < 190; tries++) {
    const x = Math.floor(Math.random() * w)
    const y = Math.floor(Math.random() * h)
    if (data[(y * w + x) * 4] < 170) continue
    lights.push({
      x: ((x + Math.random()) / w) * IMAGE_W,
      y: ((y + Math.random()) / h) * IMAGE_H,
      color: LIGHT_COLORS[lights.length % LIGHT_COLORS.length],
      phase: random(0, 6.3),
      size: random(2.6, 4.6),
    })
  }
  return lights
}

function drawLight(ctx: CanvasRenderingContext2D, light: Light, s: number, t: number) {
  const on = 0.35 + 0.65 * Math.max(0, Math.sin(t * 1.8 + light.phase))
  ctx.fillStyle = light.color
  ctx.globalAlpha = on * 0.16
  ctx.beginPath()
  ctx.arc(light.x, light.y, light.size * s * 2.6, 0, 7)
  ctx.fill()
  ctx.globalAlpha = 0.35 + on * 0.65
  ctx.beginPath()
  ctx.arc(light.x, light.y, light.size * s * 0.75, 0, 7)
  ctx.fill()
}

function drawGarland(ctx: CanvasRenderingContext2D, view: View, t: number) {
  const s = view.scale
  const spans = Math.max(2, Math.round(view.width / (300 * s)))
  const span = view.width / spans
  const top = view.height * 0.19
  for (let i = 0; i < spans; i++) {
    const at = (u: number) => ({
      x: (i + u) * span,
      y: top + Math.sin(Math.PI * u) * span * 0.17,
    })
    ctx.globalAlpha = 0.8
    ctx.strokeStyle = '#10251a'
    ctx.lineWidth = 2 * s
    ctx.beginPath()
    for (let k = 0; k <= 16; k++) {
      const { x, y } = at(k / 16)
      if (k) ctx.lineTo(x, y)
      else ctx.moveTo(x, y)
    }
    ctx.stroke()
    for (let k = 0; k < 9; k++) {
      const { x, y } = at((k + 0.5) / 9)
      const n = i * 9 + k
      drawLight(
        ctx,
        { x, y: y + 5 * s, color: LIGHT_COLORS[n % 4], phase: n * 1.7, size: 7 },
        s,
        t,
      )
    }
  }
}

interface Firework {
  x: number
  y: number
  born: number
  color: string
  radius: number
}

function drawFireworks(
  ctx: CanvasRenderingContext2D,
  list: Firework[],
  view: View,
  t: number,
) {
  const last = list[list.length - 1]
  if (!last || t - last.born > 1.3) {
    list.push({
      // 横向きは右側がボタンで隠れるので、キャラのまわりに上げる
      x: view.width * (view.width > view.height ? random(0.08, 0.48) : random(0.08, 0.92)),
      y: view.height * random(0.1, 0.32),
      born: t,
      color: ['#ffd76a', '#ff7a9c', '#8fd0ff', '#b6ff9e', '#ffb3f0'][
        Math.floor(Math.random() * 5)
      ],
      radius: Math.min(view.width, view.height) * random(0.17, 0.27),
    })
  }
  while (list.length && t - list[0].born > 2.4) list.shift()
  for (const f of list) {
    const age = (t - f.born) / 2.4
    const spread = 1 - (1 - age) ** 3
    ctx.fillStyle = f.color
    for (let ring = 1; ring <= 3; ring++) {
      const count = 10 * ring
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + ring
        for (let tail = 0; tail < 4; tail++) {
          const r = f.radius * (ring / 3) * Math.max(0, spread - tail * 0.035)
          ctx.globalAlpha = (1 - age) ** 1.3 * (1 - tail * 0.22)
          ctx.beginPath()
          ctx.arc(
            f.x + Math.cos(a) * r,
            f.y + Math.sin(a) * r + age * age * f.radius * 0.35,
            (2.6 - tail * 0.45) * view.scale,
            0,
            7,
          )
          ctx.fill()
        }
      }
    }
  }
}

function drawBats(ctx: CanvasRenderingContext2D, view: View, t: number) {
  ctx.globalAlpha = 0.92
  ctx.fillStyle = '#12071c'
  for (let i = 0; i < 6; i++) {
    const s = (13 + (i % 3) * 6) * view.scale
    const lane = view.width + 160
    const x = ((t * (38 + i * 9) * view.scale + i * 217 * view.scale) % lane) - 80
    const y =
      view.height * (0.15 + (i % 4) * 0.055) +
      Math.sin(t * 1.4 + i * 2) * 14 * view.scale
    const flap = Math.sin(t * 9 + i) * 0.7
    ctx.beginPath()
    ctx.ellipse(x, y, s * 0.24, s * 0.42, 0, 0, 7)
    ctx.fill()
    for (const side of [-1, 1]) {
      ctx.beginPath()
      ctx.moveTo(x, y - s * 0.2)
      ctx.quadraticCurveTo(x + side * s * 0.8, y - s * (0.9 * flap + 0.35), x + side * s * 1.7, y - s * flap)
      ctx.quadraticCurveTo(x + side * s * 1.2, y + s * (0.1 - flap * 0.4), x + side * s * 0.9, y + s * 0.4)
      ctx.quadraticCurveTo(x + side * s * 0.5, y + s * 0.05, x, y + s * 0.3)
      ctx.fill()
    }
  }
}

/** 背景の動きを始める。戻り値を呼ぶと止まる。 */
export function startHomeScene(
  targets: SceneTargets,
  theme: HomeTheme,
  imageSrc: string,
  maskSrc: string,
): () => void {
  const back = targets.back.getContext('2d')
  const front = targets.front.getContext('2d')
  if (!back || !front) return () => undefined

  let stopped = false
  let frame = 0
  let previous = 0
  let clock = 0
  let view: View | null = null
  let drawWind: ReturnType<typeof createWind> = null
  let trees: Light[] = []
  const fireworks: Firework[] = []
  const particles: Particle[] = []

  function resize() {
    const width = targets.back.clientWidth
    const height = targets.back.clientHeight
    if (!width || !height) return
    const ratio = Math.min(window.devicePixelRatio || 1, 2)
    for (const canvas of Object.values(targets) as HTMLCanvasElement[]) {
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
    }
    back!.setTransform(ratio, 0, 0, ratio, 0, 0)
    front!.setTransform(ratio, 0, 0, ratio, 0, 0)
    const scale = Math.max(width / IMAGE_W, height / IMAGE_H)
    const focus = height >= width ? PORTRAIT_FOCUS : 0.5
    const first = !view
    view = {
      width,
      height,
      scale,
      offsetX: (width - IMAGE_W * scale) * focus,
      offsetY: (height - IMAGE_H * scale) * 0.5,
    }
    if (first) {
      const density = width > height ? 1 : 0.7
      for (const group of PARTICLES[theme]) {
        for (let i = 0; i < group.count * density; i++) {
          particles.push({
            kind: group.kind,
            color: group.colors[i % group.colors.length],
            x: random(0, width),
            y: random(0, height),
            depth: Math.random(),
            phase: random(0, 6.3),
            spin: random(0.4, 1.3) * (i % 2 ? 1 : -1),
          })
        }
      }
    }
  }

  function render(now: number) {
    if (stopped) return
    frame = requestAnimationFrame(render)
    // 電池の節約のため約30コマ/秒に抑える
    if (now - previous < 30 || !view) return
    const dt = Math.min((now - previous) / 1000, 0.1)
    previous = now
    clock += dt
    const t = clock
    drawWind?.(view, t)
    back!.clearRect(0, 0, view.width, view.height)
    front!.clearRect(0, 0, view.width, view.height)
    if (theme === 'summer') drawFireworks(back!, fireworks, view, t)
    if (theme === 'halloween') drawBats(back!, view, t)
    if (theme === 'christmas') {
      back!.save()
      back!.translate(view.offsetX, view.offsetY)
      back!.scale(view.scale, view.scale)
      for (const light of trees) drawLight(back!, light, 1, t)
      back!.restore()
      drawGarland(back!, view, t)
    }
    for (const p of particles) {
      moveParticle(p, view, dt, t)
      const size = (7 + p.depth * 11) * (view.height / 700)
      // 手前の 1 割だけキャラの前を通す
      drawParticle(p.depth > 0.9 ? front! : back!, p, size, t)
    }
    back!.globalAlpha = 1
    front!.globalAlpha = 1
  }

  const observer = new ResizeObserver(resize)
  observer.observe(targets.back)
  resize()
  frame = requestAnimationFrame(render)

  Promise.all([loadImage(imageSrc), loadImage(maskSrc)])
    .then(([image, mask]) => {
      if (stopped) return
      if (theme === 'christmas') trees = treeLights(mask)
      drawWind = createWind(targets.background, image, mask)
      // 描けたときだけ canvas を見せる。だめなら下の静止画がそのまま見える
      if (drawWind && view) {
        drawWind(view, clock)
        targets.background.style.opacity = '1'
      }
    })
    .catch(() => undefined)

  return () => {
    stopped = true
    cancelAnimationFrame(frame)
    observer.disconnect()
  }
}
