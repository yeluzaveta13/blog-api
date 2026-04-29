import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { commentsService } from "./comments.service";
import { authMiddleware } from "../auth/auth.middleware";
import { createCommentSchema } from "./comments.dto"; 

type Variables = {
  user: { id: number; login: string };
};

export const commentsRouter = new Hono<{ Variables: Variables }>();

commentsRouter.post(
  "/", 
  authMiddleware, 
  zValidator("json", createCommentSchema), 
  async (c) => {
    const user = c.get("user");
    const data = c.req.valid("json"); 

    const comment = await commentsService.createComment(user.id, {
      postId: data.postId,
      content: data.content
    });

    return c.json(comment, 201);
  }
);

commentsRouter.get("/", async (c) => {
  const postId = Number(c.req.query("postId"));
  const skip = Number(c.req.query("skip") || 0);
  const offset = Number(c.req.query("offset") || 30);

  if (!postId) {
    return c.json({ error: "Параметр postId обов'язковий" }, 400);
  }

  const result = await commentsService.getCommentsByPostId(postId, skip, offset);
  return c.json(result);
});

commentsRouter.delete("/:id", authMiddleware, async (c) => {
  const id = Number(c.req.param("id"));
  const user = c.get("user");

  const deletedId = await commentsService.deleteComment(id, user.id);
  
  if (!deletedId) {
    return c.json({ error: "Коментар не знайдено або ви не є його автором" }, 403);
  }

  return c.json({ id: deletedId });
});

export default commentsRouter;