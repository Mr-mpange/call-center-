import type { ReactNode } from "react";

export type SceneId =
  | "journey-01-incoming"
  | "journey-02-ivr"
  | "journey-03-agent"
  | "journey-04-escalation"
  | "journey-05-recorded"
  | "product-01-voice"
  | "product-02-workspace"
  | "product-03-ai"
  | "product-04-analytics";

const SCENE_ALT: Record<SceneId, string> = {
  "journey-01-incoming": "Night city seen from a high window as a call comes in",
  "journey-02-ivr": "Blue and white sound waves on a dark reflective surface",
  "journey-03-agent": "A call-center agent wearing a headset at a night desk",
  "journey-04-escalation": "Two supervisors reviewing a wall of status lights",
  "journey-05-recorded": "A quiet desk with a headset after a call is recorded",
  "product-01-voice": "A professional headset on a dark desk",
  "product-02-workspace": "A customer support floor at dusk",
  "product-03-ai": "A glass voice waveform in electric blue and white",
  "product-04-analytics": "Night aerial of a coastal city with blue light trails",
};

export function StageBackdrop({
  scene,
  overlay,
  eager = false,
}: {
  scene: SceneId;
  overlay?: ReactNode;
  eager?: boolean;
}) {
  const base = `/images/scenes/${scene}`;
  return (
    <div className="mp-mkt-scene">
      <div className="mp-mkt-scene-media">
        <picture>
          <source
            media="(max-width: 767px)"
            type="image/avif"
            srcSet={`${base}-m-480.avif 480w, ${base}-m-750.avif 750w`}
            sizes="100vw"
          />
          <source
            media="(max-width: 767px)"
            type="image/webp"
            srcSet={`${base}-m-480.webp 480w, ${base}-m-750.webp 750w`}
            sizes="100vw"
          />
          <source
            type="image/avif"
            srcSet={`${base}-800.avif 800w, ${base}-1600.avif 1600w`}
            sizes="(min-width: 1024px) 70vw, 100vw"
          />
          <source
            type="image/webp"
            srcSet={`${base}-800.webp 800w, ${base}-1600.webp 1600w`}
            sizes="(min-width: 1024px) 70vw, 100vw"
          />
          <img
            src={`${base}-1600.webp`}
            alt={SCENE_ALT[scene]}
            width={1600}
            height={900}
            loading={eager ? "eager" : "lazy"}
            decoding="async"
          />
        </picture>
      </div>
      {overlay ? (
        <>
          <div className="mp-mkt-scene-scrim" aria-hidden="true" />
          <div className="mp-mkt-scene-overlay">{overlay}</div>
        </>
      ) : null}
    </div>
  );
}
