import type { Creature, Habitat } from '../db/schema.js';

export type CompatibilityCreature = Pick<
  Creature,
  'diet' | 'temperament' | 'size' | 'dailyFoodCost' | 'preferredEnvironment'
>;

export type CompatibilityHabitat = Pick<
  Habitat,
  'environment' | 'size' | 'capacity' | 'dailyBudget'
>;

export interface CompatibilityReport {
  compatible: boolean;
  happiness: number;
  dailyFeedCost: number;
  conflicts: string[];
  warnings: string[];
}

const SIZE_RANK: Record<Creature['size'], number> = {
  S: 1,
  M: 2,
  L: 3,
  XL: 4,
};

const BASE_HAPPINESS = 70;
const ENVIRONMENT_MATCH_BONUS = 15;
const ENVIRONMENT_MISMATCH_PENALTY = 20;
const TEMPERAMENT_CLASH_PENALTY = 15;
const CROWDING_PENALTY = 5;

function roundCurrency(value: number): number {
  return Math.round(value * 100) / 100;
}

function clampHappiness(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

/**
 * Evaluates whether a candidate creature can safely join a habitat and computes
 * expected happiness, feed cost, hard conflicts, and soft warnings.
 */
export function evaluateAdoptionCompatibility(
  candidate: CompatibilityCreature,
  habitat: CompatibilityHabitat,
  existingResidents: CompatibilityCreature[],
): CompatibilityReport {
  const conflicts: string[] = [];
  const warnings: string[] = [];

  if (existingResidents.length >= habitat.capacity) {
    conflicts.push(
      `Habitat is at full capacity (${existingResidents.length}/${habitat.capacity}).`,
    );
  }

  if (SIZE_RANK[candidate.size] > SIZE_RANK[habitat.size]) {
    conflicts.push(`Creature size (${candidate.size}) exceeds habitat size (${habitat.size}).`);
  }

  const hasCarnivore = existingResidents.some((resident) => resident.diet === 'carnivore');
  const hasHerbivore = existingResidents.some((resident) => resident.diet === 'herbivore');
  if (
    (candidate.diet === 'carnivore' && hasHerbivore) ||
    (candidate.diet === 'herbivore' && hasCarnivore)
  ) {
    conflicts.push('Carnivores and herbivores cannot share the same habitat.');
  }

  const currentFeedCost = existingResidents.reduce(
    (sum, resident) => sum + resident.dailyFoodCost,
    0,
  );
  const projectedFeedCost = roundCurrency(currentFeedCost + candidate.dailyFoodCost);
  if (projectedFeedCost > habitat.dailyBudget) {
    conflicts.push(
      `Daily feed cost (${projectedFeedCost.toFixed(2)}) exceeds habitat budget (${habitat.dailyBudget.toFixed(2)}).`,
    );
  }

  let happiness = BASE_HAPPINESS;
  if (candidate.preferredEnvironment === habitat.environment) {
    happiness += ENVIRONMENT_MATCH_BONUS;
  } else {
    happiness -= ENVIRONMENT_MISMATCH_PENALTY;
    warnings.push(
      `Environment mismatch: prefers ${candidate.preferredEnvironment} over ${habitat.environment} (-${ENVIRONMENT_MISMATCH_PENALTY} happiness).`,
    );
  }

  const allResidents = [...existingResidents, candidate];
  const aggressiveCount = allResidents.filter(
    (resident) => resident.temperament === 'aggressive',
  ).length;
  const shyCount = allResidents.filter((resident) => resident.temperament === 'shy').length;
  const clashPairs = aggressiveCount * shyCount;
  if (clashPairs > 0) {
    const clashPenalty = clashPairs * TEMPERAMENT_CLASH_PENALTY;
    happiness -= clashPenalty;
    warnings.push(
      `${clashPairs} aggressive/shy temperament pair${clashPairs > 1 ? 's' : ''} detected (-${clashPenalty} happiness).`,
    );
  }

  const halfCapacity = Math.floor(habitat.capacity / 2);
  const crowdingExcess = Math.max(0, allResidents.length - halfCapacity);
  if (crowdingExcess > 0) {
    const crowdingPenalty = crowdingExcess * CROWDING_PENALTY;
    happiness -= crowdingPenalty;
    warnings.push(
      `Crowding beyond half capacity (${allResidents.length}/${habitat.capacity}, -${crowdingPenalty} happiness).`,
    );
  }

  return {
    compatible: conflicts.length === 0,
    happiness: clampHappiness(happiness),
    dailyFeedCost: roundCurrency(candidate.dailyFoodCost),
    conflicts,
    warnings,
  };
}
