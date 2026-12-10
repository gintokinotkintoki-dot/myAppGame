export interface TutorialItem {
  slug: string;
  title: string;
  category: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  cues: string[];
}

export interface TrainingGuideItem {
  id: string;
  title: string;
  level: 'Beginner' | 'Intermediate';
  focus: string;
  summary: string;
}

export interface TerminologyItem {
  term: string;
  definition: string;
  example: string;
}

export const WINGS_TUTORIALS: TutorialItem[] = [
  {
    slug: 'push-ups',
    title: 'Standard Push-Ups',
    category: 'Horizontal Push',
    difficulty: 'Beginner',
    cues: [
      'Keep wrists under shoulders and body in a straight plank line.',
      'Lower chest with control until elbows bend near 90 degrees.',
      'Press through palms to lock out with protraction at the top.',
    ],
  },
  {
    slug: 'dips',
    title: 'Parallel Bar Dips',
    category: 'Vertical Push',
    difficulty: 'Beginner',
    cues: [
      'Start with shoulders depressed and elbows slightly tucked.',
      'Descend smoothly without shrugging ears toward shoulders.',
      'Drive up to full lockout without bouncing at the bottom.',
    ],
  },
  {
    slug: 'hollow-body',
    title: 'Hollow Body & Plank',
    category: 'Core',
    difficulty: 'Beginner',
    cues: [
      'Posterior pelvic tilt—flatten lower back and brace abs.',
      'Keep ribs pulled down and glutes engaged.',
    ],
  },
  {
    slug: 'squats',
    title: 'Bodyweight Squats',
    category: 'Legs',
    difficulty: 'Beginner',
    cues: [
      'Sit hips back and down while tracking knees over toes.',
      'Keep heels planted and torso upright.',
    ],
  },
];

export const WINGS_TRAINING_GUIDES: TrainingGuideItem[] = [
  {
    id: 'guide_beg_1',
    title: 'Foundations Consistency Split',
    level: 'Beginner',
    focus: 'Push-Ups, Squats & Core',
    summary: 'Focus on clean rep form, steady set completion, and daily streak consistency.',
  },
  {
    id: 'guide_int_1',
    title: 'Skill Tree Branch Progression',
    level: 'Intermediate',
    focus: 'Push, Vertical Push & Unilateral Prep',
    summary: 'Accumulate optimal reps on each node to unlock deeper calisthenics movements.',
  },
];

export const WINGS_TERMINOLOGY: TerminologyItem[] = [
  {
    term: 'Scapular Protraction',
    definition: 'Spreading shoulder blades apart away from the spine.',
    example: 'Pushing the floor away at the top of a push-up or planche lean.',
  },
  {
    term: 'Isometric Hold',
    definition: 'Holding a static position under tension without joint movement.',
    example: 'Plank holds, L-sit holds, or front lever holds.',
  },
  {
    term: 'RPE',
    definition: 'Rate of Perceived Exertion—how hard a set felt on a 1–10 scale.',
    example: 'RPE 8 means roughly 2 clean reps left in the tank.',
  },
];