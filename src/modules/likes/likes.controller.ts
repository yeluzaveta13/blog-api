import { Hono } from "hono";
import { likesService } from "./likes.service";
import { authMiddleware } from "../auth/auth.middleware";

export const likesRouter = new Hono<{ Variables: { user: any } }>();

likesRouter.post("/", authMiddleware, async (c) => {
  const user = c.get("user");
  const entityName = c.req.query("entityName") as "post" | "comment";
  const entityId = Number(c.req.query("entityId"));

  if (!entityName || !entityId) return c.json({ error: "Параметри обов'язкові" }, 400);

  const result = await likesService.toggleLike(user.id, entityName, entityId);

  if (result === "exists") return c.body(null, 204); 

  return c.json({ message: "Лайк поставлено" }, 201);
});

likesRouter.delete("/", authMiddleware, async (c) => {
  const user = c.get("user");
  const entityName = c.req.query("entityName");
  const entityId = Number(c.req.query("entityId"));

  await likesService.removeLike(user.id, entityName!, entityId);
  return c.json({ message: "Лайк видалено" });
});

export default likesRouter;