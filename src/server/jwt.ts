import jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';

export interface JwtPayload {
  userId: string;
  email: string;
  fullName: string;
  iat?: number;
  exp?: number;
}

// Ensure JWT secret exists with fallback for development
const getJwtSecret = (): string => {
  return process.env.JWT_SECRET || 'secureauth_default_dev_secret_key_2026';
};

// Generate JWT Access Token
export function generateToken(payload: { userId: string; email: string; fullName: string }): string {
  const secret = getJwtSecret();
  return jwt.sign(
    {
      userId: payload.userId,
      email: payload.email,
      fullName: payload.fullName,
    },
    secret,
    {
      expiresIn: '24h',
    }
  );
}

// Verify Token
export function verifyToken(token: string): { valid: boolean; payload?: JwtPayload; error?: string } {
  try {
    const secret = getJwtSecret();
    const decoded = jwt.verify(token, secret) as JwtPayload;
    return { valid: true, payload: decoded };
  } catch (err: any) {
    return {
      valid: false,
      error: err.name === 'TokenExpiredError' ? 'Token has expired' : 'Invalid token signature',
    };
  }
}

// Decode Token without verification (for inspection lab)
export function inspectToken(token: string): {
  header?: any;
  payload?: JwtPayload;
  valid: boolean;
  error?: string;
  expiresInSeconds?: number;
} {
  try {
    const decodedUntrusted = jwt.decode(token, { complete: true });
    if (!decodedUntrusted) {
      return { valid: false, error: 'Malformed JWT string' };
    }
    const verification = verifyToken(token);
    const payload = decodedUntrusted.payload as JwtPayload;
    let expiresInSeconds: number | undefined;
    if (payload && payload.exp) {
      expiresInSeconds = Math.max(0, payload.exp - Math.floor(Date.now() / 1000));
    }
    return {
      header: decodedUntrusted.header,
      payload,
      valid: verification.valid,
      error: verification.error,
      expiresInSeconds,
    };
  } catch (e: any) {
    return { valid: false, error: e.message || 'Failed to inspect token' };
  }
}

// Express Middleware for protected routes
export interface AuthenticatedRequest extends Request {
  user?: JwtPayload;
}

export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({
      success: false,
      error: 'Access denied. No bearer token provided.',
      code: 'MISSING_TOKEN',
    });
    return;
  }

  const token = authHeader.split(' ')[1];
  const verification = verifyToken(token);

  if (!verification.valid || !verification.payload) {
    res.status(401).json({
      success: false,
      error: verification.error || 'Unauthorized',
      code: 'INVALID_TOKEN',
    });
    return;
  }

  req.user = verification.payload;
  next();
}
