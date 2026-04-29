import { db } from "../../db";
import { comments } from "../../db/schema";
import { eq, and, desc } from "drizzle-orm";

export class CommentsService {
  // Створення коментаря
  async createComment(userId: number, data: { content: string; postId: number }) {
    const [newComment] = await db
      .insert(comments)
      .values({
        text: data.content,
        postId: data.postId,
        authorId: userId,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returning();
    return newComment;
  }

  async getCommentsByPostId(postId: number, skip: number = 0, offset: number = 30) {
    return await db.query.comments.findMany({
      where: eq(comments.postId, postId),
      limit: offset,
      offset: skip,
      orderBy: [desc(comments.createdAt)],
    });
  }

  async deleteComment(id: number, userId: number) {
    const existing = await db.query.comments.findFirst({
      where: and(eq(comments.id, id), eq(comments.authorId, userId)),
    });
    if (!existing) return null;

    await db.delete(comments).where(eq(comments.id, id));
    return id;
  }
}

export const commentsService = new CommentsService();