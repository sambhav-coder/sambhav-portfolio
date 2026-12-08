import { Canvas } from '@react-three/fiber';
import FruitNinja from '@src/components/dom/prefooter/FruitNinja';
import Boundary from './Boundary';

export default function Game() {
  return (
    <Boundary fallback={<p>The game needs WebGL.</p>}>
      <p>Move across the floating shapes to slice them.</p>
      <div style={{ height: '50vh' }}>
        <Canvas dpr={1}>
          <FruitNinja />
        </Canvas>
      </div>
    </Boundary>
  );
}
