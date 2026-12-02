export type Diet = 'herbivore' | 'carnivore' | 'omnivore' | 'energy';
export type Temperament = 'calm' | 'playful' | 'shy' | 'aggressive';
export type CreatureSize = 'S' | 'M' | 'L' | 'XL';
export type Environment = 'forest' | 'desert' | 'ocean' | 'ice' | 'crystal' | 'void';

export interface Creature {
  id: string;
  name: string;
  icon: string;
  planet: string;
  diet: Diet;
  temperament: Temperament;
  size: CreatureSize;
  dangerLevel: number;
  lifespanYears: number;
  dailyFoodCost: number;
  preferredEnvironment: Environment;
  description: string;
  createdAt: string;
}

/** Subset of creature fields embedded in habitat and adoption responses. */
export type CreatureSummary = Pick<
  Creature,
  'id' | 'name' | 'icon' | 'planet' | 'diet' | 'temperament' | 'size' | 'dangerLevel'
>;

export interface CreatureFacets {
  planets: string[];
  diets: Diet[];
  temperaments: Temperament[];
  sizes: CreatureSize[];
  environments: Environment[];
  dangerRange: { min: number; max: number };
}

export type CreatureSortBy = 'name' | 'dangerLevel' | 'lifespanYears' | 'dailyFoodCost';
export type SortOrder = 'asc' | 'desc';

export interface CreatureFilterParams {
  q?: string;
  planet?: string[];
  diet?: Diet[];
  temperament?: Temperament[];
  size?: CreatureSize[];
  preferredEnvironment?: Environment[];
  dangerMin?: number;
  dangerMax?: number;
  sortBy: CreatureSortBy;
  order: SortOrder;
  page: number;
  pageSize: number;
}
