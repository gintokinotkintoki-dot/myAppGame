import { AnimalSpecies, BodyShapeId } from '../types/user';

export interface AnimalOption {
  species: AnimalSpecies;
  label: string;
  tagline: string;
  idlePhrase: string;
  tapPhrase: string;
}

export interface BodyShapeOption {
  id: BodyShapeId;
  label: string;
  description: string;
  /** Base scale multipliers before skill-tree morphing */
  widthScale: number;
  heightScale: number;
}

export const ANIMAL_OPTIONS: AnimalOption[] = [
  {
    species: 'cat',
    label: 'Cat',
    tagline: 'Agile, sharp reflexes & high-rep energy',
    idlePhrase: 'Ready for a set, human?',
    tapPhrase: 'Meow! Let us knock out some reps!',
  },
  {
    species: 'bear',
    label: 'Bear',
    tagline: 'Raw power & heavy calisthenics endurance',
    idlePhrase: 'Time to build serious strength.',
    tapPhrase: 'Roar! Push through the burn!',
  },
  {
    species: 'wolf',
    label: 'Wolf',
    tagline: 'Relentless pack drive & daily streaks',
    idlePhrase: 'Never skip before the 4 AM reset.',
    tapPhrase: 'Awoo! Keep the streak alive!',
  },
  {
    species: 'fox',
    label: 'Fox',
    tagline: 'Quick combos & skill-tree precision',
    idlePhrase: 'Every rep moves the skill tree up.',
    tapPhrase: 'Let us unlock the next branch!',
  },
  {
    species: 'panda',
    label: 'Panda',
    tagline: 'Steady consistency & balanced control',
    idlePhrase: 'Calm mind, strong core, clean reps.',
    tapPhrase: 'One set at a time—let us go!',
  },
];

export const BODY_SHAPE_OPTIONS: BodyShapeOption[] = [
  {
    id: 'lean',
    label: 'Lean',
    description: 'Lighter frame with quick leverage',
    widthScale: 0.92,
    heightScale: 1.0,
  },
  {
    id: 'average',
    label: 'Average',
    description: 'Balanced starting build',
    widthScale: 1.0,
    heightScale: 1.0,
  },
  {
    id: 'stocky',
    label: 'Stocky',
    description: 'Broad, solid baseline frame',
    widthScale: 1.12,
    heightScale: 0.97,
  },
  {
    id: 'tall_slim',
    label: 'Tall & Slim',
    description: 'Longer reach and frame',
    widthScale: 0.94,
    heightScale: 1.07,
  },
];