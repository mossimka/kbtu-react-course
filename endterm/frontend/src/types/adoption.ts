import type { CreatureSize, CreatureSummary, Environment } from './creature.ts';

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
  creature: CreatureSummary;
  habitat: {
    id: string;
    name: string;
    environment: Environment;
    size: CreatureSize;
  };
}
