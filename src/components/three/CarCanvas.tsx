"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { useProgress } from "@react-three/drei";
import { ACESFilmicToneMapping } from "three";
import { ShowroomScene } from "./ShowroomScene";
import type { ShowroomState } from "./showroom-state";

/**
 * Canvas 3D du showroom. Monté uniquement côté client, après le contenu
 * essentiel. Le rendu est suspendu quand la scène sort de l'écran.
 */
export function CarCanvas({
  state,
  onReady,
  onProgress,
}: {
  state: ShowroomState;
  onReady?: () => void;
  onProgress?: (progress: number, active: boolean) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);

  // Suspend le rendu hors écran (économie batterie/GPU).
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { rootMargin: "100px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={containerRef} className="absolute inset-0" aria-hidden="true">
      <ProgressBridge onProgress={onProgress} />
      <Canvas
        dpr={state.isCoarsePointer ? [1, 1.5] : [1, 2]}
        frameloop={visible ? "always" : "never"}
        camera={{ fov: 32, near: 0.1, far: 60, position: [3.35, 1.25, 4.35] }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        }}
        onCreated={({ gl }) => {
          gl.toneMapping = ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.12;
        }}
        style={{ touchAction: "pan-y" }}
      >
        <Suspense fallback={<SceneReadyProbe onReady={undefined} />}>
          <ShowroomScene state={state} />
          <SceneReadyProbe onReady={onReady} />
        </Suspense>
      </Canvas>
    </div>
  );
}

/** Remonte la progression réelle du chargement (GLB + textures) vers le DOM. */
function ProgressBridge({
  onProgress,
}: {
  onProgress?: (progress: number, active: boolean) => void;
}) {
  const { progress, active } = useProgress();
  useEffect(() => {
    onProgress?.(progress, active);
  }, [progress, active, onProgress]);
  return null;
}

/** Signale au DOM que la scène (modèle inclus) est effectivement montée. */
function SceneReadyProbe({ onReady }: { onReady?: () => void }) {
  useEffect(() => {
    if (onReady) onReady();
  }, [onReady]);
  return null;
}
