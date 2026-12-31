import * as THREE from "three";
import { useRef, useMemo, useState, useEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment } from "@react-three/drei";
import {
  BallCollider,
  Physics,
  RigidBody,
  CylinderCollider,
  RapierRigidBody,
} from "@react-three/rapier";

const IMAGE_URLS = [
  "/images/react2.webp",
  "/images/next2.webp",
  "/images/node2.webp",
  "/images/express.webp",
  "/images/typescript.webp",
  "/images/javascript.webp",
];

const SPHERE_SCALES = [0.7, 1, 0.8, 1, 1];
const SPHERES = Array.from({ length: 22 }, (_, i) => ({
  scale: SPHERE_SCALES[i % SPHERE_SCALES.length],
}));

type SphereProps = {
  vec?: THREE.Vector3;
  scale: number;
  geometry: THREE.SphereGeometry;
  material: THREE.MeshPhysicalMaterial;
  isActive: boolean;
  initialPosition: [number, number, number];
};

function SphereGeo({
  vec = new THREE.Vector3(),
  scale,
  geometry,
  material,
  isActive,
  initialPosition,
}: SphereProps) {
  const api = useRef<RapierRigidBody | null>(null);

  useFrame((_state, delta) => {
    if (!isActive || !api.current) return;
    delta = Math.min(0.1, delta);
    const impulse = vec
      .copy(api.current.translation())
      .normalize()
      .multiplyScalar(-50 * delta * scale);
    impulse.y *= 3;

    api.current.applyImpulse(impulse, true);
  });

  return (
    <RigidBody
      linearDamping={0.75}
      angularDamping={0.15}
      friction={0.2}
      position={initialPosition}
      ref={api}
      colliders={false}
    >
      <BallCollider args={[scale]} />
      <CylinderCollider
        rotation={[Math.PI / 2, 0, 0]}
        position={[0, 0, 1.2 * scale]}
        args={[0.15 * scale, 0.275 * scale]}
      />
      <mesh
        castShadow
        receiveShadow
        scale={scale}
        geometry={geometry}
        material={material}
        rotation={[0.3, 1, 1]}
      />
    </RigidBody>
  );
}

type PointerProps = {
  vec?: THREE.Vector3;
  isActive: boolean;
};

function Pointer({ vec = new THREE.Vector3(), isActive }: PointerProps) {
  const ref = useRef<RapierRigidBody>(null);

  useFrame(({ pointer, viewport }) => {
    if (!isActive || !ref.current) return;
    const targetVec = vec.lerp(
      new THREE.Vector3(
        (pointer.x * viewport.width) / 2,
        (pointer.y * viewport.height) / 2,
        0
      ),
      0.2
    );
    ref.current.setNextKinematicTranslation(targetVec);
  });

  return (
    <RigidBody
      position={[100, 100, 100]}
      type="kinematicPosition"
      colliders={false}
      ref={ref}
    >
      <BallCollider args={[2]} />
    </RigidBody>
  );
}

const TechStack = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        setIsActive(Boolean(entries[0]?.isIntersecting));
      },
      { rootMargin: "150px 0px" }
    );
    observer.observe(el);

    return () => observer.disconnect();
  }, []);

  const geometry = useMemo(() => new THREE.SphereGeometry(1, 24, 24), []);

  const { textures, materials } = useMemo(() => {
    const loader = new THREE.TextureLoader();
    const loadedTextures = IMAGE_URLS.map((url) => loader.load(url));
    const createdMaterials = loadedTextures.map(
      (texture) =>
        new THREE.MeshPhysicalMaterial({
          map: texture,
          emissive: "#ffffff",
          emissiveMap: texture,
          emissiveIntensity: 0.3,
          metalness: 0.5,
          roughness: 1,
          clearcoat: 0.1,
        })
    );
    return { textures: loadedTextures, materials: createdMaterials };
  }, []);

  const initialPositions = useMemo<[number, number, number][]>(
    () =>
      SPHERES.map(() => [
        THREE.MathUtils.randFloatSpread(20),
        THREE.MathUtils.randFloatSpread(20) - 25,
        THREE.MathUtils.randFloatSpread(20) - 10,
      ]),
    []
  );

  useEffect(() => {
    return () => {
      geometry.dispose();
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    };
  }, [geometry, materials, textures]);

  return (
    <div className="techstack" ref={sectionRef}>
      <h2>My Techstack</h2>

      <Canvas
        shadows
        dpr={[1, 1.5]}
        frameloop={isActive ? "always" : "never"}
        gl={{ alpha: true, stencil: false, depth: true, antialias: false }}
        camera={{ position: [0, 0, 20], fov: 32.5, near: 1, far: 100 }}
        onCreated={(state) => {
          state.gl.toneMappingExposure = 1.5;
        }}
        className="tech-canvas"
      >
        <ambientLight intensity={1} />
        <spotLight
          position={[20, 20, 25]}
          penumbra={1}
          angle={0.2}
          color="white"
          castShadow
          shadow-mapSize={[512, 512]}
        />
        <directionalLight position={[0, 5, -4]} intensity={2} />
        <Physics gravity={[0, 0, 0]} paused={!isActive}>
          <Pointer isActive={isActive} />
          {SPHERES.map((props, i) => (
            <SphereGeo
              key={i}
              {...props}
              geometry={geometry}
              material={materials[i % materials.length]}
              initialPosition={initialPositions[i]}
              isActive={isActive}
            />
          ))}
        </Physics>
        <Environment
          files="/models/char_enviorment.hdr"
          environmentIntensity={0.5}
          environmentRotation={[0, 4, 2]}
        />
      </Canvas>
    </div>
  );
};

export default TechStack;
