export function calculateAttendancePercentage(attended: number, conducted: number): number {
  if (conducted === 0) return 100;
  return Math.min(100, Math.max(0, (attended / conducted) * 100));
}

export function calculateSafeBunks(
  attended: number,
  conducted: number,
  target: number
): number {
  if (conducted === 0) return 0;
  const percentage = calculateAttendancePercentage(attended, conducted);
  if (percentage < target) return 0;
  
  // (attended / (conducted + B)) >= target / 100
  // B <= (attended * 100 / target) - conducted
  const maxBunks = Math.floor((attended * 100) / target - conducted);
  return Math.max(0, maxBunks);
}

export function calculateRecoveryClasses(
  attended: number,
  conducted: number,
  target: number
): number {
  const percentage = calculateAttendancePercentage(attended, conducted);
  if (percentage >= target) return 0;
  if (target >= 100) return 999; // mathematically impossible if they ever missed a class, cap it or display large number

  // (attended + R) / (conducted + R) >= target / 100
  // R >= (target * conducted - 100 * attended) / (100 - target)
  const recovery = Math.ceil((target * conducted - 100 * attended) / (100 - target));
  return Math.max(0, recovery);
}
