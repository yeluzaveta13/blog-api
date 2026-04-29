import { db } from "../../db";
import { likes } from "../../db/schema";
import { eq, and } from "drizzle-orm";

export class LikesService {
  async toggleLike(userId: number, entityName: string, entityId: number) {
    
    const existing = await db.query.likes.findFirst({
      where: and(
        eq(likes.userId, userId),
        eq(likes.entityName, entityName),
        eq(likes.entityId, entityId)
      ),
    });

    if (existing) return "exists"; 

    
    await db.insert(likes).values({
      userId,
      entityName,
      entityId,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    return "created";
  }

  async removeLike(userId: number, entityName: string, entityId: number) {
    await db.delete(likes).where(
      and(
        eq(likes.userId, userId),
        eq(likes.entityName, entityName),
        eq(likes.entityId, entityId)
      )
    );
  }
}

export const likesService = new LikesService();