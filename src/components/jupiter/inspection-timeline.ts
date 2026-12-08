import { systems, type SystemId } from "./disassembly";

export const scanStart = 2.4;
export const scanDuration = .82;
const openStart = 3.9;
// Let one family clear the chassis before the next enters the same workspace.
// The largest skins and the two axles need longer to reach their parking positions.
const travelSeconds: Record<SystemId, number> = {
  body: 2.4, saddle: 1.8, lighting: 1.65, electrical: 1.65,
  chassis: 1.75, runningGear: 2.25, engine: 2.5,
};
const windows = systems.map(({ id }) => ({ start: 0, duration: travelSeconds[id] }));
for (let i = 1; i < windows.length; i++) {
  windows[i].start = windows[i - 1].start + windows[i - 1].duration;
}
const last = windows[windows.length - 1];
const travelTime = last.start + last.duration;
const openEnd = openStart + travelTime;
export const closeStart = openEnd + 3.5;
const returnTimeScale = 1.13;
export const closeEnd = closeStart + travelTime * returnTimeScale;
export const loopDuration = closeEnd + 2.4;

export function stageProgress(seconds: number, index: number) {
  const offset = seconds < closeStart ? seconds - openStart : (closeEnd - seconds) / returnTimeScale;
  const window = windows[index];
  return Math.min(1, Math.max(0, (offset - window.start) / window.duration));
}

export function holdRemaining(seconds: number) {
  if (seconds < scanStart) return scanStart - seconds;
  if (seconds >= scanStart + scanDuration && seconds < openStart) return openStart - seconds;
  if (seconds >= openEnd && seconds < closeStart) return closeStart - seconds;
  if (seconds >= closeEnd) return loopDuration - seconds + scanStart;
  return 0;
}
