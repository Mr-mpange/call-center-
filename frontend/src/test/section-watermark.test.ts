import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

describe("marketing section watermarks", () => {
  it("renders a decorative fitted watermark for every nav-linked marketing section", () => {
    const files = [
      "src/components/marketing/MarketingHome.tsx",
      "src/components/marketing/CallJourneySection.tsx",
      "src/components/marketing/InteractivePricingContact.tsx",
    ]
      .map((file) => readFileSync(resolve(file), "utf8"))
      .join("\n");
    for (const word of [
      "Products",
      "Solutions",
      "How it works",
      "Security",
      "Pricing",
      "Contact",
    ]) {
      expect(files).toContain(`word="${word}"`);
    }
    const component = readFileSync(
      resolve("src/components/marketing/SectionWatermark.tsx"),
      "utf8",
    );
    expect(component).toContain('aria-hidden="true"');
    const css = readFileSync(resolve("src/components/marketing/mpange-marketing.css"), "utf8");
    expect(css).toContain("--wm-chars");
    expect(css).toContain("mp-mkt-section-watermark");
  });
});
