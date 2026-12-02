import { eq } from 'drizzle-orm';
import { db } from '../db/client.js';
import type { User } from '../db/schema.js';
import { users } from '../db/schema.js';

export type PublicUser = Omit<User, 'passwordHash'>;

const publicUserColumns = {
  id: users.id,
  email: users.email,
  displayName: users.displayName,
  createdAt: users.createdAt,
};

/** Finds a user record by normalized email including the password hash for login checks. */
export async function findUserByEmail(email: string): Promise<User | null> {
  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  return user ?? null;
}

/** Finds a public user profile by ID. */
export async function findPublicUserById(id: string): Promise<PublicUser | null> {
  const [user] = await db.select(publicUserColumns).from(users).where(eq(users.id, id)).limit(1);
  return user ?? null;
}

/** Inserts a new user and returns the public profile fields. */
export async function createUser(input: {
  email: string;
  passwordHash: string;
  displayName: string;
}): Promise<PublicUser> {
  const [user] = await db.insert(users).values(input).returning(publicUserColumns);
  return user;
}
