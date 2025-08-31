import { Context } from "hono";
import jwt from "@tsndr/cloudflare-worker-jwt";

export interface JWTPayload {
  userId: number;
  email: string;
  role: string;
  iat: number;
  exp: number;
}

export async function generateToken(userId: number, email: string, role: string, secret: string): Promise<string> {
  const payload: JWTPayload = {
    userId,
    email,
    role,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + (7 * 24 * 60 * 60), // 7 days
  };

  return await jwt.sign(payload, secret);
}

export async function verifyToken(token: string, secret: string): Promise<JWTPayload | null> {
  try {
    const isValid = await jwt.verify(token, secret);
    if (!isValid) return null;
    
    const payload = jwt.decode(token);
    return payload.payload as JWTPayload;
  } catch {
    return null;
  }
}

export async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hash = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hash))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  const passwordHash = await hashPassword(password);
  return passwordHash === hash;
}

export function requireAuth(requiredRole?: string) {
  return async (c: Context, next: () => Promise<void>) => {
    const authHeader = c.req.header('Authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const token = authHeader.substring(7);
    const secret = c.env.JWT_SECRET || 'your-secret-key';
    const payload = await verifyToken(token, secret);
    
    if (!payload) {
      return c.json({ error: 'Invalid token' }, 401);
    }

    if (requiredRole && payload.role !== requiredRole && payload.role !== 'admin') {
      return c.json({ error: 'Insufficient permissions' }, 403);
    }

    c.set('user', payload);
    await next();
  };
}

export function getCurrentUser(c: Context): JWTPayload {
  return c.get('user');
}
