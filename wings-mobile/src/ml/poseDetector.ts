export type PoseLandmarkName =
  | 'left_shoulder'
  | 'right_shoulder'
  | 'left_elbow'
  | 'right_elbow'
  | 'left_wrist'
  | 'right_wrist'
  | 'left_hip'
  | 'right_hip'
  | 'left_knee'
  | 'right_knee'
  | 'left_ankle'
  | 'right_ankle';

export interface PoseLandmark {
  x: number; // normalized 0..1
  y: number; // normalized 0..1
  z?: number;
  visibility?: number;
}

export type PoseKeypoints = Partial<Record<PoseLandmarkName, PoseLandmark>>;

export interface PoseFrameResult {
  keypoints: PoseKeypoints;
  timestampMs: number;
  confidence: number;
}

/**
 * Calculates angle in degrees (0..180) at vertex B formed by points A - B - C.
 */
export function calculateJointAngleDeg(
  a?: PoseLandmark,
  b?: PoseLandmark,
  c?: PoseLandmark
): number | null {
  if (!a || !b || !c) return null;

  const minVis = 0.4;
  if (
    (a.visibility !== undefined && a.visibility < minVis) ||
    (b.visibility !== undefined && b.visibility < minVis) ||
    (c.visibility !== undefined && c.visibility < minVis)
  ) {
    return null;
  }

  const abx = a.x - b.x;
  const aby = a.y - b.y;
  const cbx = c.x - b.x;
  const cby = c.y - b.y;

  const dot = abx * cbx + aby * cby;
  const magAB = Math.hypot(abx, aby);
  const magCB = Math.hypot(cbx, cby);

  if (magAB === 0 || magCB === 0) return null;

  const cosine = Math.max(-1, Math.min(1, dot / (magAB * magCB)));
  return (Math.acos(cosine) * 180) / Math.PI;
}

export function getAverageAngle(
  angles: (number | null)[]
): number | null {
  const valid = angles.filter((v): v is number => v !== null && !Number.isNaN(v));
  if (valid.length === 0) return null;
  return valid.reduce((sum, v) => sum + v, 0) / valid.length;
}