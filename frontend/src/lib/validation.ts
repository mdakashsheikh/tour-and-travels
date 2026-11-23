// Mirrors the backend zod rules in backend/src/app/modules/user/user.validation.ts

export function validatePassword(password: string): string | undefined {
  if (password.length < 8) return "Password must be at least 8 characters.";
  if (!/[A-Z]/.test(password)) return "Password must contain at least 1 uppercase letter.";
  if (!/\d/.test(password)) return "Password must contain at least 1 number.";
  if (!/[!@#$%^&*]/.test(password)) return "Password must contain at least 1 special character (!@#$%^&*).";
}

export function validatePhone(phone: string): string | undefined {
  if (!/^(?:\+8801\d{9}|01\d{9})$/.test(phone)) return "Use a Bangladeshi number: 01XXXXXXXXX or +8801XXXXXXXXX.";
}

export const PASSWORD_HINT = "At least 8 characters with an uppercase letter, a number and one of !@#$%^&*";
