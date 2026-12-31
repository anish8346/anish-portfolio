import * as THREE from "three";
import { useRef, useMemo, useState, useEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment } from "@react-three/drei";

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

const POINTER_RADIUS = 2.1;
const DAMPING = 1.6;
const RESTITUTION = 0.25;
const MAX_SPEED = 24;
const ATTRACTION = 18;
const Y_ATTRACTION_MULT = 3;

type SimulationProps = {
  geometry: THREE.SphereGeometry;
  materials: THREE.MeshPhysicalMaterial[];
  isActive: boolean;
};

function SphereSimulation({ geometry, materials, isActive }: SimulationProps) {
  const meshRefs = useRef<(THREE.Mesh | null)[]>([]);
  const pointerPos = useRef(new THREE.Vector3(100, 100, 100));
  const prevPointerPos = useRef(new THREE.Vector3(100, 100, 100));

  const scratch = useMemo(
    () => ({
      target: new THREE.Vector3(),
      dir: new THREE.Vector3(),
      diff: new THREE.Vector3(),
      normal: new THREE.Vector3(),
      pointerVel: new THREE.Vector3(),
    }),
    []
  );

  const bodies = useMemo(
    () =>
      SPHERES.map(({ scale }) => ({
        radius: scale,
        invMass: 1 / (scale * scale),
        position: new THREE.Vector3(
          THREE.MathUtils.randFloatSpread(20),
          THREE.MathUtils.randFloatSpread(20) - 25,
          THREE.MathUtils.randFloatSpread(20) - 10
        ),
        velocity: new THREE.Vector3(),
      })),
    []
  );

  useFrame(({ pointer, viewport }, rawDelta) => {
    if (!isActive) return;
    const dt = Math.min(0.05, rawDelta);
    if (dt <= 0) return;

    const { target, dir, diff, normal, pointerVel } = scratch;

    // Smoothly track pointer in world space on z = 0 plane
    target.set(
      (pointer.x * viewport.width) / 2,
      (pointer.y * viewport.height) / 2,
      0
    );
    prevPointerPos.current.copy(pointerPos.current);
    pointerPos.current.lerp(target, 0.2);
    pointerVel
      .copy(pointerPos.current)
      .sub(prevPointerPos.current)
      .divideScalar(dt);
    // Avoid huge impulse on the very first frame pointer enters from (100, 100, 100)
    if (pointerVel.lengthSq() > 2500) pointerVel.set(0, 0, 0);

    const dampingFactor = Math.exp(-DAMPING * dt);

    // 1. Apply central attraction, damping, and integrate positions
    for (let i = 0; i < bodies.length; i++) {
      const b = bodies[i];
      const len = b.position.length();
      if (len > 0.001) {
        dir.copy(b.position).multiplyScalar(-1 / len);
        dir.y *= Y_ATTRACTION_MULT;
        b.velocity.addScaledVector(dir, ATTRACTION * dt);
      }

      b.velocity.multiplyScalar(dampingFactor);
      const speedSq = b.velocity.lengthSq();
      if (speedSq > MAX_SPEED * MAX_SPEED) {
        b.velocity.multiplyScalar(MAX_SPEED / Math.sqrt(speedSq));
      }

      b.position.addScaledVector(b.velocity, dt);
    }

    // 2. Resolve pointer repulsion and sphere-to-sphere collisions (2 iterations for stability)
    for (let iter = 0; iter < 2; iter++) {
      for (let i = 0; i < bodies.length; i++) {
        const b = bodies[i];
        diff.copy(b.position).sub(pointerPos.current);
        const minPointerDist = b.radius + POINTER_RADIUS;
        const distSq = diff.lengthSq();
        if (distSq < minPointerDist * minPointerDist) {
          const dist = Math.sqrt(distSq);
          if (dist > 0.0001) {
            normal.copy(diff).divideScalar(dist);
          } else {
            normal.set(1, 0, 0);
          }
          const overlap = minPointerDist - dist;
          b.position.addScaledVector(normal, overlap);
          if (iter === 0) {
            const pSpeed = Math.max(0, pointerVel.dot(normal));
            b.velocity.addScaledVector(normal, overlap * 16 + pSpeed * 0.35);
          }
        }
      }

      for (let i = 0; i < bodies.length; i++) {
        const a = bodies[i];
        for (let j = i + 1; j < bodies.length; j++) {
          const b = bodies[j];
          diff.copy(b.position).sub(a.position);
          const minDist = a.radius + b.radius;
          const distSq = diff.lengthSq();
          if (distSq >= minDist * minDist) continue;

          const dist = Math.sqrt(distSq);
          if (dist > 0.0001) {
            normal.copy(diff).divideScalar(dist);
          } else {
            normal.set(1, 0, 0);
          }

          const overlap = minDist - dist;
          const totalInvMass = a.invMass + b.invMass;
          const aRatio = a.invMass / totalInvMass;
          const bRatio = b.invMass / totalInvMass;

          a.position.addScaledVector(normal, -overlap * aRatio);
          b.position.addScaledVector(normal, overlap * bRatio);

          if (iter === 0) {
            const rvx = b.velocity.x - a.velocity.x;
            const rvy = b.velocity.y - a.velocity.y;
            const rvz = b.velocity.z - a.velocity.z;
            const velAlongNormal =
              rvx * normal.x + rvy * normal.y + rvz * normal.z;

            if (velAlongNormal < 0) {
              const impulse =
                (-(1 + RESTITUTION) * velAlongNormal) / totalInvMass;
              a.velocity.addScaledVector(normal, -impulse * a.invMass);
              b.velocity.addScaledVector(normal, impulse * b.invMass);
            }
          }
        }
      }
    }

    // 3. Sync meshes
    for (let i = 0; i < bodies.length; i++) {
      const mesh = meshRefs.current[i];
      if (!mesh) continue;
      const b = bodies[i];
      mesh.position.copy(b.position);
      mesh.rotation.y += b.velocity.x * 0.04 * dt;
      mesh.rotation.x -= b.velocity.y * 0.04 * dt;
    }
  });

  return (
    <>
      {bodies.map((b, i) => (
        <mesh
          key={i}
          ref={(el) => {
            meshRefs.current[i] = el;
          }}
          castShadow
          receiveShadow
          scale={b.radius}
          position={[b.position.x, b.position.y, b.position.z]}
          geometry={geometry}
          material={materials[i % materials.length]}
          rotation={[0.3, 1, 1]}
        />
      ))}
    </>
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
        <SphereSimulation
          geometry={geometry}
          materials={materials}
          isActive={isActive}
        />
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
