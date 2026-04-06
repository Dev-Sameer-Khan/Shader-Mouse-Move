import { useTexture } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import React from "react";
import { useRef } from "react";
import { useMemo } from "react";

const Scene = () => {
  const ref = useRef(null);

  const tex = useTexture(
    "https://images.unsplash.com/photo-1758644648352-4d384cc015b4?q=80&w=1285&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
  );

  const unifroms = useMemo(() => {
    const unifroms = {
      uDelta: { value: { x: 0, y: 0 } },
      uTexture: { value: tex },
    };

    return unifroms;
  }, [tex]);

  const vertex = /* glsl */ `
        varying vec2 vUv;
        uniform vec2 uDelta;
        void main(){
          vUv = uv;
          vec3 pos = position;
          pos.y += sin(uv.x * 3.145) * uDelta.y * 0.1 ;
          pos.x += sin(uv.y * 3.145) * uDelta.x * 0.1 ;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos,1.0);
        }
      `;

  const fragmnet = /* glsl */ `
        varying vec2 vUv;
        uniform sampler2D uTexture;
        uniform vec2 uDelta;
        void main(){
            // vec4 texture = texture2D(uTexture,vUv);
            float r = texture2D(uTexture, vUv + vec2(uDelta.x * 0.02, 0.0)).r;
      float g = texture2D(uTexture, vUv).g;
      float b = texture2D(uTexture, vUv - vec2(uDelta.y * 0.02, 0.0)).b;
          gl_FragColor = vec4(r,g,b,1.0);
        }
      `;

  const viewport = useThree((state) => state.viewport);

  useFrame(({ pointer }) => {
    if (ref.current) {
      ref.current.material.uniforms.uDelta.value = {
        x: (pointer.x * viewport.width) / 2 - ref.current.position.x,
        y: (pointer.y * viewport.height) / 2 - ref.current.position.y,
      };
    }

    const x = (pointer.x * viewport.width) / 2;
    const y = (pointer.y * viewport.height) / 2;

    if (ref.current) {
      ref.current.position.x += (x - ref.current.position.x) * 0.1;
      ref.current.position.y += (y - ref.current.position.y) * 0.1;
    }
  });

  return (
    <mesh ref={ref}>
      <planeGeometry args={[2, 2.5, 64, 64]} />
      <shaderMaterial
        uniforms={unifroms}
        vertexShader={vertex}
        fragmentShader={fragmnet}
      />
    </mesh>
  );
};

export default Scene;
