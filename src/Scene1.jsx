// fox
import { useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useScroll } from "@react-three/drei";
import { useRef, useMemo } from "react";
import { randFloat } from "three/src/math/MathUtils";
import React from "react";


const TEXTURES = [
  "https://images.unsplash.com/photo-1758644648352-4d384cc015b4?q=80&w=1285&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
  "https://images.unsplash.com/photo-1775312819198-3585d19254c7?q=80&w=1287&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
  "https://images.unsplash.com/photo-1774871111697-c6bd90d74299?q=80&w=1227&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
  "https://images.unsplash.com/photo-1774931112148-7ca296d596e6?q=80&w=1285&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
  "https://images.unsplash.com/photo-1775312766885-378b00762a72?q=80&w=1287&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
  "https://images.unsplash.com/photo-1775029676778-5a43b2edc4bd?q=80&w=1287&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
];

const Scene1 = () => {
  const group = useRef(null);
  const scroll = useScroll();

  // Preload all textures
  const textures = useTexture(TEXTURES);

  const vertex = /* glsl */ `
    varying vec2 vUv;
    uniform vec2 uDelta;
    uniform float uOffset;

    void main() {
      vUv = uv;
      vec3 pos = position;
      pos.z += sin(uv.y * 3.145) * uOffset * 5.0;
      pos.z += sin(uv.x * 3.145) * uOffset * 5.0;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    }
  `;

  const fragment = /* glsl */ `
    varying vec2 vUv;
    uniform sampler2D uTexture;
    uniform float uOffset;

    void main() {
      float r = texture2D(uTexture, vUv + vec2(uOffset * 0.02, 0.0)).r;
      float g = texture2D(uTexture, vUv).g;
      float b = texture2D(uTexture, vUv - vec2(uOffset * 0.02, 0.0)).b;
      gl_FragColor = vec4(r, g, b, 1.0);
    }
  `;

  const prevOffset = useRef(0);

  const meshes = useMemo(() => {
    return Array.from({ length: 50 }).map(() => ({
      position: [
        randFloat(-30, 30),
        randFloat(-30, 30),
        randFloat(0, -200),
      ],
      ref: React.createRef(),
      textureIndex: Math.floor(randFloat(0, TEXTURES.length)),
      uniforms: null 
    }));
  }, []);


  meshes.forEach((mesh) => {
    if (!mesh.uniforms) {
      mesh.uniforms = {
        uDelta: { value: { x: 0, y: 0 } },
        uTexture: { value: textures[mesh.textureIndex] },
        uOffset: { value: 0 },
      };
    }
  });

  useFrame(() => {
    meshes.forEach((mesh) => {
      const meshRef = mesh.ref.current;
      if (!meshRef) return;
      const mat = meshRef.material;
      const velocity = scroll.offset - prevOffset.current;
      mat.uniforms.uOffset.value +=
        (velocity * 20 - mat.uniforms.uOffset.value) * 0.1;
    });

    prevOffset.current = scroll.offset;

    const targetZ = scroll.offset * 100 * (3 - 1);
    if (group.current) {
      group.current.position.z += (targetZ - group.current.position.z);
    }
  });

  return (
    <group ref={group}>
      {meshes.map((mesh, idx) => (
        <mesh
          ref={mesh.ref}
          position={mesh.position}
          key={idx}
        >
          <planeGeometry args={[7, 7.5, 64, 64]} />
          <shaderMaterial
            uniforms={mesh.uniforms}
            vertexShader={vertex}
            fragmentShader={fragment}
          />
        </mesh>
      ))}
    </group>
  );
};

export default Scene1;
