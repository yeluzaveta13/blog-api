import { describe, expect, it } from "bun:test";

import { registerSchema } from "../../modules/auth/auth.dto";

describe("Auth Validation Unit Tests", () => {
  
  it("Пароль має бути відхилений, якщо менше 5 унікальних літер", () => {
    const result = registerSchema.safeParse({
      firstName: "Liza",
      lastName: "Dev",
      login: "test@mail.com",
      password: "Aa122222" 
    });
    
    expect(result.success).toBe(false);
  });

  it("Правильний пароль має проходити валідацію", () => {
    const result = registerSchema.safeParse({
      firstName: "Liza",
      lastName: "Dev",
      login: "test@mail.com",
      password: "Liza123Password!" 
    });
    
    expect(result.success).toBe(true);
  });
});
