import { eq, and, ne } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, rsvps, companions, RSVP, InsertRSVP, Companion, InsertCompanion } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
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

    await db.insert(users).values(values).onDuplicateKeyUpdate({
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

// RSVP queries
export async function createRSVP(data: InsertRSVP & { companions?: Omit<InsertCompanion, 'rsvpId'>[] }): Promise<RSVP | null> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot create RSVP: database not available");
    return null;
  }

  try {
    const { companions: companionsList, ...rsvpData } = data;
    
    // Insert RSVP
    const result = await db.insert(rsvps).values(rsvpData);
    const rsvpId = (result as any)[0]?.insertId;
    
    if (!rsvpId) throw new Error("Failed to get RSVP ID");
    
    // Insert companions if any
    if (companionsList && companionsList.length > 0) {
      const companionsWithRsvpId = companionsList.map(c => ({
        ...c,
        rsvpId,
      }));
      await db.insert(companions).values(companionsWithRsvpId);
    }
    
    return getRSVPById(rsvpId);
  } catch (error) {
    console.error("[Database] Failed to create RSVP:", error);
    throw error;
  }
}

export async function getRSVPById(id: number): Promise<(RSVP & { companions: Companion[] }) | null> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get RSVP: database not available");
    return null;
  }

  try {
    const rsvpResult = await db.select().from(rsvps).where(eq(rsvps.id, id)).limit(1);
    if (rsvpResult.length === 0) return null;
    
    const rsvpData = rsvpResult[0];
    const companionsData = await db.select().from(companions).where(eq(companions.rsvpId, id));
    
    return {
      ...rsvpData,
      companions: companionsData,
    };
  } catch (error) {
    console.error("[Database] Failed to get RSVP:", error);
    throw error;
  }
}

export async function getAllRSVPs(): Promise<(RSVP & { companions: Companion[] })[]> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get RSVPs: database not available");
    return [];
  }

  try {
    const allRsvps = await db.select().from(rsvps);
    
    const rsvpsWithCompanions = await Promise.all(
      allRsvps.map(async (rsvp) => {
        const companionsData = await db.select().from(companions).where(eq(companions.rsvpId, rsvp.id));
        return {
          ...rsvp,
          companions: companionsData,
        };
      })
    );
    
    return rsvpsWithCompanions;
  } catch (error) {
    console.error("[Database] Failed to get all RSVPs:", error);
    throw error;
  }
}

export async function updateRSVP(id: number, data: Partial<InsertRSVP> & { companions?: Omit<InsertCompanion, 'rsvpId'>[] }): Promise<(RSVP & { companions: Companion[] }) | null> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot update RSVP: database not available");
    return null;
  }

  try {
    const { companions: companionsList, ...rsvpData } = data;
    
    // Update RSVP
    if (Object.keys(rsvpData).length > 0) {
      await db.update(rsvps).set(rsvpData).where(eq(rsvps.id, id));
    }
    
    // Update companions if provided
    if (companionsList !== undefined) {
      // Delete existing companions
      await db.delete(companions).where(eq(companions.rsvpId, id));
      
      // Insert new companions
      if (companionsList.length > 0) {
        const companionsWithRsvpId = companionsList.map(c => ({
          ...c,
          rsvpId: id,
        }));
        await db.insert(companions).values(companionsWithRsvpId);
      }
    }
    
    return getRSVPById(id);
  } catch (error) {
    console.error("[Database] Failed to update RSVP:", error);
    throw error;
  }
}

export async function deleteRSVP(id: number): Promise<boolean> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot delete RSVP: database not available");
    return false;
  }

  try {
    // Delete companions first
    await db.delete(companions).where(eq(companions.rsvpId, id));
    
    // Delete RSVP
    await db.delete(rsvps).where(eq(rsvps.id, id));
    
    return true;
  } catch (error) {
    console.error("[Database] Failed to delete RSVP:", error);
    throw error;
  }
}

export async function checkDuplicateGuestName(guestName: string, excludeId?: number): Promise<boolean> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot check duplicate: database not available");
    return false;
  }

  try {
    let query = db.select().from(rsvps).where(eq(rsvps.guestName, guestName));
    
    if (excludeId !== undefined) {
      // Exclude the current RSVP from duplicate check
      query = db.select().from(rsvps).where(and(eq(rsvps.guestName, guestName), ne(rsvps.id, excludeId)));
    }
    
    const result = await query.limit(1);
    return result.length > 0;
  } catch (error) {
    console.error("[Database] Failed to check duplicate:", error);
    throw error;
  }
}
