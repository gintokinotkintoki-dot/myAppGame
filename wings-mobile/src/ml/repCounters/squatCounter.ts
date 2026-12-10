import {
  PoseKeypoints,
  calculateJointAngleDeg,
  getAverageAngle,
} from '../poseDetector';
import { RepCounterUpdate, RepStage } from './pushupCounter';

export class SquatRepCounter {
  private stage: RepStage = 'top';
  private readonly bottomKneeThreshold = 100;
  private readonly topKneeThreshold = 160;

  reset(): void {
    this.stage = 'top';
  }

  update(keypoints: PoseKeypoints): RepCounterUpdate {
    const leftKnee = calculateJointAngleDeg(
      keypoints.left_hip,
      keypoints.left_knee,
      keypoints.left_ankle
    );
    const rightKnee = calculateJointAngleDeg(
      keypoints.right_hip,
      keypoints.right_knee,
      keypoints.right_ankle
    );

    const kneeAngle = getAverageAngle([leftKnee, rightKnee]);
    if (kneeAngle === null) {
      return {
        repIncremented: false,
        repPhase: 0,
        elbowAngle: null,
        stage: this.stage,
      };
    }

    const clamped = Math.max(85, Math.min(175, kneeAngle));
    const repPhase = Number((((clamped - 130) / 45)).toFixed(2));

    let repIncremented = false;

    if (kneeAngle < this.topKneeThreshold - 8 && this.stage === 'top') {
      this.stage = 'descending';
    }

    if (kneeAngle <= this.bottomKneeThreshold) {
      this.stage = 'bottom';
    } else if (this.stage === 'bottom' && kneeAngle > this.bottomKneeThreshold + 8) {
      this.stage = 'ascending';
    }

    if (this.stage === 'ascending' && kneeAngle >= this.topKneeThreshold) {
      this.stage = 'top';
      repIncremented = true;
    }

    return {
      repIncremented,
      repPhase,
      elbowAngle: Math.round(kneeAngle),
      stage: this.stage,
    };
  }
}