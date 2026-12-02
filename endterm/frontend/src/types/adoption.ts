import type { CreatureSize, Diet, Environment, Temperament } from './creature.ts';

export interface CompatibilityReport {
  compatible: boolean;
  happiness: number;
  dailyFeedCost: number;
  conflicts: string[];
  warnings: string[];
}

export interface AdoptionInput {
  creatureId: string;
  habitatId: string;
}

export interface Adoption {
  id: string;
  userId: string;
  creatureId: string;
  habitatId: string;
  happiness: number;
  dailyFeedCost: number;
  adoptedAt: string;
}

export interface AdoptionWithDetails extends Adoption {
  creature: {
    id: string;
    name: string;
    icon: string;
    planet: string;
    diet: Diet;
    temperament: Temperament;
    size: CreatureSize;
    dangerLevel: number;
  };
  habitat: {
    id: string;
    name: string;
    environment: Environment;
    size: CreatureSize;
  };
}
