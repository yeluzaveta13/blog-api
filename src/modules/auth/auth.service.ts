import { redis } from "../../redis";
import { v4 as uuidv4 } from "uuid";

export const authService = {
  async createSession(userId: number) {
    const sessionId = uuidv4();
    await redis.set(`session:${sessionId}`, userId, "EX", 86400); 
    return sessionId;
  },

  async getUserIdBySession(sessionId: string) {
    const userId = await redis.get(`session:${sessionId}`);
    return userId ? Number(userId) : null;
  },

  async deleteSession(sessionId: string) {
    await redis.del(`session:${sessionId}`);
  }
};