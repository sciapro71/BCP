"use client";

import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import type { SpotLight } from "three";
import { CarModel } from "./CarModel";
import { CameraRig } from "./CameraRig";
import type { ShowroomState } from "./showroom-state";

/**
 * Plateau de showroom : sol sombre, plateau circulaire souligné d'un liseré
 * champagne, environnement lumineux « atelier privé » construit en
 * Lightformers (aucune ressource réseau), balayage de lumière continu via la
 * rotation de l'environnement.
 */
export function ShowroomScene({ state }: { state: ShowroomState }) {
  const sweepLight = useRef<SpotLight>(null);
  const scene = useThree((s) => s.scene);

  useFrame(({ clock }) => {
    if (state.reducedMotion) return;
    const t = clock.elapsedTime;
    // Reflets qui se déplacent lentement sur la carrosserie.
    scene.environmentRotation.y = t * 0.045;
    // Rai de lumière : léger balancement pendant l'intro puis respiration.
    const l = sweepLight.current;
    if (l) {
      l.position.x = Math.sin(t * 0.25) * 4;
      l.intensity = 40 + Math.sin(t * 0.7) * 8;
    }
  });

  return (
    <>
      <CameraRig state={state} />
      <CarModel state={state} />

      {/* Sol du showroom */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, 0]}>
        <circleGeometry args={[16, 64]} />
        <meshStandardMaterial color="#0a0a0a" roughness={0.32} metalness={0.25} />
      </mesh>

      {/* Liseré du plateau */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]}>
        <ringGeometry args={[3.25, 3.29, 96]} />
        <meshBasicMaterial color="#b89a63" transparent opacity={0.35} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 0]}>
        <circleGeometry args={[3.25, 96]} />
        <meshStandardMaterial color="#101010" roughness={0.22} metalness={0.4} />
      </mesh>

      <ContactShadows
        position={[0, 0.004, 0]}
        opacity={0.82}
        scale={11}
        blur={2.4}
        far={3}
        resolution={state.isCoarsePointer ? 256 : 512}
        color="#000000"
      />

      {/* Lumière d'appoint qui balaie la carrosserie */}
      <spotLight
        ref={sweepLight}
        position={[2, 5.2, 3]}
        angle={0.7}
        penumbra={0.9}
        intensity={40}
        color="#f6ecd8"
        distance={20}
      />
      <ambientLight intensity={0.12} color="#f2eee6" />

      {/* Environnement showroom : rampes lumineuses d'atelier */}
      <Environment resolution={256} frames={1}>
        <color attach="background" args={["#0d0c0b"]} />
        {/* Grande verrière douce au-dessus */}
        <Lightformer
          form="rect"
          position={[0, 6, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[9, 6, 1]}
          intensity={2.6}
          color="#fdf6e7"
        />
        {/* Rampes latérales — reflets longs sur les flancs */}
        <Lightformer
          form="rect"
          position={[-7, 2.2, 0]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[10, 1.1, 1]}
          intensity={1.9}
          color="#f3e9d4"
        />
        <Lightformer
          form="rect"
          position={[7, 2.6, 0]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[10, 0.9, 1]}
          intensity={1.5}
          color="#efe6d6"
        />
        {/* Ligne chaude champagne en fond, signature de la maison */}
        <Lightformer
          form="rect"
          position={[0, 1.1, -8]}
          scale={[12, 0.35, 1]}
          intensity={1.1}
          color="#c8a76b"
        />
        {/* Contre-jour frontal froid très doux pour dessiner la calandre */}
        <Lightformer
          form="rect"
          position={[0, 2, 8]}
          rotation={[0, Math.PI, 0]}
          scale={[7, 0.8, 1]}
          intensity={0.9}
          color="#e9e4da"
        />
      </Environment>
    </>
  );
}
