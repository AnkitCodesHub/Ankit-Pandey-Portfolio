/* ==========================================================================
   The Sync Ring — hero signature object (decorative, aria-hidden)
   - Ray-marched brushed-metal torus with a blue rim light and a slow
     "sync pulse" travelling around it (a nod to Consnow's foreground sync loop).
   - No library: one fragment shader on a full-canvas triangle.
   - Pointer tilt uses a critically damped spring (damping 1.0, response 0.4s)
     that always continues from its current value and velocity.
   - Pauses when off-screen or when the tab is hidden; DPR capped at 1.5.
   Loaded only on capable desktops by main.js; the SVG fallback stays otherwise.
   ========================================================================== */

const VERT = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uTilt;
uniform vec3 uBase;
uniform vec3 uLight;
uniform vec3 uBg;

mat3 rotX(float a) { float c = cos(a), s = sin(a); return mat3(1.0, 0.0, 0.0, 0.0, c, s, 0.0, -s, c); }
mat3 rotZ(float a) { float c = cos(a), s = sin(a); return mat3(c, s, 0.0, -s, c, 0.0, 0.0, 0.0, 1.0); }
mat3 rotY(float a) { float c = cos(a), s = sin(a); return mat3(c, 0.0, -s, 0.0, 1.0, 0.0, s, 0.0, c); }

mat3 M;
const vec2 TORUS = vec2(1.0, 0.16);

float map(vec3 p) {
  vec3 q = M * p;
  vec2 t = vec2(length(q.xz) - TORUS.x, q.y);
  return length(t) - TORUS.y;
}

vec3 normalAt(vec3 p) {
  vec2 e = vec2(0.0015, 0.0);
  return normalize(vec3(
    map(p + e.xyy) - map(p - e.xyy),
    map(p + e.yxy) - map(p - e.yxy),
    map(p + e.yyx) - map(p - e.yyx)));
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / min(uRes.x, uRes.y);
  vec3 ro = vec3(0.0, 0.0, 4.4);
  vec3 rd = normalize(vec3(uv, -1.75));

  // Slow precession; the pulse below carries the sense of motion.
  float prec = uTime * 0.05;
  M = rotY(-0.35 + 0.12 * sin(prec)) * rotX(1.08 + uTilt.y) * rotZ(-0.42 + uTilt.x);

  float t = 0.0;
  float minD = 1e3;
  float tAtMin = 0.0;
  bool hit = false;
  for (int i = 0; i < 72; i++) {
    vec3 p = ro + rd * t;
    float d = map(p);
    if (d < minD) { minD = d; tAtMin = t; }
    if (d < 0.0008) { hit = true; break; }
    t += d;
    if (t > 8.0) break;
  }

  vec3 col = vec3(0.0);
  float alpha = 0.0;
  float px = 1.6 / min(uRes.x, uRes.y);

  vec3 p = ro + rd * (hit ? t : tAtMin);
  vec3 n = normalAt(p);
  vec3 v = -rd;
  vec3 q = M * p;

  vec3 L = normalize(vec3(-0.55, 0.75, 0.55));
  float diff = max(dot(n, L), 0.0);
  float spec = pow(max(dot(reflect(-L, n), v), 0.0), 56.0);
  float fres = pow(1.0 - max(dot(n, v), 0.0), 3.0);

  // Brushed metal: fine circumferential grain + soft studio environment.
  float ringAngle = atan(q.z, q.x);
  float tubeAngle = atan(q.y, length(q.xz) - TORUS.x);
  float grain = 0.5 + 0.5 * sin(tubeAngle * 90.0 + sin(ringAngle * 7.0) * 0.6);
  vec3 r = reflect(rd, n);
  float env = smoothstep(-0.3, 0.9, r.y) * 0.8 + 0.2 * smoothstep(0.2, 1.0, -r.x);

  col = uBg * 0.35
      + uBase * (0.16 + 0.42 * diff)
      + uBase * env * (0.62 + 0.12 * grain)
      + vec3(1.0) * spec * (0.75 + 0.25 * grain)
      + uLight * fres * 0.9;

  // Sync pulse: a soft band of light travelling once every 16s.
  float pa = uTime * 0.3927;
  float da = atan(sin(ringAngle - pa), cos(ringAngle - pa));
  float pulse = exp(-da * da * 10.0);
  col += uLight * pulse * (0.35 + 0.9 * fres + 0.4 * diff);

  if (hit) {
    alpha = 1.0;
  } else {
    alpha = 1.0 - smoothstep(0.0, px * tAtMin, minD); // anti-aliased silhouette
  }

  gl_FragColor = vec4(col * alpha, alpha);
}
`;

function hexToRgb(value, fallback) {
  const hex = (value || '').trim().replace('#', '');
  if (!/^[0-9a-f]{6}$/i.test(hex)) return fallback;
  return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
}

function compile(gl, type, src) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(log || 'shader compile failed');
  }
  return shader;
}

export function initSyncRing(stage) {
  if (!stage) return null;

  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
  if (!gl) return null;

  let program;
  try {
    program = gl.createProgram();
    gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERT));
    gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('link failed');
  } catch (err) {
    return null; // keep the static fallback
  }

  gl.useProgram(program);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(program, 'aPos');
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const u = {
    res: gl.getUniformLocation(program, 'uRes'),
    time: gl.getUniformLocation(program, 'uTime'),
    tilt: gl.getUniformLocation(program, 'uTilt'),
    base: gl.getUniformLocation(program, 'uBase'),
    light: gl.getUniformLocation(program, 'uLight'),
    bg: gl.getUniformLocation(program, 'uBg')
  };

  function readColors() {
    const cs = getComputedStyle(document.documentElement);
    gl.uniform3fv(u.base, hexToRgb(cs.getPropertyValue('--ring-base'), [0.54, 0.58, 0.65]));
    gl.uniform3fv(u.light, hexToRgb(cs.getPropertyValue('--ring-light'), [0.26, 0.52, 0.96]));
    gl.uniform3fv(u.bg, hexToRgb(cs.getPropertyValue('--ring-bg'), [0.05, 0.07, 0.09]));
  }
  readColors();
  new MutationObserver(readColors).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  const DPR = Math.min(window.devicePixelRatio || 1, 1.5);
  function resize() {
    const rect = stage.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width * DPR));
    const h = Math.max(1, Math.round(rect.height * DPR));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
      gl.uniform2f(u.res, w, h);
    }
  }
  new ResizeObserver(resize).observe(stage);
  resize();

  // ---- Critically damped spring for pointer tilt (Apple: damping 1.0, response 0.4) ----
  const RESPONSE = 0.4;
  const omega = (2 * Math.PI) / RESPONSE;
  const MAX_TILT = 0.2; // radians
  const spring = { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0 };

  function onPointerMove(e) {
    if (e.pointerType === 'touch') return;
    const rect = stage.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const nx = Math.max(-1, Math.min(1, (e.clientX - cx) / (window.innerWidth / 2)));
    const ny = Math.max(-1, Math.min(1, (e.clientY - cy) / (window.innerHeight / 2)));
    spring.tx = nx * MAX_TILT;
    spring.ty = ny * MAX_TILT;
  }
  function onPointerLeave() {
    spring.tx = 0;
    spring.ty = 0;
  }
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  document.documentElement.addEventListener('pointerleave', onPointerLeave);

  function stepSpring(dt) {
    // a = -ω²(x − target) − 2ζω·v, ζ = 1 (no overshoot); semi-implicit Euler
    const ax = -omega * omega * (spring.x - spring.tx) - 2 * omega * spring.vx;
    const ay = -omega * omega * (spring.y - spring.ty) - 2 * omega * spring.vy;
    spring.vx += ax * dt;
    spring.vy += ay * dt;
    spring.x += spring.vx * dt;
    spring.y += spring.vy * dt;
  }

  let visible = true;
  let running = false;
  let last = 0;
  let clock = 0;

  function frame(now) {
    if (!running) return;
    const dt = Math.min((now - last) / 1000, 1 / 30);
    last = now;
    clock += dt;
    stepSpring(dt);
    gl.uniform1f(u.time, clock);
    gl.uniform2f(u.tilt, spring.x, -spring.y);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    requestAnimationFrame(frame);
  }

  function update() {
    const shouldRun = visible && document.visibilityState === 'visible';
    if (shouldRun && !running) {
      running = true;
      last = performance.now();
      requestAnimationFrame(frame);
    } else if (!shouldRun) {
      running = false;
    }
  }

  new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
    update();
  }).observe(stage);
  document.addEventListener('visibilitychange', update);

  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    running = false;
    stage.classList.remove('is-live');
  });

  stage.appendChild(canvas);
  // First frame, then cross-fade from the static fallback.
  gl.uniform1f(u.time, 0);
  gl.uniform2f(u.tilt, 0, 0);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  requestAnimationFrame(() => stage.classList.add('is-live'));
  update();

  return { canvas };
}
