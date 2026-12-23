// Remotion Effects Library by Saint (David Adeyemi) · https://effects.davidade.xyz · MIT License

import React, { useEffect, useRef } from 'react';
import { Renderer, Program, Mesh, Triangle } from 'ogl';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';

/* ---- inlined from MoltenMetal.tsx (verbatim) ---- */

const hexToRgb = (hex: string) => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return [1, 1, 1];
  return [parseInt(result[1], 16) / 255, parseInt(result[2], 16) / 255, parseInt(result[3], 16) / 255];
};

const colorModeToFloat = (mode: string) => (mode === 'ember' ? 1 : mode === 'frost' ? 2 : 0);

const vertex = `#version 300 es
in vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const fragment = `#version 300 es
precision highp float;
uniform vec2 iResolution;
uniform float iTime;
uniform float uSpeed;
uniform float uScale;
uniform float uDetail;
uniform float uGlow;
uniform float uCoreSize;
uniform float uSwirl;
uniform float uFold;
uniform float uBlackPoint;
uniform float uBrightness;
uniform float uColorMode;
uniform float uGrain;
uniform float uGrainIntensity;
uniform float uOpacity;
uniform vec2 uMouse;
uniform float uMouseStrength;
uniform bool uEnableMouse;
uniform vec3 uColor1;
uniform vec3 uColor2;
uniform vec3 uColor3;
uniform vec3 uBackgroundColor;
uniform bool uLightMode;
uniform bool uPaletteOnly;
out vec4 fragColor;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}

void main() {
  float time = iTime * uSpeed;
  vec2 p = uScale * ((gl_FragCoord.xy - 0.5 * iResolution.xy) / iResolution.y) - 0.5;

  vec2 drift = vec2(0.0);
  if (uEnableMouse) {
    drift = (uMouse - 0.5) * uMouseStrength * 2.0;
  }
  p += drift;

  vec2 i = p;
  float c = 0.0;
  float r = length(p + vec2(sin(time), sin(time * 0.3 + 5.0)) * 0.5);
  float d = length(p);
  float rot = d + time + p.x * uSwirl;

  float cosRot = cos(rot);
  mat2 warp = mat2(cos(rot - sin(time / 5.0)), sin(rot), -sin(cosRot - time), cosRot) * uFold;
  float glowCore = uGlow * uCoreSize;

  for (float n = 0.0; n < 8.0; n++) {
    if (n >= uDetail) break;
    p *= warp;
    float t = r - time / (n + 3.0);
    i -= p + vec2(cos(t - i.x - r) + sin(t + i.y), sin(t - i.y) + cos(t + i.x) + r);
    c += glowCore / length(vec2(sin(i.x + t), cos(i.y + t)));
  }

  c /= 6.0;

  float intensity = max(c - uBlackPoint, 0.0) * uBrightness;

  float g = clamp(intensity, 0.0, 1.0);

  float mid = 0.5;
  if (uColorMode > 1.5) {
    mid = 0.65;
  } else if (uColorMode > 0.5) {
    mid = 0.35;
  }

  vec3 col = mix(uColor1, uColor2, smoothstep(0.0, mid, g));
  col = mix(col, uColor3, smoothstep(mid, 1.0, g));

  float a = g;
  if (uGrain > 0.5) {
    float gr = hash(gl_FragCoord.xy + iTime);
    a += (gr - 0.5) * uGrainIntensity;
  }
  a = clamp(a, 0.0, 1.0) * uOpacity;
  if (uLightMode) {
    float signal = 1.0 - exp(-max(c, 0.0) * 6.5);
    float body = smoothstep(0.075, 0.68, signal);
    float ridge = smoothstep(0.42, 0.92, signal);

    vec3 lightCol = mix(uColor1, uColor2, smoothstep(0.08, 0.52, signal));
    lightCol = mix(lightCol, uColor3, smoothstep(0.52, 0.96, signal));
    if (!uPaletteOnly) lightCol = mix(lightCol, lightCol * 0.72, ridge * 0.24);

    float coverage = body * mix(0.2, 0.86, signal) * uOpacity;
    if (uGrain > 0.5) {
      float gr = hash(gl_FragCoord.xy + iTime);
      coverage += (gr - 0.5) * uGrainIntensity * body * 0.16;
    }
    fragColor = vec4(mix(uBackgroundColor, lightCol, clamp(coverage, 0.0, 0.92)), 1.0);
  } else {
    fragColor = vec4(col * a, a);
  }
}
`;

interface MoltenMetalProps {
  color1?: string;
  color2?: string;
  color3?: string;
  speed?: number;
  scale?: number;
  detail?: number;
  glow?: number;
  coreSize?: number;
  swirl?: number;
  fold?: number;
  blackPoint?: number;
  brightness?: number;
  colorMode?: 'molten' | 'ember' | 'frost';
  grain?: boolean;
  grainIntensity?: number;
  mouseInteraction?: boolean;
  mouseStrength?: number;
  opacity?: number;
  backgroundColor?: string;
  lightMode?: boolean;
  paletteOnly?: boolean;
}

const MoltenMetal: React.FC<MoltenMetalProps> = ({
  color1 = '#5227FF',
  color2 = '#FF9FFC',
  color3 = '#FFFFFF',
  speed = 0.35,
  scale = 4,
  detail = 3,
  glow = 1.6,
  coreSize = 0.1,
  swirl = 1,
  fold = -0.2,
  blackPoint = 0.05,
  brightness = 1.3,
  colorMode = 'molten',
  grain = true,
  grainIntensity = 0.05,
  mouseInteraction = false, // Disabled by default for video
  mouseStrength = 0.3,
  opacity = 1.0,
  backgroundColor = '#FFFFFF',
  lightMode = false,
  paletteOnly = false,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const ctxRef = useRef<{ renderer: any; program: any; mesh: any } | null>(null);
  
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  // Setup OGL
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const renderer = new Renderer({
      webgl: 2,
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      dpr: 1 // Remotion prefers predictable rendering, DPR 1 is safe
    });

    const gl = renderer.gl;
    gl.clearColor(0, 0, 0, 0);
    const canvas = gl.canvas;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    container.appendChild(canvas);

    const geometry = new Triangle(gl);
    const program = new Program(gl, {
      vertex,
      fragment,
      uniforms: {
        iTime: { value: 0 },
        iResolution: { value: new Float32Array([1, 1]) },
        uSpeed: { value: 0.35 },
        uScale: { value: 4 },
        uDetail: { value: 3 },
        uGlow: { value: 1.6 },
        uCoreSize: { value: 0.1 },
        uSwirl: { value: 1 },
        uFold: { value: -0.2 },
        uBlackPoint: { value: 0.05 },
        uBrightness: { value: 1.3 },
        uColorMode: { value: 0 },
        uGrain: { value: 1 },
        uGrainIntensity: { value: 0.05 },
        uOpacity: { value: 1.0 },
        uMouse: { value: new Float32Array([0.5, 0.5]) },
        uMouseStrength: { value: 0.3 },
        uEnableMouse: { value: false },
        uColor1: { value: new Float32Array([1, 1, 1]) },
        uColor2: { value: new Float32Array([1, 1, 1]) },
        uColor3: { value: new Float32Array([1, 1, 1]) },
        uBackgroundColor: { value: new Float32Array([1, 1, 1]) },
        uLightMode: { value: false },
        uPaletteOnly: { value: false }
      }
    });

    const mesh = new Mesh(gl, { geometry, program });
    ctxRef.current = { renderer, program, mesh };

    return () => {
      ctxRef.current = null;
      if (canvas.parentNode === container) container.removeChild(canvas);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
  }, []);

  // Update uniforms and render on frame change
  useEffect(() => {
    const container = containerRef.current;
    const ctx = ctxRef.current;
    if (!container || !ctx) return;
    
    const { renderer, program, mesh } = ctx;
    const u = program.uniforms;

    // Update time based on Remotion frame
    u.iTime.value = frame / fps;

    // Update props uniforms
    u.uSpeed.value = speed;
    u.uScale.value = scale;
    u.uDetail.value = detail;
    u.uGlow.value = glow;
    u.uCoreSize.value = Math.max(coreSize, 0.001);
    u.uSwirl.value = swirl;
    u.uFold.value = fold;
    u.uBlackPoint.value = blackPoint;
    u.uBrightness.value = brightness;
    u.uColorMode.value = colorModeToFloat(colorMode);
    u.uGrain.value = grain ? 1 : 0;
    u.uGrainIntensity.value = grainIntensity;
    u.uOpacity.value = opacity;
    u.uMouseStrength.value = mouseStrength;
    u.uEnableMouse.value = mouseInteraction;
    u.uLightMode.value = lightMode;
    u.uPaletteOnly.value = paletteOnly;

    const c1 = hexToRgb(color1);
    const c2 = hexToRgb(color2);
    const c3 = hexToRgb(color3);
    const bg = hexToRgb(backgroundColor);
    
    u.uColor1.value[0] = c1[0]; u.uColor1.value[1] = c1[1]; u.uColor1.value[2] = c1[2];
    u.uColor2.value[0] = c2[0]; u.uColor2.value[1] = c2[1]; u.uColor2.value[2] = c2[2];
    u.uColor3.value[0] = c3[0]; u.uColor3.value[1] = c3[1]; u.uColor3.value[2] = c3[2];
    u.uBackgroundColor.value[0] = bg[0]; u.uBackgroundColor.value[1] = bg[1]; u.uBackgroundColor.value[2] = bg[2];

    // Use Remotion's absolute width and height for the render buffer
    
    // Check if we need to resize
    if (renderer.gl.canvas.width !== width || renderer.gl.canvas.height !== height) {
      renderer.setSize(width, height);
    }
    
    const res = u.iResolution.value;
    res[0] = renderer.gl.drawingBufferWidth;
    res[1] = renderer.gl.drawingBufferHeight;

    // Render synchronous for Remotion
    renderer.render({ scene: mesh });
  }, [
    frame,
    fps,
    width,
    height,
    color1, color2, color3, speed, scale, detail, glow, coreSize,
    swirl, fold, blackPoint, brightness, colorMode, grain,
    grainIntensity, mouseInteraction, mouseStrength, opacity,
    backgroundColor, lightMode, paletteOnly
  ]);

  return (
    <div 
      ref={containerRef} 
      style={{ 
        width: '100%', 
        height: '100%', 
        position: 'relative', 
        overflow: 'hidden' 
      }} 
    />
  );
};

export const MoltenMetalElement: React.FC<MoltenMetalProps> = ({
  color1 = '#b05201',
  color2 = '#FB7501',
  color3 = '#FAD889',
  backgroundColor = '#0C0D0F',
  lightMode = false,
  paletteOnly = true,
  speed = 0.6,
  scale = 2.8,
  detail = 3,
  glow = 2,
  coreSize = 0.1,
  swirl = 1,
  fold = -0.2,
  blackPoint = 0.05,
  brightness = 1.8,
  colorMode = 'molten',
  grain = false,
  grainIntensity = 0.05,
  opacity = 1,
  mouseInteraction = false,
  mouseStrength = 0.3,
}) => (
  <AbsoluteFill style={{ backgroundColor }}>
    <MoltenMetal
      color1={color1}
      color2={color2}
      color3={color3}
      backgroundColor={backgroundColor}
      lightMode={lightMode}
      paletteOnly={paletteOnly}
      speed={speed}
      scale={scale}
      detail={detail}
      glow={glow}
      coreSize={coreSize}
      swirl={swirl}
      fold={fold}
      blackPoint={blackPoint}
      brightness={brightness}
      colorMode={colorMode}
      grain={grain}
      grainIntensity={grainIntensity}
      opacity={opacity}
      mouseInteraction={mouseInteraction}
      mouseStrength={mouseStrength}
    />
  </AbsoluteFill>
);
