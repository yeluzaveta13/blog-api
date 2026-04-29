import type { Context, Next } from "hono";
import { getCookie } from "hono/cookie";
import { redis } from "../../redis";

export const authMiddleware = async (c: Context, next: Next) => {
  const sessionId = getCookie(c, "sessionId");

  if (!sessionId) {
    return c.json({ error: "Користувач не авторизований" }, 401);
  }

  const userRaw = await redis.get(`session:${sessionId}`);
  if (!userRaw) {
    return c.json({ error: "Сесія застаріла" }, 401);
  }

  try {
    const user = JSON.parse(userRaw);
    
    
    const validUser = {
      ...user,
      id: user.id ? Number(user.id) : 1, 
      login: user.login || "Liza"
    };

    c.set("user", validUser);
    console.log("Авторизовано юзера з ID:", validUser.id);
  } catch (e) {
    return c.json({ error: "Помилка сесії" }, 500);
  }

  await next();
};