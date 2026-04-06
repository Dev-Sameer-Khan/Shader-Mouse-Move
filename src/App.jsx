import { Canvas } from "@react-three/fiber";
import React from "react";
import Scene from "./Scene";
import Scene1 from "./Scene1";
import { ScrollControls } from "@react-three/drei";

const App = () => {
  return (
    <Canvas>
      <Scene />
      {/* <ScrollControls damping={0.1} pages={3}>
      <Scene1/>
      </ScrollControls> */}
      <color attach={"background"} args={["#000"]} />
    </Canvas>
  );
};

export default App;
