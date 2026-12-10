"use client";

import {
  Canvas,
  useFrame,
  useLoader,
  useThree,
  type ThreeEvent,
} from "@react-three/fiber";
import {
  type RefObject,
  Suspense,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
} from "react";
import {
  CylinderGeometry,
  DoubleSide,
  type Group,
  type Mesh,
  MeshBasicMaterial,
  type PerspectiveCamera,
  SRGBColorSpace,
  TextureLoader,
  setConsoleFunction,
} from "three";
import {
  COUNT,
  PERSPECTIVE,
  STEP,
  TILT,
  brightness,
  facing,
} from "@/components/works/ring";

// R3F 9.8 (la última estable) crea un THREE.Clock interno, deprecado desde three r183; R3F 10 lo cambia por Timer.
// shortcut: se descarta solo ese aviso con el hook oficial de three; sacarlo al pasar a R3F 10.
setConsoleFunction((type, message, ...params) => {
  if (type === "warn" && message.startsWith("THREE.Clock:")) return;
  console[type](message, ...params);
});

// Unidades de mundo: card de 1.6 × 1 (16:10). El gap equivale a los 1.25rem del anillo CSS.
const W = 1.6;
const H = 1;
const GAP = 0.06;
const R = (COUNT * (W + GAP)) / (2 * Math.PI);
const RAD = Math.PI / 180;

type Props = {
  srcs: string[];
  ring: RefObject<{ angle: number }>;
  running: boolean;
  onReady: () => void;
  onPick: (i: number) => void;
};

// Default export para next/dynamic. Three.js entero vive en este chunk.
export default function RingGL({ running, ...props }: Props) {
  return (
    <Canvas
      aria-hidden="true"
      frameloop={running ? "always" : "never"}
      dpr={[1, 2]}
      gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
    >
      <Suspense fallback={null}>
        <Cards {...props} />
      </Suspense>
    </Canvas>
  );
}

function Cards({ srcs, ring, onReady, onPick }: Omit<Props, "running">) {
  const textures = useLoader(TextureLoader, srcs);
  const gl = useThree((s) => s.gl);
  const size = useThree((s) => s.size);
  const get = useThree((s) => s.get);
  const spin = useRef<Mesh[]>([]);
  const group = useRef<Group>(null);
  const hovered = useRef(-1);
  const ready = useRef(false);

  // Cada card es un tramo de cilindro: curva igual que el anillo.
  const geometry = useMemo(
    () => new CylinderGeometry(R, R, H, 48, 1, true, -W / R / 2, W / R),
    [],
  );
  const materials = useMemo(
    () =>
      textures.map((map) => {
        map.colorSpace = SRGBColorSpace;
        map.anisotropy = gl.capabilities.getMaxAnisotropy();
        return new MeshBasicMaterial({
          map,
          side: DoubleSide,
          toneMapped: false,
        });
      }),
    [textures, gl],
  );
  useEffect(
    () => () => {
      geometry.dispose();
      materials.forEach((m) => {
        m.map?.dispose();
        m.dispose();
      });
    },
    [geometry, materials],
  );

  // Misma proyección que el anillo CSS: perspective 1500px y card de min(42vw, 64svh).
  useLayoutEffect(() => {
    const camera = get().camera as PerspectiveCamera;
    const card = Math.min(innerWidth * 0.42, innerHeight * 0.64);
    camera.fov = 2 * Math.atan(size.height / 2 / PERSPECTIVE) * (180 / Math.PI);
    camera.position.set(0, 0, R + PERSPECTIVE / (card / W));
    camera.updateProjectionMatrix();
  }, [get, size]);

  useFrame((_, delta) => {
    const angle = ring.current.angle;
    group.current!.rotation.y = angle * RAD;
    spin.current.forEach((mesh, i) => {
      const f = facing(i, angle);
      (mesh.material as MeshBasicMaterial).color.setScalar(brightness(f));
      // Hover en la card del frente: se acerca un 4% (spec §7: imagen 1.05).
      const k = hovered.current === i && f > 0.95 ? 1.04 : 1;
      mesh.scale.setScalar(
        mesh.scale.x + (k - mesh.scale.x) * Math.min(1, delta * 10),
      );
    });
    if (!ready.current) {
      ready.current = true;
      onReady();
    }
  });

  const over = (i: number) => (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    hovered.current = i;
    const canvas = get().gl.domElement;
    canvas.style.cursor = "pointer";
    canvas.dataset.cursor = "ver"; // cursor custom (spec §6)
  };
  const out = () => {
    hovered.current = -1;
    const canvas = get().gl.domElement;
    canvas.style.cursor = "";
    delete canvas.dataset.cursor;
  };

  return (
    // Misma compensación que el anillo CSS: sube la mitad de lo que baja el frente al inclinarse.
    <group rotation-x={TILT * RAD} position-y={(R * Math.sin(TILT * RAD)) / 2}>
      <group ref={group}>
        {materials.map((material, i) => (
          <mesh
            key={i}
            ref={(m) => {
              if (m) spin.current[i] = m;
            }}
            geometry={geometry}
            material={material}
            rotation-y={i * STEP * RAD}
            onPointerOver={over(i)}
            onPointerOut={out}
            onClick={(e) => {
              e.stopPropagation();
              if (e.delta < 6) onPick(i); // un arrastre no cuenta como click
            }}
          />
        ))}
      </group>
    </group>
  );
}
