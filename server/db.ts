import { desc, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/better-sqlite3";
import Database from "better-sqlite3";
import { InsertUser, Pothole, InsertPothole, potholes, users } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;
let _sqliteDb: Database.Database | null = null;

// Lazily create the drizzle instance
export async function getDb() {
  if (!_db) {
    try {
      _sqliteDb = new Database('sqlite.db');
      _db = drizzle(_sqliteDb);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onConflictDoUpdate({
      target: users.openId,
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

/**
 * Calculate haversine distance between two coordinates in meters.
 */
function haversineDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371000; // Earth's radius in meters
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const d = R * c;

  return d;
}

export async function createPothole(
  userId: number,
  latitude: string,
  longitude: string,
  severity: "low" | "medium" | "high",
  description?: string,
  photoUrl?: string
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(potholes).values({
    userId,
    latitude,
    longitude,
    severity,
    description,
    photoUrl,
  });

  return result;
}

export async function getPotholeById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(potholes)
    .where(eq(potholes.id, id))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getAllPotholes() {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(potholes).orderBy(desc(potholes.createdAt));
}

/**
 * Find potholes within a specified radius of a given coordinate.
 */
export async function getPotholesNearby(
  latitude: number,
  longitude: number,
  radiusMeters: number = 500
) {
  const db = await getDb();
  if (!db) return [];

  const allPotholes = await db.select().from(potholes);

  const nearby = allPotholes
    .map((pothole) => {
      const distance = haversineDistance(
        latitude,
        longitude,
        parseFloat(pothole.latitude),
        parseFloat(pothole.longitude)
      );
      return { ...pothole, distance };
    })
    .filter((pothole) => pothole.distance <= radiusMeters)
    .sort((a, b) => a.distance - b.distance);

  return nearby;
}

export async function getPotholesByUserId(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(potholes)
    .where(eq(potholes.userId, userId))
    .orderBy(desc(potholes.createdAt));
}

export { haversineDistance };
