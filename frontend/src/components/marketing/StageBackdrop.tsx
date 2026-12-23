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

export function StageBackdrop({
  scene,
  children,
  eager = false,
}: {
  scene: SceneId;
  children: ReactNode;
  eager?: boolean;
}) {
  const base = `/images/scenes/${scene}`;
  return (
    <div className="mp-mkt-scene">
      <div className="mp-mkt-scene-media" aria-hidden="true">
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
            sizes="(min-width: 1024px) 78vw, 100vw"
          />
          <source
            type="image/webp"
            srcSet={`${base}-800.webp 800w, ${base}-1600.webp 1600w`}
            sizes="(min-width: 1024px) 78vw, 100vw"
          />
          <img
            src={`${base}-1600.webp`}
            alt=""
            width={1600}
            height={900}
            loading={eager ? "eager" : "lazy"}
            decoding="async"
          />
        </picture>
      </div>
      <div className="mp-mkt-scene-shade" aria-hidden="true" />
      {children}
    </div>
  );
}
