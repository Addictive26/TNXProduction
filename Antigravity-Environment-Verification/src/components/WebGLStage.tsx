import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

interface WebGLStageProps {
  active: boolean;
  reducedMotion: boolean;
}

export function WebGLStage({ active, reducedMotion }: WebGLStageProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const [webglStatus, setWebglStatus] = useState<'active' | 'disposed' | 'fallback'>('active');
  const [shaderCompiled, setShaderCompiled] = useState(false);

  useEffect(() => {
    const host = canvasHostRef.current;
    if (!active) {
      if (host) host.innerHTML = '';
      setWebglStatus('disposed');
      setShaderCompiled(false);
      return;
    }

    if (!host) return;

    const probe = document.createElement('canvas');
    const hasWebGL = Boolean(
      window.WebGLRenderingContext && (probe.getContext('webgl2') || probe.getContext('webgl'))
    );
    if (!hasWebGL) {
      setWebglStatus('fallback');
      return;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      setWebglStatus('fallback');
      return;
    }

    setWebglStatus('active');
    const width = host.clientWidth || 400;
    const height = host.clientHeight || 300;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.setAttribute('role', 'img');
    renderer.domElement.setAttribute('aria-label', 'Interactive rotating 3D torus knot with custom GLSL shader');
    host.innerHTML = '';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / Math.max(1, height), 0.1, 100);
    camera.position.set(0, 0.2, 4.2);
    camera.lookAt(0, 0, 0);

    const ambient = new THREE.AmbientLight(0xffffff, 0.6);
    const keyLight = new THREE.DirectionalLight(0x7dd3fc, 1.8);
    keyLight.position.set(3, 4, 5);
    scene.add(ambient, keyLight);

    // 1. Rotating 3D object
    const knotGeo = new THREE.TorusKnotGeometry(0.75, 0.24, 64, 16);
    const knotMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      metalness: 0.45,
      roughness: 0.25,
    });
    const knot = new THREE.Mesh(knotGeo, knotMat);
    knot.position.set(0, 0.1, 0.2);
    scene.add(knot);

    // 2. Custom GLSL displacement backdrop plane
    const shaderGeo = new THREE.PlaneGeometry(6.5, 4.5, 16, 16);
    const shaderMat = new THREE.ShaderMaterial({
      transparent: true,
      uniforms: {
        uTime: { value: 0 },
        uPointer: { value: new THREE.Vector2(0.5, 0.5) },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        uniform float uTime;
        void main() {
          vUv = uv;
          vec3 pos = position;
          pos.z += sin(pos.x * 2.5 + uTime) * 0.12 * cos(pos.y * 2.0 + uTime * 0.7);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        varying vec2 vUv;
        uniform float uTime;
        uniform vec2 uPointer;
        void main() {
          float dist = distance(vUv, uPointer);
          float glow = exp(-dist * 4.5);
          vec3 base = mix(vec3(0.04, 0.08, 0.14), vec3(0.09, 0.24, 0.38), vUv.y + sin(uTime * 0.5) * 0.08);
          vec3 col = base + vec3(0.18, 0.68, 0.92) * glow * 0.45;
          gl_FragColor = vec4(col, 0.92);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
    });
    const backdrop = new THREE.Mesh(shaderGeo, shaderMat);
    backdrop.position.z = -1.2;
    scene.add(backdrop);

    const onPointerMove = (e: PointerEvent) => {
      const r = renderer.domElement.getBoundingClientRect();
      shaderMat.uniforms.uPointer.value.set(
        (e.clientX - r.left) / Math.max(1, r.width),
        1 - (e.clientY - r.top) / Math.max(1, r.height)
      );
    };
    renderer.domElement.addEventListener('pointermove', onPointerMove);

    const ro = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (!rect || rect.width < 10 || rect.height < 10) return;
      camera.aspect = rect.width / rect.height;
      camera.updateProjectionMatrix();
      renderer.setSize(rect.width, rect.height);
    });
    ro.observe(host);

    const timer = new THREE.Timer();
    timer.connect(document);

    let firstFrame = true;
    const animate = (ts: number) => {
      timer.update(ts);
      const dt = timer.getDelta();
      if (!reducedMotion) {
        shaderMat.uniforms.uTime.value += dt;
        knot.rotation.y += dt * 0.85;
        knot.rotation.x += dt * 0.35;
      }
      renderer.render(scene, camera);
      if (firstFrame) {
        firstFrame = false;
        setShaderCompiled(true);
      }
    };

    renderer.setAnimationLoop(animate);

    const onVisibility = () => {
      if (document.hidden) renderer.setAnimationLoop(null);
      else renderer.setAnimationLoop(animate);
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      ro.disconnect();
      renderer.setAnimationLoop(null);
      knotGeo.dispose();
      knotMat.dispose();
      shaderGeo.dispose();
      shaderMat.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [active, reducedMotion]);

  return (
    <div className="webgl-card" data-testid="webgl-panel">
      <div
        ref={stageRef}
        className="webgl-stage"
        data-webgl-status={webglStatus}
        data-shader-compiled={String(shaderCompiled)}
      >
        <div ref={canvasHostRef} style={{ width: '100%', height: '100%' }} />
        {webglStatus !== 'active' && (
          <div
            className="webgl-fallback"
            role="status"
            style={{ position: 'absolute', inset: 0 }}
          >
            {webglStatus === 'disposed'
              ? 'WebGL renderer cleanly disposed (VRAM freed).'
              : 'WebGL unavailable — graceful CSS fallback active.'}
          </div>
        )}
      </div>
    </div>
  );
}
