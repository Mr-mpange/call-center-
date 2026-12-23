import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  cappedPeakScale,
  ventraFrameScale,
  ventraImageShift,
} from "../components/marketing/scrollMotion";

describe("Ventra-matched scroll motion", () => {
  it("scales a pinned frame up, holds, then settles like the reference", () => {
    expect(ventraFrameScale(0, 1.14)).toBeCloseTo(1, 5);
    expect(ventraFrameScale(0.4, 1.14)).toBeCloseTo(1.14, 5);
    expect(ventraFrameScale(0.5, 1.14)).toBeCloseTo(1.14, 5);
    expect(ventraFrameScale(1, 1.14)).toBeCloseTo(1, 5);
    expect(ventraImageShift(0)).toBeCloseTo(0, 5);
    expect(ventraImageShift(1)).toBeCloseTo(-6, 5);
  });

  it("keeps a scaled frame inside the viewport", () => {
    expect(cappedPeakScale(1040, 1280) * 1040).toBeLessThanOrEqual(1280 - 32 + 0.01);
    expect(cappedPeakScale(335, 375) * 335).toBeLessThanOrEqual(375 - 32 + 0.01);
  });

  it("keeps reduced-motion and no-JS fallbacks in the marketing styles", () => {
    const css = readFileSync(resolve("src/components/marketing/mpange-marketing.css"), "utf8");
    expect(css).toContain("prefers-reduced-motion: reduce");
    expect(css).toContain(".mp-mkt-showcase-stage");
    expect(css).toContain("0.98");
    const journey = readFileSync(
      resolve("src/components/marketing/CallJourneySection.tsx"),
      "utf8",
    );
    expect(journey).toContain("ventraFrameScale");
    expect(journey).toContain("prefers-reduced-motion: reduce");
    expect(journey).toContain("StageBackdrop");
    const backdrop = readFileSync(resolve("src/components/marketing/StageBackdrop.tsx"), "utf8");
    expect(backdrop).toContain("image/avif");
    expect(backdrop).toContain('loading={eager ? "eager" : "lazy"}');
    expect(backdrop).toContain("mp-mkt-scene-overlay");
    expect(backdrop).toContain("SCENE_ALT");
    const journeySource = readFileSync(
      resolve("src/components/marketing/CallJourneySection.tsx"),
      "utf8",
    );
    expect(journeySource).toContain("mp-mkt-journey-detail");
    expect(journeySource).toContain("overlayQuote");
    expect(journeySource).not.toContain("mp-mkt-console-frame");
    const products = readFileSync(
      resolve("src/components/marketing/VentraMotionSections.tsx"),
      "utf8",
    );
    expect(products).toContain("StageBackdrop");
    expect(products).not.toContain("ProductBrowserFrame");
    expect(products).not.toContain("mp-mkt-browser-frame");
  });
});
