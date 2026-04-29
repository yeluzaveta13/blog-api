import { z } from "zod";

export const registerSchema = z.object({
  firstName: z.string().min(2, "Ім'я має бути від 2 символів").max(50),
  lastName: z.string().min(2, "Прізвище має бути від 2 символів").max(50),
  login: z.string().refine(val => {
    const isEmail = z.string().email().safeParse(val).success;
    const isPhone = /^\+?[1-9]\d{1,14}$/.test(val);
    return isEmail || isPhone;
  }, { message: "Логіном може бути тільки номер телефону або email" }),
  password: z.string().min(8).max(100)
    .refine(val => {
      const uniqueLetters = new Set(val.replace(/[^a-zA-Z]/g, "").split("")).size;
      const hasUpper = /[A-Z]/.test(val);
      const hasLower = /[a-z]/.test(val);
      const hasNumber = /[0-9]/.test(val);
      
      return uniqueLetters >= 5 && hasUpper && hasLower && hasNumber;
    }, { message: "Пароль має містити 5 різних літер у різних регістрах та цифру" })
});

export const loginSchema = z.object({
  login: z.string().min(1, "Введіть логін"),
  password: z.string().min(1, "Введіть пароль")
});