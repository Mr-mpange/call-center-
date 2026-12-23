type SectionWatermarkProps = {
  word: string;
  tone: "dark" | "light";
};

export function SectionWatermark({ word, tone }: SectionWatermarkProps) {
  const label = word.trim().toUpperCase();
  const chars = Math.max(label.replace(/\s+/g, " ").length, 1);
  return (
    <div
      className={`mp-mkt-section-watermark is-${tone}`}
      aria-hidden="true"
      style={{ ["--wm-chars" as string]: String(chars) }}
    >
      {label}
    </div>
  );
}
