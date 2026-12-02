import type { CreatureSize, Diet, Environment, Temperament } from './creature.ts';

export interface HabitatResident {
  adoptionId: string;
  creatureId: string;
  happiness: number;
  dailyFeedCost: number;
  adoptedAt: string;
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
