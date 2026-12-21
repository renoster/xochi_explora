// The globe on the graphics chip (WebGL): the same picture as globeRender.ts, but every pixel is worked out in
// parallel by a fragment shader, so turning the Earth costs well under a millisecond instead of 30–150 ms.
// The CPU version in globeRender.ts stays as the fallback (and as the reference the tests compare with).
import { DAY, E, MH, MW, NIGHT, continentLook, type RGB } from './globeRender';

export interface GLPaint {
  S: number;
  lat0: number;
  lon0: number;
  /** Day and night: the Sun's direction (see sun.ts toVec). Continents: null. */
  sun: readonly [number, number, number] | null;
  /** Continent mode only. */
  colours?: readonly RGB[];
  lit?: number;
  glow?: number;
  placed?: readonly boolean[] | null;
}

const N = 8; // room for 7 continents

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAG = `precision highp float;
uniform sampler2D uMask;
uniform float uS;
uniform vec2 uView;      // sin(lat0), cos(lat0)
uniform float uLon0;
uniform int uMode;       // 0 = day and night, 1 = continents
uniform vec3 uSun;       // day: Sun in the view's frame (right, up-before-tilt, forward)
uniform vec3 uDaySea, uDayLand, uDayIce, uNightSea, uNightLand, uNightIce;
uniform vec3 uSea;
uniform vec3 uNormal[${N}], uShadow[${N}], uRim[${N}];
uniform float uEmpty[${N}];
const float PI = 3.14159265358979;
const float TWO_PI = 6.28318530717959;
const vec2 MAP = vec2(${MW}.0, ${MH}.0);

float cell(vec2 uv, vec2 off) { return floor(texture2D(uMask, uv + off / MAP).r * 255.0 + 0.5); }

void main(){
  float R = uS * 0.5 - 1.0;
  float xv = (gl_FragCoord.x - uS * 0.5) / R;
  float yv = (gl_FragCoord.y - uS * 0.5) / R;
  float rr = xv * xv + yv * yv;
  if (rr > 1.0) { gl_FragColor = vec4(0.0); return; }
  float z = sqrt(max(0.0, 1.0 - rr));
  float shade = 0.72 + 0.28 * z;
  float alpha = rr > 0.985 ? floor(max(0.0, (1.0 - rr) / 0.015) * 255.0 + 0.5) / 255.0 : 1.0;
  float up = z * uView.x + yv * uView.y;
  float fwd = z * uView.y - yv * uView.x;
  float lon = uLon0 + atan(xv, fwd) + PI;
  lon -= TWO_PI * floor(lon / TWO_PI);
  float mx = min(MAP.x - 1.0, floor(lon / TWO_PI * MAP.x));
  float my = min(MAP.y - 1.0, floor(acos(clamp(up, -1.0, 1.0)) / PI * MAP.y));
  vec2 uv = (vec2(mx, my) + 0.5) / MAP;
  float v = cell(uv, vec2(0.0));
  vec3 c;
  if (uMode == 0) {
    vec3 a = uDaySea, b = uNightSea;
    if (v > 0.5) {
      if (my < ${Math.floor(((90 - 72) / 180) * MH)}.0 || my > ${Math.ceil(((90 + 60) / 180) * MH)}.0) { a = uDayIce; b = uNightIce; }
      else { a = uDayLand; b = uNightLand; }
    }
    float dotp = xv * uSun.x + up * uSun.y + fwd * uSun.z;
    float t = clamp((dotp + 0.06) / 0.16, 0.0, 1.0);
    t = t * t * (3.0 - 2.0 * t);
    c = mix(b, a, t);
  } else {
    c = uSea;
    if (v > 0.5) {
      for (int i = 0; i < ${N}; i++) {
        if (float(i) + 1.0 == v) {
          if (uEmpty[i] > 0.5) {
            bool rim = cell(uv, vec2(${E}.0, 0.0)) != v || cell(uv, vec2(-${E}.0, 0.0)) != v ||
                       cell(uv, vec2(0.0, ${E}.0)) != v || cell(uv, vec2(0.0, -${E}.0)) != v;
            c = rim ? uRim[i] : uShadow[i];
          } else c = uNormal[i];
        }
      }
    }
  }
  c *= shade;
  gl_FragColor = vec4(c / 255.0 * alpha, alpha); // premultiplied
}`;

export interface GlobeGL {
  paint(p: GLPaint, mask: Uint8Array, maskId: string): void;
  dispose(): void;
}

/** null when the browser has no WebGL (or it fails): the caller then paints with the CPU. */
export function createGlobeGL(canvas: HTMLCanvasElement, onLost: () => void): GlobeGL | null {
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true, antialias: false, depth: false, stencil: false, alpha: true, preserveDrawingBuffer: true }) as WebGLRenderingContext | null;
  if (!gl) return null;
  const sh = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader');
    return s;
  };
  let prog: WebGLProgram;
  try {
    prog = gl.createProgram()!;
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('link');
  } catch (e) {
    console.warn('globe: WebGL shader failed, using the CPU', e);
    return null;
  }
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]] as const)
    gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  const U = (n: string) => gl.getUniformLocation(prog, n);
  const u = { S: U('uS'), view: U('uView'), lon0: U('uLon0'), mode: U('uMode'), sun: U('uSun'), mask: U('uMask'), sea: U('uSea'), normal: U('uNormal'), shadow: U('uShadow'), rim: U('uRim'), empty: U('uEmpty') };
  const rgb = (name: string, c: RGB) => gl.uniform3f(U(name), c[0], c[1], c[2]);
  gl.uniform1i(u.mask, 0);
  rgb('uDaySea', DAY.sea); rgb('uDayLand', DAY.land); rgb('uDayIce', DAY.ice);
  rgb('uNightSea', NIGHT.sea); rgb('uNightLand', NIGHT.land); rgb('uNightIce', NIGHT.ice);
  rgb('uSea', DAY.sea);

  let loaded = '';
  const lost = (e: Event) => { e.preventDefault(); onLost(); };
  canvas.addEventListener('webglcontextlost', lost);

  return {
    paint(p, mask, maskId) {
      if (gl.isContextLost()) return;
      if (loaded !== maskId) {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, MW, MH, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, mask);
        loaded = maskId;
      }
      const RAD = Math.PI / 180;
      gl.viewport(0, 0, p.S, p.S);
      gl.uniform1f(u.S, p.S);
      gl.uniform2f(u.view, Math.sin(p.lat0 * RAD), Math.cos(p.lat0 * RAD));
      gl.uniform1f(u.lon0, p.lon0 * RAD);
      if (p.sun) {
        const sl = Math.sin(p.lon0 * RAD), cl = Math.cos(p.lon0 * RAD);
        gl.uniform1i(u.mode, 0);
        gl.uniform3f(u.sun, cl * p.sun[0] - sl * p.sun[2], p.sun[1], sl * p.sun[0] + cl * p.sun[2]);
      } else {
        const look = continentLook(p.colours!, p.lit ?? 0, p.placed ?? null, p.glow ?? 0);
        const pad = (f: (l: (typeof look)[number]) => RGB | number, size: number) => {
          const a = new Float32Array(N * size);
          look.forEach((l, i) => { const v = f(l); if (typeof v === 'number') a[i] = v; else a.set(v, i * 3); });
          return a;
        };
        gl.uniform1i(u.mode, 1);
        gl.uniform3fv(u.normal, pad((l) => l.normal, 3));
        gl.uniform3fv(u.shadow, pad((l) => l.shadow, 3));
        gl.uniform3fv(u.rim, pad((l) => l.rim, 3));
        gl.uniform1fv(u.empty, pad((l) => (l.empty ? 1 : 0), 1));
      }
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    dispose() {
      canvas.removeEventListener('webglcontextlost', lost);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
  };
}
