import jwt from "jsonwebtoken";

const SECRET = process.env.JWT_SECRET || "dev-secret-change-me";

export const AUTH_COOKIE = "mq_token";
export const TOKEN_MAX_AGE = 60 * 60 * 24 * 7;

export type TokenPayload = {
  userId: string;
  role: string;
};

export function signToken(payload: TokenPayload): string {
  return jwt.sign(payload, SECRET, { expiresIn: TOKEN_MAX_AGE });
}

export function verifyToken(token: string): TokenPayload | null {
  try {
    const decoded = jwt.verify(token, SECRET);
    if (typeof decoded === "object" && decoded && "userId" in decoded) {
      return { userId: String(decoded.userId), role: String(decoded.role) };
    }
    return null;
  } catch {
    return null;
  }
}
