import { db, pool } from '../db/client.js';
import type { NewCreature } from '../db/schema.js';
import { creatures } from '../db/schema.js';

const ADJECTIVES = [
  'Nebula',
  'Quantum',
  'Solar',
  'Lunar',
  'Nova',
  'Cosmic',
  'Astral',
  'Meteor',
  'Comet',
  'Stellar',
  'Eclipse',
  'Aurora',
];

const ANIMALS = [
  { name: 'Fox', icon: '🦊' },
  { name: 'Owl', icon: '🦉' },
  { name: 'Turtle', icon: '🐢' },
  { name: 'Serpent', icon: '🐍' },
  { name: 'Beetle', icon: '🪲' },
  { name: 'Jellyfish', icon: '🪼' },
  { name: 'Lynx', icon: '🐈' },
  { name: 'Moth', icon: '🦋' },
  { name: 'Salamander', icon: '🦎' },
  { name: 'Crab', icon: '🦀' },
  { name: 'Falcon', icon: '🦅' },
  { name: 'Slug', icon: '🐌' },
  { name: 'Badger', icon: '🦡' },
  { name: 'Newt', icon: '🐸' },
  { name: 'Ray', icon: '🐟' },
];

const PLANETS = [
  'Xenara',
  'Orin',
  'Kepler-9',
  'Veyra',
  'Thalos',
  'Nyx',
  'Astra',
  'Draco',
  'Lyra',
  'Zephyr',
];

const DIETS = ['herbivore', 'carnivore', 'omnivore', 'energy'] as const;
const TEMPERAMENTS = ['calm', 'playful', 'shy', 'aggressive'] as const;
const SIZES = ['S', 'M', 'L', 'XL'] as const;
const ENVIRONMENTS = ['forest', 'desert', 'ocean', 'ice', 'crystal', 'void'] as const;

function buildCreatures(): NewCreature[] {
  const rows: NewCreature[] = [];
  let index = 0;

  for (const adjective of ADJECTIVES) {
    for (const animal of ANIMALS) {
      const name = `${adjective} ${animal.name}`;
      const planet = PLANETS[(index * 3) % PLANETS.length];
      const diet = DIETS[index % DIETS.length];
      const size = SIZES[Math.floor(index / DIETS.length) % SIZES.length];
      const temperament =
        TEMPERAMENTS[Math.floor(index / (DIETS.length * SIZES.length)) % TEMPERAMENTS.length];
      const environment = ENVIRONMENTS[(index * 5) % ENVIRONMENTS.length];
      const dangerLevel = ((index * 7) % 10) + 1;
      const lifespanYears = 3 + ((index * 13) % 198);
      const dailyFoodCost = Number((4 + ((index * 37) % 9600) / 100).toFixed(2));

      rows.push({
        name,
        icon: animal.icon,
        planet,
        diet,
        temperament,
        size,
        dangerLevel,
        lifespanYears,
        dailyFoodCost,
        preferredEnvironment: environment,
        description: `${name} is a ${temperament} ${diet} creature from ${planet}. It prefers ${environment} environments, grows to size ${size}, and has a danger level of ${dangerLevel}/10.`,
      });

      index += 1;
    }
  }

  return rows;
}

const rows = buildCreatures();
await db.insert(creatures).values(rows).onConflictDoNothing({ target: creatures.name });
const total = await db.$count(creatures);
console.log(`Seed complete: ${rows.length} generated, ${total} creatures in the database.`);
await pool.end();
