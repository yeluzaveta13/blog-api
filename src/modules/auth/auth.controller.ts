import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { setCookie, deleteCookie, getCookie } from "hono/cookie";
import { db } from "../../db";
import { users } from "../../db/schema";
import { eq } from "drizzle-orm";
import { authService } from "./auth.service";

import { registerSchema, loginSchema } from "./auth.dto";

const auth = new Hono();


auth.post("/register", zValidator("json", registerSchema), async (c) => {
  const data = c.req.valid("json");
  try {
    
    const passwordHash = await Bun.password.hash(data.password);
    
    const createdUsers = await db.insert(users).values({
      firstName: data.firstName,
      lastName: data.lastName,
      login: data.login,
      passwordHash: passwordHash,
    }).returning();

    const newUser = createdUsers[0];

    if (!newUser) {
      return c.json({ error: "Не вдалося створити користувача" }, 500);
    }

    
    const sessionId = await authService.createSession(newUser.id);
    
    
    setCookie(c, "sessionId", sessionId, {
      httpOnly: true,
      secure: true, 
      sameSite: "Lax",
      maxAge: 60 * 60 * 24, 
    });

    return c.json({ 
      message: "Успішно зареєстровано!", 
      user: { id: newUser.id, login: newUser.login } 
    }, 201);

  } catch (error: any) {
    
    if (error.code === '23505') {
      return c.json({ error: "Цей логін уже зайнятий" }, 409);
    }
    return c.json({ error: "Помилка сервера" }, 500);
  }
});


auth.post("/login", zValidator("json", loginSchema), async (c) => {
  const { login, password } = c.req.valid("json");
  
  const authError = "Невірний логін або пароль";

  try {
    const [user] = await db.select().from(users).where(eq(users.login, login));
    
    
    if (!user || !(await Bun.password.verify(password, user.passwordHash))) {
      return c.json({ error: authError }, 401);
    }

    const sessionId = await authService.createSession(user.id);
    
    setCookie(c, "sessionId", sessionId, {
      httpOnly: true,
      secure: true,
      sameSite: "Lax",
      maxAge: 60 * 60 * 24,
    });

    return c.json({ message: "Вхід успішний!" });
  } catch (error) {
    return c.json({ error: "Помилка сервера" }, 500);
  }
});


auth.post("/logout", async (c) => {
  const sessionId = getCookie(c, "sessionId");
  
  if (sessionId) {
    
    await authService.deleteSession(sessionId);
    deleteCookie(c, "sessionId");
  }
  
  return c.json({ message: "Сесію видалено" });
});

export default auth;