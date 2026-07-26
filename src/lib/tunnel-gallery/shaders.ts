/* ─────────────────────────────────────────────────────────────────────────
   Volumetric ember beam — GLSL, ported verbatim from v1.

   Two nested open cylinders on the ring axis (additive, depthWrite:false):
   an OUTER fresnel-edged glow shell + an INNER hot core line, both animated by
   flowing simplex-fbm noise. The crimson/orange → ember retint is done purely
   via the colour UNIFORMS in config.ts (COLOR_CORE / MID / HOT), so the shader
   maths is unchanged from the verified v1 build.
   ------------------------------------------------------------------------ */

/* Ashima/Gustavson simplex 3D noise + fbm (public domain). */
export const NOISE_GLSL = /* glsl */ `
vec4 permute(vec4 x){return mod(((x*34.0)+1.0)*x, 289.0);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159 - 0.85373472095314 * r;}
float snoise(vec3 v){
  const vec2 C = vec2(1.0/6.0, 1.0/3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i  = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + 1.0 * C.xxx;
  vec3 x2 = x0 - i2 + 2.0 * C.xxx;
  vec3 x3 = x0 - 1.0 + 3.0 * C.xxx;
  i = mod(i, 289.0);
  vec4 p = permute(permute(permute(
      i.z + vec4(0.0, i1.z, i2.z, 1.0))
    + i.y + vec4(0.0, i1.y, i2.y, 1.0))
    + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 1.0/7.0;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z *ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ *ns.x + ns.yyyy;
  vec4 y = y_ *ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0)*2.0 + 1.0;
  vec4 s1 = floor(b1)*2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
}
float fbm(vec3 p){
  float s = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++){ s += a * snoise(p); p *= 2.02; a *= 0.5; }
  return s * 0.5 + 0.5;
}`;

export const BEAM_VERT = /* glsl */ `
varying vec2 vUv;
varying vec3 vViewNormal;
varying vec3 vViewPos;
void main(){
  vUv = uv;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vViewPos = mv.xyz;
  vViewNormal = normalize(normalMatrix * normal);
  gl_Position = projectionMatrix * mv;
}`;

export const OUTER_FRAG = /* glsl */ `
uniform float uTime; uniform float uIntensity; uniform float uFlow; uniform float uOpacity;
uniform vec3 uCore; uniform vec3 uMid; uniform vec3 uHot;
varying vec2 vUv; varying vec3 vViewNormal; varying vec3 vViewPos;
${NOISE_GLSL}
void main(){
  vec3 V = normalize(-vViewPos);
  float fres = pow(clamp(1.0 - abs(dot(normalize(vViewNormal), V)), 0.0, 1.0), 1.55);
  float flow = fbm(vec3(vUv.x * 3.0, vUv.y * 2.6 - uTime * uFlow, uTime * 0.14));
  float streak = fbm(vec3(vUv.x * 9.0, vUv.y * 6.5 - uTime * uFlow * 1.7, 3.1));
  float heat = clamp(fres * 0.72 + flow * 0.55, 0.0, 1.0);
  vec3 col = mix(uCore, uMid, smoothstep(0.18, 0.72, heat));
  col = mix(col, uHot, smoothstep(0.62, 1.0, heat * 0.78 + streak * 0.32));
  float ends = smoothstep(0.02, 0.22, vUv.y) * smoothstep(0.02, 0.22, 1.0 - vUv.y);
  float alpha = (fres * 0.82 + flow * 0.36) * uIntensity * uOpacity * ends;
  gl_FragColor = vec4(col * (0.55 + 0.7 * flow), clamp(alpha, 0.0, 1.0));
}`;

export const CORE_FRAG = /* glsl */ `
uniform float uTime; uniform float uIntensity; uniform float uFlow; uniform float uOpacity;
uniform vec3 uMid; uniform vec3 uHot;
varying vec2 vUv; varying vec3 vViewNormal; varying vec3 vViewPos;
${NOISE_GLSL}
void main(){
  vec3 V = normalize(-vViewPos);
  float fres = pow(clamp(1.0 - abs(dot(normalize(vViewNormal), V)), 0.0, 1.0), 1.2);
  float flow = fbm(vec3(vUv.x * 2.2, vUv.y * 4.4 - uTime * uFlow * 1.4, uTime * 0.2));
  vec3 col = mix(uMid, uHot, smoothstep(0.28, 0.96, flow * 0.72 + 0.4));
  float ends = smoothstep(0.03, 0.26, vUv.y) * smoothstep(0.03, 0.26, 1.0 - vUv.y);
  float alpha = (0.3 + 0.36 * flow + 0.24 * fres) * uIntensity * uOpacity * ends;
  gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
}`;
