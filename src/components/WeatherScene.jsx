import { useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";

// Incline légèrement toute la scène en fonction de la position du curseur
// (state.pointer est fourni normalisé [-1, 1] par react-three-fiber) pour un
// effet de parallax discret. Interpolation douce (lerp) pour rester "premium"
// plutôt que gadget.
function ParallaxRig({ children }) {
  const group = useRef();
  useFrame((state) => {
    if (!group.current) return;
    const targetY = state.pointer.x * 0.22;
    const targetX = -state.pointer.y * 0.12;
    group.current.rotation.y += (targetY - group.current.rotation.y) * 0.05;
    group.current.rotation.x += (targetX - group.current.rotation.x) * 0.05;
  });
  return <group ref={group}>{children}</group>;
}

function Sun({ onActivate }) {
  const ref = useRef();
  const pulse = useRef(0);
  useFrame((state, delta) => {
    ref.current.rotation.y += 0.002;
    ref.current.position.y = 1.6 + Math.sin(state.clock.elapsedTime * 0.4) * 0.15;
    pulse.current = Math.max(0, pulse.current - delta * 1.4);
    ref.current.scale.setScalar(1 + pulse.current * 0.22);
  });
  return (
    <mesh
      ref={ref}
      position={[2.3, 1.6, -2]}
      onClick={(e) => {
        e.stopPropagation();
        pulse.current = 1;
        onActivate?.();
      }}
      onPointerOver={() => (document.body.style.cursor = "pointer")}
      onPointerOut={() => (document.body.style.cursor = "auto")}
    >
      <sphereGeometry args={[1, 32, 32]} />
      <meshStandardMaterial
        color="#ffd580"
        emissive="#ffb347"
        emissiveIntensity={1.3}
        toneMapped={false}
      />
    </mesh>
  );
}

function Moon({ onActivate }) {
  const ref = useRef();
  const pulse = useRef(0);
  useFrame((state, delta) => {
    ref.current.rotation.y += 0.001;
    ref.current.position.y = 1.5 + Math.sin(state.clock.elapsedTime * 0.3) * 0.1;
    pulse.current = Math.max(0, pulse.current - delta * 1.4);
    ref.current.scale.setScalar(1 + pulse.current * 0.22);
  });
  return (
    <mesh
      ref={ref}
      position={[2.1, 1.5, -2]}
      onClick={(e) => {
        e.stopPropagation();
        pulse.current = 1;
        onActivate?.();
      }}
      onPointerOver={() => (document.body.style.cursor = "pointer")}
      onPointerOut={() => (document.body.style.cursor = "auto")}
    >
      <sphereGeometry args={[0.65, 32, 32]} />
      <meshStandardMaterial
        color="#e8ecf5"
        emissive="#9fb3d9"
        emissiveIntensity={0.6}
        toneMapped={false}
      />
    </mesh>
  );
}

function Stars({ count = 180 }) {
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = Math.random() * 14 - 7;
      arr[i * 3 + 1] = Math.random() * 6;
      arr[i * 3 + 2] = -5 - Math.random() * 4;
    }
    return arr;
  }, [count]);

  const ref = useRef();
  useFrame((state) => {
    ref.current.material.opacity =
      0.5 + Math.sin(state.clock.elapsedTime * 1.5) * 0.25;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial size={0.045} color="#ffffff" transparent opacity={0.7} />
    </points>
  );
}

// Survol = léger "gonflement" du nuage (feedback tactile discret) en plus du
// défilement horizontal déjà en place.
function Cloud({ position, scale, speed, dark }) {
  const ref = useRef();
  const [hovered, setHovered] = useState(false);
  const boost = useRef(1);
  useFrame(() => {
    ref.current.position.x += speed;
    if (ref.current.position.x > 6) ref.current.position.x = -6;
    boost.current += ((hovered ? 1.15 : 1) - boost.current) * 0.08;
    ref.current.scale.setScalar(scale * boost.current);
  });
  const color = dark ? "#4b5566" : "#ffffff";
  return (
    <group
      ref={ref}
      position={position}
      scale={scale}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        setHovered(false);
        document.body.style.cursor = "auto";
      }}
    >
      {[
        [0, 0, 0, 0.6],
        [0.55, 0.1, 0, 0.45],
        [-0.5, 0.05, 0.1, 0.4],
        [0.1, 0.32, -0.1, 0.35],
      ].map(([x, y, z, r], i) => (
        <mesh position={[x, y, z]} key={i}>
          <sphereGeometry args={[r, 16, 16]} />
          <meshStandardMaterial color={color} transparent opacity={0.92} />
        </mesh>
      ))}
    </group>
  );
}

function CloudLayer({ count, dark }) {
  const clouds = useMemo(
    () =>
      Array.from({ length: count }).map(() => ({
        position: [Math.random() * 10 - 5, Math.random() * 2 + 0.3, -3 - Math.random() * 2],
        scale: 0.6 + Math.random() * 0.9,
        speed: 0.004 + Math.random() * 0.01,
      })),
    [count]
  );
  return clouds.map((c, i) => <Cloud key={i} {...c} dark={dark} />);
}

function Precipitation({ count, type }) {
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = Math.random() * 10 - 5;
      arr[i * 3 + 1] = Math.random() * 6 - 1;
      arr[i * 3 + 2] = Math.random() * 4 - 4;
    }
    return arr;
  }, [count]);

  const ref = useRef();
  useFrame(() => {
    const pos = ref.current.geometry.attributes.position.array;
    const speed = type === "snow" ? 0.012 : 0.09;
    for (let i = 0; i < count; i++) {
      pos[i * 3 + 1] -= speed;
      if (type === "snow") pos[i * 3] += Math.sin(pos[i * 3 + 1] * 2) * 0.002;
      if (pos[i * 3 + 1] < -3) pos[i * 3 + 1] = 5;
    }
    ref.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={type === "snow" ? 0.06 : 0.035}
        color={type === "snow" ? "#ffffff" : "#bcd9ff"}
        transparent
        opacity={0.85}
      />
    </points>
  );
}

// category + isDay pilotés par les vraies données météo (voir utils/weatherCodes.js
// et le champ is_day d'Open-Meteo) — la scène change en direct quand on fait glisser
// le curseur temporel dans l'UI.
//
// Interactions ajoutées :
// - parallax au mouvement du curseur/du doigt (ParallaxRig) ;
// - clic sur le soleil/la lune -> petit pulse d'échelle + callback onCelestialClick ;
// - survol d'un nuage -> léger gonflement ;
// - post-processing (Bloom + Vignette) pour un rendu plus premium, désactivable
//   facilement en retirant <EffectComposer> si l'impact perf est trop élevé sur
//   un appareil bas de gamme.
export default function WeatherScene({ category, isDay, onCelestialClick }) {
  const showSky = category === "clear" || category === "cloudy";

  return (
    <Canvas
      className="weather-canvas"
      camera={{ position: [0, 0, 6], fov: 50 }}
      gl={{ alpha: true }}
    >
      <ambientLight intensity={isDay ? 0.95 : 0.55} />
      <pointLight position={[5, 5, 5]} intensity={isDay ? 0.6 : 0.3} />

      <ParallaxRig>
        {!isDay && <Stars />}
        {showSky && isDay && <Sun onActivate={onCelestialClick} />}
        {showSky && !isDay && <Moon onActivate={onCelestialClick} />}

        {["cloudy", "rain", "snow", "storm", "fog"].includes(category) && (
          <CloudLayer count={category === "storm" ? 6 : 4} dark={!isDay} />
        )}

        {category === "rain" && <Precipitation type="rain" count={400} />}
        {category === "storm" && <Precipitation type="rain" count={650} />}
        {category === "snow" && <Precipitation type="snow" count={260} />}
      </ParallaxRig>

      <EffectComposer multisampling={0}>
        <Bloom
          luminanceThreshold={0.32}
          luminanceSmoothing={0.9}
          intensity={isDay ? 0.5 : 0.8}
          mipmapBlur
        />
        <Vignette eskil={false} offset={0.25} darkness={0.55} />
      </EffectComposer>
    </Canvas>
  );
}
