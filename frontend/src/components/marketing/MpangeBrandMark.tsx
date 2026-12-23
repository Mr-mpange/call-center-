import React from "react";

export function MpangeBrandMark({
  size = 32,
  tone = "dark",
}: {
  size?: number;
  tone?: "dark" | "light";
}) {
  const fill = tone === "dark" ? "#070d19" : "#f2efe8";
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
    >
      <path d="M10 50V14h10l12 17 12-17h10v36H44V31L32 47 20 31v19z" fill={fill} />
      <rect x="49" y="10" width="5" height="5" fill="#2563eb" />
    </svg>
  );
}
