import { describe, expect, it } from 'vitest';
import {
  evaluateAdoptionCompatibility,
  type CompatibilityCreature,
  type CompatibilityHabitat,
} from './compatibilityService.js';

const baseHabitat: CompatibilityHabitat = {
  environment: 'forest',
  size: 'L',
  capacity: 4,
  dailyBudget: 100,
};

const baseCreature: CompatibilityCreature = {
  diet: 'omnivore',
  temperament: 'calm',
  size: 'M',
  dailyFoodCost: 20,
  preferredEnvironment: 'forest',
};

describe('evaluateAdoptionCompatibility', () => {
  it('returns compatible with 85 happiness when environment matches and no penalties apply', () => {
    const report = evaluateAdoptionCompatibility(baseCreature, baseHabitat, []);

    expect(report).toEqual({
      compatible: true,
      happiness: 85,
      dailyFeedCost: 20,
      conflicts: [],
      warnings: [],
    });
  });

  it('hard rejects when habitat is full', () => {
    const residents = [baseCreature, baseCreature, baseCreature, baseCreature];
    const report = evaluateAdoptionCompatibility(baseCreature, baseHabitat, residents);

    expect(report.compatible).toBe(false);
    expect(report.conflicts.some((item) => item.includes('full capacity'))).toBe(true);
  });

  it('hard rejects when creature size is larger than habitat size', () => {
    const xlCreature: CompatibilityCreature = { ...baseCreature, size: 'XL' };
    const report = evaluateAdoptionCompatibility(xlCreature, baseHabitat, []);

    expect(report.compatible).toBe(false);
    expect(report.conflicts.some((item) => item.includes('exceeds habitat size'))).toBe(true);
  });

  it('hard rejects when carnivore and herbivore would share a habitat', () => {
    const herbivore: CompatibilityCreature = { ...baseCreature, diet: 'herbivore' };
    const carnivore: CompatibilityCreature = { ...baseCreature, diet: 'carnivore' };

    const report = evaluateAdoptionCompatibility(carnivore, baseHabitat, [herbivore]);

    expect(report.compatible).toBe(false);
    expect(report.conflicts.some((item) => item.includes('Carnivores and herbivores'))).toBe(true);
  });

  it('hard rejects when total daily feeding cost exceeds habitat budget', () => {
    const costlyResident: CompatibilityCreature = { ...baseCreature, dailyFoodCost: 85 };
    const report = evaluateAdoptionCompatibility(baseCreature, baseHabitat, [costlyResident]);

    expect(report.compatible).toBe(false);
    expect(report.conflicts.some((item) => item.includes('exceeds habitat budget'))).toBe(true);
  });

  it('penalizes environment mismatch, aggressive+shy pairs, and crowding beyond half capacity', () => {
    const mismatchedHabitat: CompatibilityHabitat = {
      ...baseHabitat,
      environment: 'void',
      capacity: 4,
    };
    const residents: CompatibilityCreature[] = [
      { ...baseCreature, temperament: 'aggressive' },
      { ...baseCreature, temperament: 'calm' },
    ];
    const shyCandidate: CompatibilityCreature = {
      ...baseCreature,
      temperament: 'shy',
      preferredEnvironment: 'forest',
    };

    // 70 - 20 (mismatch) - 15 (1 aggressive*shy pair) - 5 (3 residents vs half capacity 2) = 30
    const report = evaluateAdoptionCompatibility(shyCandidate, mismatchedHabitat, residents);

    expect(report.compatible).toBe(true);
    expect(report.happiness).toBe(30);
    expect(report.warnings).toHaveLength(3);
  });

  it('penalizes crowding beyond half of an odd capacity', () => {
    const oddHabitat: CompatibilityHabitat = { ...baseHabitat, capacity: 5 };
    const residents = [baseCreature, baseCreature];

    const report = evaluateAdoptionCompatibility(baseCreature, oddHabitat, residents);

    // 70 + 15 (match) - 5 (third resident is beyond 2.5) = 80
    expect(report.compatible).toBe(true);
    expect(report.happiness).toBe(80);
    expect(report.warnings).toHaveLength(1);
  });

  it('clamps happiness to 0..100', () => {
    const crowdedHabitat: CompatibilityHabitat = {
      ...baseHabitat,
      environment: 'ice',
      capacity: 10,
      dailyBudget: 500,
    };
    const residents: CompatibilityCreature[] = Array.from({ length: 7 }, () => ({
      ...baseCreature,
      temperament: 'aggressive',
    }));
    const shyCandidate: CompatibilityCreature = {
      ...baseCreature,
      temperament: 'shy',
      preferredEnvironment: 'desert',
    };

    const report = evaluateAdoptionCompatibility(shyCandidate, crowdedHabitat, residents);

    expect(report.compatible).toBe(true);
    expect(report.happiness).toBe(0);
  });
});
