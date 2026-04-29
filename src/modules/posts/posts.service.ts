import { db } from "../../db"; 
import { posts } from "../../db/schema"; 
import { eq, and, desc } from "drizzle-orm";

export class PostsService {
  
  async createPost(userId: number, data: { title: string; content: string }) {
    const [newPost] = await db
      .insert(posts)
      .values({
        title: data.title,
        content: data.content,
        authorId: userId,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returning();

    return newPost;
  }

  
  async getAllPosts(skip: number = 0, offset: number = 30, userId?: number) {
    const whereClause = userId ? eq(posts.authorId, userId) : undefined;

    const allPosts = await db.query.posts.findMany({
      where: whereClause,
      limit: offset, 
      offset: skip,  
      orderBy: [desc(posts.createdAt)],
    });

    return allPosts.map((post) => ({
      id: post.id,
      title: post.title,
      createdAt: post.createdAt,
      updatedAt: post.updatedAt,
      
      preview: post.content.length > 200 
        ? post.content.substring(0, 200) + "..." 
        : post.content,
    }));
  }


  async getPostById(id: number) {
    const post = await db.query.posts.findFirst({
      where: eq(posts.id, id),
    });
    return post;
  }

  
  async updatePost(id: number, userId: number, data: { title?: string; content?: string }) {
    const existingPost = await db.query.posts.findFirst({
      where: and(eq(posts.id, id), eq(posts.authorId, userId)),
    });

    if (!existingPost) return null;

    const [updatedPost] = await db
      .update(posts)
      .set({
        title: data.title ?? existingPost.title,
        content: data.content ?? existingPost.content,
        updatedAt: new Date(), 
      })
      .where(eq(posts.id, id))
      .returning();

    return updatedPost;
  }

  
  async deletePost(id: number, userId: number) {
    const existingPost = await db.query.posts.findFirst({
      where: and(eq(posts.id, id), eq(posts.authorId, userId)),
    });

    if (!existingPost) return null;

    await db.delete(posts).where(eq(posts.id, id));
    return id;
  }
}

export const postsService = new PostsService();