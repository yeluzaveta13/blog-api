import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { postsService } from "./posts.service";
import { authMiddleware } from "../auth/auth.middleware";

type Variables = {
  user: {
    id: number;
    login: string;
  };
};

export const postsRouter = new Hono<{ Variables: Variables }>();

const postSchema = z.object({
  title: z.string().min(1, "Назва обов'язкова").max(200, "Назва занадто довга"),
  content: z.string().min(1, "Текст обов'язковий").max(2000, "Текст занадто довгий"),
});

postsRouter.get("/", async (c) => {
  const skip = Number(c.req.query("skip") || 0);
  const offset = Number(c.req.query("offset") || 30);
  const userId = c.req.query("userId") ? Number(c.req.query("userId")) : undefined;

  const result = await postsService.getAllPosts(skip, offset, userId);
  return c.json(result);
});

postsRouter.post("/", authMiddleware, zValidator("json", postSchema), async (c) => {
  const user = c.get("user"); 
  const body = c.req.valid("json");
  const post = await postsService.createPost(user.id, body);
  return c.json(post, 201);
});

postsRouter.get("/:id", async (c) => {
  const id = Number(c.req.param("id"));
  const post = await postsService.getPostById(id);
  if (!post) return c.json({ error: "Пост не знайдено" }, 404);
  return c.json(post);
});

postsRouter.patch("/:id", authMiddleware, zValidator("json", postSchema.partial()), async (c) => {
  const id = Number(c.req.param("id"));
  const user = c.get("user");
  const body = c.req.valid("json");

  const updated = await postsService.updatePost(id, user.id, body);
  if (!updated) return c.json({ error: "Ви не можете редагувати цей пост або його не існує" }, 403);
  return c.json(updated);
});

postsRouter.delete("/:id", authMiddleware, async (c) => {
  const id = Number(c.req.param("id"));
  const user = c.get("user");

  const deletedId = await postsService.deletePost(id, user.id);
  if (!deletedId) return c.json({ error: "Ви не можете видалити цей пост або його не існує" }, 403);
  return c.json({ id: deletedId });
});