"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import {
  Box3,
  Color,
  Group,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Object3D,
  Vector3,
} from "three";
import { heroModel } from "@/config/site";
import {
  HOOD_NODE,
  HOOD_SEQUENCE,
  MANUAL_YAW_LIMIT,
  PAINT_COLORS,
  PAINT_MATERIALS,
} from "./car-config";
import type { ShowroomState } from "./showroom-state";

/** Longueur cible du véhicule en unités monde (les poses caméra en dépendent). */
const TARGET_LENGTH = 4.6;

function smoothstep(a: number, b: number, x: number) {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

export function CarModel({ state }: { state: ShowroomState }) {
  const { scene } = useGLTF(heroModel.path);
  const yawGroup = useRef<Group>(null);
  const paintColor = useRef(new Color(PAINT_COLORS[0].hex));
  const idleYaw = useRef(0);

  /**
   * Normalisation du modèle : recentrage au sol et mise à l'échelle pour que
   * la longueur corresponde à TARGET_LENGTH — le remplacement du .glb ne
   * casse donc pas la composition caméra.
   */
  const { normalizedScale, normalizedOffset, paintMaterials, hoodNode, hoodBaseRotation } =
    useMemo(() => {
      const box = new Box3().setFromObject(scene);
      const size = box.getSize(new Vector3());
      const center = box.getCenter(new Vector3());
      const length = Math.max(size.x, size.z);
      const scale = TARGET_LENGTH / (length || 1);

      const paints: (MeshPhysicalMaterial | MeshStandardMaterial)[] = [];
      const seen = new Set<string>();
      scene.traverse((obj: Object3D) => {
        const mesh = obj as Mesh;
        if (!mesh.isMesh) return;
        const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        for (const mat of materials) {
          if (
            mat &&
            PAINT_MATERIALS.includes(mat.name as (typeof PAINT_MATERIALS)[number]) &&
            !seen.has(mat.uuid)
          ) {
            seen.add(mat.uuid);
            paints.push(mat as MeshPhysicalMaterial);
          }
        }
      });

      const hood = scene.getObjectByName(HOOD_NODE) ?? null;
      return {
        normalizedScale: scale,
        normalizedOffset: new Vector3(-center.x, -box.min.y, -center.z),
        paintMaterials: paints,
        hoodNode: hood,
        hoodBaseRotation: hood ? hood.rotation.clone() : null,
      };
    }, [scene]);

  // Applique immédiatement la teinte courante (évite un flash à l'arrivée).
  useEffect(() => {
    const def = PAINT_COLORS.find((c) => c.key === state.paint.key) ?? PAINT_COLORS[0];
    paintColor.current.set(def.hex);
    for (const mat of paintMaterials) {
      mat.color.copy(paintColor.current);
      mat.roughness = def.roughness;
      mat.metalness = def.metalness;
      // Supprime la normal map de « flakes » très agressive du modèle pour
      // un rendu de peinture lisse type carrosserie neuve (le clearcoat est
      // conservé pour le vernis).
      mat.normalMap = null;
      const phys = mat as MeshPhysicalMaterial;
      if (phys.clearcoatNormalMap) phys.clearcoatNormalMap = null;
      mat.needsUpdate = true;
    }
    // Le verre du modèle utilise KHR_materials_transmission : sur mobile,
    // la transmission est coûteuse — on la garde car la surface est faible,
    // mais on s'assure que les ombres du véhicule restent désactivées.
    scene.traverse((obj) => {
      const mesh = obj as Mesh;
      if (mesh.isMesh) {
        mesh.castShadow = false;
        mesh.receiveShadow = false;
        const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        for (const mat of materials) {
          // Neutralise les marquages de démonstration Khronos : lettrage
          // « 3DCommerce » des flancs de pneus.
          if (mat?.name === "Tireside") {
            const std = mat as MeshStandardMaterial;
            std.map = null;
            std.color.set("#141414");
            std.needsUpdate = true;
          }
        }
      }
    });
    // …et la plaque d'immatriculation factice du modèle.
    const plate = scene.getObjectByName("License Plate");
    if (plate) plate.visible = false;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paintMaterials, scene]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 1 / 30);
    const scroll = state.scroll.value;

    // ── Teinte de carrosserie : interpolation douce vers la cible ──────────
    const def = PAINT_COLORS.find((c) => c.key === state.paint.key) ?? PAINT_COLORS[0];
    const target = new Color(def.hex);
    if (!paintColor.current.equals(target)) {
      paintColor.current.lerp(target, 1 - Math.exp(-6 * dt));
      for (const mat of paintMaterials) {
        mat.color.copy(paintColor.current);
        mat.roughness += (def.roughness - mat.roughness) * (1 - Math.exp(-6 * dt));
      }
    }

    // ── Rotation du plateau : tour lent + interaction, uniquement au repos ─
    const group = yawGroup.current;
    if (group) {
      const atRest = scroll < 0.03 || scroll > 0.97;
      if (atRest && !state.reducedMotion) {
        idleYaw.current += dt * 0.055;
      }
      state.manualYaw.target = Math.max(
        -MANUAL_YAW_LIMIT,
        Math.min(MANUAL_YAW_LIMIT, state.manualYaw.target),
      );
      state.manualYaw.current +=
        (state.manualYaw.target - state.manualYaw.current) * (1 - Math.exp(-5 * dt));
      const yawTarget = atRest
        ? Math.sin(idleYaw.current) * 0.16 + state.manualYaw.current
        : state.manualYaw.current * 0.25;
      group.rotation.y += (yawTarget - group.rotation.y) * (1 - Math.exp(-4 * dt));
    }

    // ── Capot : ouverture réelle sur son pivot pendant « Mécanique » ───────
    if (hoodNode && hoodBaseRotation && !state.reducedMotion) {
      const { start, peak, end, angle } = HOOD_SEQUENCE;
      const opening = smoothstep(start, peak, scroll) * (1 - smoothstep(peak + 0.02, end, scroll));
      hoodNode.rotation.x = hoodBaseRotation.x + angle * opening;
    }
  });

  return (
    <group ref={yawGroup}>
      <group scale={normalizedScale}>
        <primitive object={scene} position={normalizedOffset} />
      </group>
    </group>
  );
}

useGLTF.preload(heroModel.path);
