import {
  PoseKeypoints,
  calculateJointAngleDeg,
  getAverageAngle,
} from '../poseDetector';

export type RepStage = 'top' | 'descending' | 'bottom' | 'ascending';

export interface RepCounterUpdate {
  repIncremented: boolean;
  /** -1 (bottom/chest down) -> 0 (mid) -> +1 (top/lockout) for character sync */
  repPhase: number;
  elbowAngle: number | null;
  stage: RepStage;
}

export class PushupRepCounter {
  private stage: RepStage = 'top';
  private readonly downAngleThreshold = 98; // degrees at elbow for bottom of push-up
  private readonly upAngleThreshold = 158; // degrees near lockout

  reset(): void {
    this.stage = 'top';
  }

  update(keypoints: PoseKeypoints): RepCounterUpdate {
    const leftElbow = calculateJointAngleDeg(
      keypoints.left_shoulder,
      keypoints.left_elbow,
      keypoints.left_wrist
    );
    const rightElbow = calculateJointAngleDeg(
      keypoints.right_shoulder,
      keypoints.right_elbow,
      keypoints.right_wrist
    );

    const elbowAngle = getAverageAngle([leftElbow, rightElbow]);
    if (elbowAngle === null) {
      return {
        repIncremented: false,
        repPhase: 0,
        elbowAngle: null,
        stage: this.stage,
      };
    }

    // Map elbow angle (90..170 deg) into character phase (-1..+1)
    const clamped = Math.max(85, Math.min(175, elbowAngle));
    const repPhase = Number((((clamped - 130) / 45)).toFixed(2));

    let repIncremented = false;

    if (elbowAngle < this.upAngleThreshold - 8 && this.stage === 'top') {
      this.stage = 'descending';
    }

    if (elbowAngle <= this.downAngleThreshold) {
      this.stage = 'bottom';
    } else if (this.stage === 'bottom' && elbowAngle > this.downAngleThreshold + 8) {
      this.stage = 'ascending';
    }

    if (this.stage === 'ascending' && elbowAngle >= this.upAngleThreshold) {
      this.stage = 'top';
      repIncremented = true;
    }

    return {
      repIncremented,
      repPhase,
      elbowAngle: Math.round(elbowAngle),
      stage: this.stage,
    };
  }
}