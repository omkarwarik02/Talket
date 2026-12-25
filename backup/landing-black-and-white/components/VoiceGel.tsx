import { useEffect, useRef } from 'react'

interface VoiceGelProps {
  className?: string
  /** Changing this makes the gel move as if the example were being spoken. */
  pulse?: string
}

const VERTEX = `#version 300 es
in vec2 corner;
void main() { gl_Position = vec4(corner, 0.0, 1.0); }`

const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 size;
uniform float time;
uniform float level;
uniform vec3 pointer; // x and y direction, then strength
out vec4 color;

// A sphere of gel. Slow swells keep it liquid, the voice adds finer ripples.
float gel(vec3 p) {
  vec3 n = normalize(p);
  float swell = sin(n.x * 2.4 + time * 0.8) * sin(n.y * 2.9 - time * 0.65) * sin(n.z * 2.2 + time * 0.5);
  swell += 0.45 * sin(n.y * 3.6 + n.x * 2.1 + time * 0.9);
  float ripple = sin(n.y * 9.0 + n.x * 5.0 - time * 5.0) * sin(n.x * 7.0 + time * 3.2);
  float pull = pow(max(dot(n, normalize(vec3(pointer.xy, 0.7))), 0.0), 3.0) * pointer.z;
  return length(p) - 1.0 - swell * (0.055 + 0.06 * level) - ripple * 0.028 * level - pull * 0.13;
}

vec3 normalAt(vec3 p) {
  vec2 e = vec2(0.002, 0.0);
  return normalize(vec3(
    gel(p + e.xyy) - gel(p - e.xyy),
    gel(p + e.yxy) - gel(p - e.yxy),
    gel(p + e.yyx) - gel(p - e.yyx)));
}

// Studio lights for the surface to reflect.
float studio(vec3 d) {
  float overhead = smoothstep(0.55, 0.8, d.y) * smoothstep(0.75, 0.35, abs(d.x + 0.1));
  float side = smoothstep(0.1, 0.03, abs(d.x + 0.72)) * smoothstep(0.65, 0.35, abs(d.y));
  float low = smoothstep(-0.55, -0.95, d.y) * 0.4;
  return overhead + side * 0.9 + low;
}

void main() {
  vec2 uv = (gl_FragCoord.xy * 2.0 - size) / size.y;
  vec3 eye = vec3(0.0, 0.0, 4.6);
  vec3 ray = normalize(vec3(uv * 1.3, -4.6));

  float along = 3.0;
  float nearest = 1.0;
  float d = 1.0;
  for (int i = 0; i < 56; i++) {
    d = gel(eye + ray * along);
    nearest = min(nearest, d);
    if (d < 0.001 || along > 6.2) break;
    along += d * 0.75;
  }

  float pixel = 2.6 / size.y;
  float cover = d < 0.001 ? 1.0 : 1.0 - smoothstep(0.0, pixel * 1.5, nearest);
  vec3 p = eye + ray * along;
  vec3 n = normalAt(p);
  float facing = clamp(dot(n, -ray), 0.0, 1.0);
  float rim = pow(1.0 - facing, 3.0);

  // Studio light bent through the gel gives the inside some depth.
  float inner = studio(refract(ray, n, 1.0 / 1.35) * vec3(2.4, 2.4, 1.0)) * 0.16 * facing;

  float light = studio(reflect(ray, n)) * (0.28 + 0.72 * rim);
  float glint = pow(max(dot(reflect(ray, n), normalize(vec3(-0.45, 0.75, 0.6))), 0.0), 90.0);
  // Light gathers on the far side of a clear, thick material.
  float glow = pow(max(dot(n, normalize(vec3(0.5, -0.75, 0.25))), 0.0), 2.5) * 0.42;
  float body = 0.045 + glow + rim * 0.75;

  float shade = clamp(body + inner + light + glint, 0.0, 1.0);
  color = vec4(vec3(shade) * cover, cover);
}`

function createProgram(gl: WebGL2RenderingContext) {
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
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error('VoiceGel:', gl.getProgramInfoLog(program))
    gl.deleteProgram(program)
    return null
  }
  return program
}

// How loudly the example is being spoken: the customer first, then Talket.
const speechLevel = (seconds: number) => {
  const turn = (start: number, end: number) =>
    seconds > start && seconds < end
      ? Math.sin((Math.PI * (seconds - start)) / (end - start)) ** 0.5
      : 0
  const syllables = 0.7 + 0.3 * Math.sin(seconds * 13)
  return 0.3 + 0.7 * syllables * Math.max(turn(0, 1.1), turn(1.2, 3.2))
}

/** A drop of gel that ripples with the example voices. Decorative. */
function VoiceGel({ className, pulse }: VoiceGelProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const spokenRef = useRef(0)

  useEffect(() => {
    spokenRef.current = performance.now()
  }, [pulse])

  useEffect(() => {
    const canvas = canvasRef.current
    const gl = canvas?.getContext('webgl2', { antialias: false })
    if (!canvas || !gl) return
    const program = createProgram(gl)
    if (!program) return

    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const corner = gl.getAttribLocation(program, 'corner')
    gl.enableVertexAttribArray(corner)
    gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0)
    gl.useProgram(program)
    const uniform = (name: string) => gl.getUniformLocation(program, name)
    const uniforms = {
      size: uniform('size'),
      time: uniform('time'),
      level: uniform('level'),
      pointer: uniform('pointer'),
    }

    const still = window.matchMedia('(prefers-reduced-motion: reduce)')
    const pointer = { x: 0, y: 0, strength: 0, toX: 0, toY: 0, toStrength: 0 }
    let level = 0.3
    let frame = 0
    let visible = false

    const draw = (now: number) => {
      const target = still.matches ? 0.6 : speechLevel((now - spokenRef.current) / 1000)
      level += (target - level) * (still.matches ? 1 : 0.18)
      pointer.x += (pointer.toX - pointer.x) * 0.07
      pointer.y += (pointer.toY - pointer.y) * 0.07
      pointer.strength += (pointer.toStrength - pointer.strength) * 0.07

      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform2f(uniforms.size, canvas.width, canvas.height)
      gl.uniform1f(uniforms.time, still.matches ? 2 : now / 1000)
      gl.uniform1f(uniforms.level, level)
      gl.uniform3f(uniforms.pointer, pointer.x, pointer.y, pointer.strength)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }

    const loop = (now: number) => {
      draw(now)
      frame = visible && !still.matches ? requestAnimationFrame(loop) : 0
    }
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(loop)
    }

    const resize = new ResizeObserver(() => {
      // Capped so a large drop stays smooth on slower graphics hardware.
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5, 900 / canvas.clientWidth)
      canvas.width = Math.round(canvas.clientWidth * ratio)
      canvas.height = Math.round(canvas.clientHeight * ratio)
      wake()
    })
    resize.observe(canvas)

    const watch = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) wake()
    })
    watch.observe(canvas)

    const onMove = (event: PointerEvent) => {
      if (!visible || still.matches) return
      const box = canvas.getBoundingClientRect()
      const x = (event.clientX - box.left - box.width / 2) / (box.width / 2)
      const y = -(event.clientY - box.top - box.height / 2) / (box.height / 2)
      pointer.toX = x
      pointer.toY = y
      // Leans towards a nearby pointer and lets go as it moves away.
      pointer.toStrength = Math.max(0, 1 - Math.hypot(x, y) / 2.6)
    }
    window.addEventListener('pointermove', onMove)
    still.addEventListener('change', wake)

    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      watch.disconnect()
      window.removeEventListener('pointermove', onMove)
      still.removeEventListener('change', wake)
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
    }
  }, [])

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />
}

export default VoiceGel
