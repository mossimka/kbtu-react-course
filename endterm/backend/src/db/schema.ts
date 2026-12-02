import {
  index,
  integer,
  numeric,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';

export const dietEnum = pgEnum('diet', ['herbivore', 'carnivore', 'omnivore', 'energy']);
export const temperamentEnum = pgEnum('temperament', ['calm', 'playful', 'shy', 'aggressive']);
export const sizeEnum = pgEnum('size', ['S', 'M', 'L', 'XL']);
export const environmentEnum = pgEnum('environment', [
  'forest',
  'desert',
  'ocean',
  'ice',
  'crystal',
  'void',
]);

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  displayName: text('display_name').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const creatures = pgTable(
  'creatures',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    name: text('name').notNull().unique(),
    icon: text('icon').notNull(),
    planet: text('planet').notNull(),
    diet: dietEnum('diet').notNull(),
    temperament: temperamentEnum('temperament').notNull(),
    size: sizeEnum('size').notNull(),
    dangerLevel: integer('danger_level').notNull(),
    lifespanYears: integer('lifespan_years').notNull(),
    dailyFoodCost: numeric('daily_food_cost', {
      precision: 10,
      scale: 2,
      mode: 'number',
    }).notNull(),
    preferredEnvironment: environmentEnum('preferred_environment').notNull(),
    description: text('description').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('creatures_planet_idx').on(table.planet),
    index('creatures_diet_idx').on(table.diet),
    index('creatures_temperament_idx').on(table.temperament),
    index('creatures_size_idx').on(table.size),
    index('creatures_danger_level_idx').on(table.dangerLevel),
  ],
);

export const habitats = pgTable(
  'habitats',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    environment: environmentEnum('environment').notNull(),
    size: sizeEnum('size').notNull(),
    capacity: integer('capacity').notNull(),
    dailyBudget: numeric('daily_budget', { precision: 10, scale: 2, mode: 'number' }).notNull(),
    description: text('description').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index('habitats_user_id_idx').on(table.userId)],
);

export const adoptions = pgTable(
  'adoptions',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    creatureId: uuid('creature_id')
      .notNull()
      .references(() => creatures.id, { onDelete: 'cascade' }),
    habitatId: uuid('habitat_id')
      .notNull()
      .references(() => habitats.id, { onDelete: 'cascade' }),
    happiness: integer('happiness').notNull(),
    dailyFeedCost: numeric('daily_feed_cost', {
      precision: 10,
      scale: 2,
      mode: 'number',
    }).notNull(),
    adoptedAt: timestamp('adopted_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('adoptions_user_creature_unique').on(table.userId, table.creatureId),
    index('adoptions_user_id_idx').on(table.userId),
    index('adoptions_habitat_id_idx').on(table.habitatId),
  ],
);

export const favorites = pgTable(
  'favorites',
  {
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    creatureId: uuid('creature_id')
      .notNull()
      .references(() => creatures.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.creatureId] })],
);

export type User = typeof users.$inferSelect;
export type Creature = typeof creatures.$inferSelect;
export type NewCreature = typeof creatures.$inferInsert;
export type Habitat = typeof habitats.$inferSelect;
export type Adoption = typeof adoptions.$inferSelect;
export type Favorite = typeof favorites.$inferSelect;
