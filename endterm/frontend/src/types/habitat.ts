import type { CreatureSize, CreatureSummary, Environment } from './creature.ts';

export interface HabitatResident {
  adoptionId: string;
  creatureId: string;
  happiness: number;
  dailyFeedCost: number;
  adoptedAt: string;
  creature: CreatureSummary;
}

export interface Habitat {
  id: string;
  userId: string;
  name: string;
  environment: Environment;
  size: CreatureSize;
  capacity: number;
  dailyBudget: number;
  description: string;
  createdAt: string;
  occupancy: number;
  totalDailyFeedCost: number;
  averageHappiness: number | null;
  adoptions: HabitatResident[];
}

export interface HabitatFormValues {
  name: string;
  environment: Environment;
  size: CreatureSize;
  capacity: number;
  dailyBudget: number;
  description: string;
}
