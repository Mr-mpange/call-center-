/** Ventra #work frame scale: 1 → peak across 0–0.4, hold through 0.6, back to 1 at 1. */
export function ventraFrameScale(progress: number, peak: number): number {
  const p = Math.min(1, Math.max(0, progress));
  const top = Math.max(1, peak);
  if (p <= 0.4) return 1 + (top - 1) * (p / 0.4);
  if (p <= 0.6) return top;
  return top - (top - 1) * ((p - 0.6) / 0.4);
}

/** Ventra project image drift, in percent of the frame, from 0 to -6. */
export function ventraImageShift(progress: number): number {
  return -6 * Math.min(1, Math.max(0, progress));
}

export function cappedPeakScale(
  frameWidth: number,
  viewportWidth: number,
  desired = 1.14286,
): number {
  const room = Math.max(1, viewportWidth - 24);
  const width = Math.max(1, frameWidth);
  return Math.max(1, Math.min(desired, room / width));
}
