"use client";

import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Camera, Vector3 } from "three";
import { POSES, SCROLL_SEQUENCE, type CameraPose } from "./car-config";
import type { ShowroomState } from "./showroom-state";

function smoothstep(a: number, b: number, x: number) {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

const tmpPos = new Vector3();
const tmpTarget = new Vector3();
const lerpedPos = new Vector3();
const lerpedTarget = new Vector3();

function poseAt(scroll: number, out: { position: Vector3; target: Vector3 }) {
  let from: CameraPose = POSES.hero;
  let to: CameraPose = POSES.hero;
  let t = 0;
  for (const seg of SCROLL_SEQUENCE) {
    if (scroll >= seg.end) {
      from = POSES[seg.to];
      to = POSES[seg.to];
      t = 0;
    } else if (scroll >= seg.start) {
      from = POSES[seg.from];
      to = POSES[seg.to];
      t = smoothstep(seg.start, seg.end, scroll);
      break;
    } else {
      break;
    }
  }
  out.position.fromArray(from.position).lerp(tmpPos.fromArray(to.position), t);
  out.target.fromArray(from.target).lerp(tmpTarget.fromArray(to.target), t);
}

const scratch = { position: new Vector3(), target: new Vector3() };
const rightAxis = new Vector3();
const upWorld = new Vector3(0, 1, 0);

/**
 * Adapte le cadrage au format de l'écran :
 * — paysage : décalage latéral pour laisser la colonne de texte respirer à
 *   gauche, véhicule à droite comme sur une affiche publicitaire ;
 * — portrait : caméra reculée, champ élargi et véhicule assis dans la
 *   moitié basse de l'écran, sous le texte du hero.
 */
function applyFraming(camera: Camera, aspect: number, pos: Vector3, target: Vector3) {
  if (aspect > 1.1) {
    const amount = Math.min(1.6, (aspect - 1.1) * 1.9);
    rightAxis.subVectors(target, pos).cross(upWorld).normalize();
    pos.addScaledVector(rightAxis, -amount);
    target.addScaledVector(rightAxis, -amount);
  } else {
    // Portrait : recule la caméra le long de l'axe de visée et vise plus
    // haut pour faire descendre le véhicule dans le cadre.
    const tightness = Math.min(1, (1.1 - aspect) / 0.65);
    rightAxis.subVectors(pos, target).normalize();
    pos.addScaledVector(rightAxis, tightness * 3.6);
    target.y += tightness * 0.85;
    pos.y += tightness * 0.5;
  }
}

export function CameraRig({ state }: { state: ShowroomState }) {
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  const initialized = useRef(false);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.25);
    const { intro, introStart, scroll, pointer, reducedMotion } = state;

    // Progression de l'intro en temps réel (0,35 s de latence, 4,6 s de plan).
    if (introStart.value !== null && intro.value < 1) {
      const elapsed = (performance.now() - introStart.value) / 1000;
      intro.value = Math.min(1, Math.max(0, (elapsed - 0.35) / 4.6));
    }

    // Pose issue du scroll (par défaut : pose hero).
    poseAt(scroll.value, scratch);

    // Cinématique d'introduction : du très gros plan vers la pose hero.
    if (intro.value < 1 && scroll.value < 0.02 && !reducedMotion) {
      const t = smoothstep(0, 1, intro.value);
      scratch.position
        .copy(tmpPos.fromArray(POSES.introClose.position))
        .lerp(tmpPos.set(...POSES.hero.position), t);
      scratch.target
        .copy(tmpTarget.fromArray(POSES.introClose.target))
        .lerp(tmpTarget.set(...POSES.hero.target), t);
    }

    applyFraming(camera, size.width / size.height, scratch.position, scratch.target);

    // Parallaxe pointeur, discrète et jamais gênante.
    const parallax = reducedMotion ? 0 : 0.18;
    scratch.position.x += pointer.x * parallax;
    scratch.position.y += -pointer.y * parallax * 0.5;

    if (!initialized.current) {
      camera.position.copy(scratch.position);
      lerpedPos.copy(scratch.position);
      lerpedTarget.copy(scratch.target);
      initialized.current = true;
    } else {
      // Amortissement indépendant du framerate (travelling fluide même à
      // bas FPS — critique sur mobile).
      const kPos = 1 - Math.exp(-5.2 * dt);
      const kTarget = 1 - Math.exp(-5.8 * dt);
      lerpedPos.lerp(scratch.position, kPos);
      lerpedTarget.lerp(scratch.target, kTarget);
      camera.position.copy(lerpedPos);
    }
    camera.lookAt(lerpedTarget);
  });

  return null;
}
