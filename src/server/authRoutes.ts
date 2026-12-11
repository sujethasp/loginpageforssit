import { Router, type Request, type Response, type NextFunction } from 'express';
import {
  type ActiveSessionRecord,
  type AuthDatabase,
  DuplicateUserError,
  type PublicUserRecord,
} from './db.ts';
import {
  generateSessionToken,
  hashPassword,
  hashSessionToken,
  verifyPassword,
} from './password.ts';
import {
  normalizeEmail,
  normalizeIdentifier,
  normalizeUsername,
  validateLoginInput,
  validatePasswordUpdateInput,
  validateRegistrationInput,
} from '../shared/validation.ts';

interface AuthenticatedRequest extends Request {
  auth?: {
    user: PublicUserRecord;
    session: ActiveSessionRecord;
    tokenHash: string;
  };
}

interface RateLimitBucket {
  count: number;
  resetAt: number;
}

const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX_ATTEMPTS = 60;

function createRateLimiter() {
  const buckets = new Map<string, RateLimitBucket>();

  return (req: Request, res: Response, next: NextFunction) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const now = Date.now();
    const existing = buckets.get(ip);

    if (!existing || now > existing.resetAt) {
      buckets.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
      next();
      return;
    }

    if (existing.count >= RATE_LIMIT_MAX_ATTEMPTS) {
      res.status(429).json({
        error: 'Too many authentication attempts. Please wait a few minutes and try again.',
      });
      return;
    }

    existing.count += 1;
    next();
  };
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return null;
  }
  const token = header.slice('Bearer '.length).trim();
  return token.length > 0 ? token : null;
}

export function createAuthRouter(db: AuthDatabase): Router {
  const router = Router();
  const authRateLimit = createRateLimiter();

  const requireAuth = (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ) => {
    const token = extractBearerToken(req);
    if (!token) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }

    const tokenHash = hashSessionToken(token);
    const active = db.findValidSession(tokenHash);
    if (!active) {
      res.status(401).json({ error: 'Session is invalid or has expired.' });
      return;
    }

    req.auth = {
      user: active.user,
      session: active.session,
      tokenHash,
    };
    next();
  };

  router.post('/auth/register', authRateLimit, async (req: Request, res: Response) => {
    try {
      const body = (req.body ?? {}) as Record<string, unknown>;
      const rawUsername = typeof body.username === 'string' ? body.username : '';
      const rawEmail = typeof body.email === 'string' ? body.email : '';
      const rawPassword = typeof body.password === 'string' ? body.password : '';
      const rawConfirm =
        typeof body.confirmPassword === 'string' ? body.confirmPassword : undefined;

      const validation = validateRegistrationInput(
        {
          username: rawUsername,
          email: rawEmail,
          password: rawPassword,
          confirmPassword: rawConfirm,
        },
        { requireConfirm: rawConfirm !== undefined }
      );

      if (!validation.valid) {
        res.status(400).json({
          error: 'Please correct the highlighted fields.',
          fieldErrors: validation.errors,
        });
        return;
      }

      const username = normalizeUsername(rawUsername);
      const email = normalizeEmail(rawEmail);
      const passwordHash = await hashPassword(rawPassword);

      const user = db.insertUser({
        username,
        email,
        passwordHash,
      });

      db.deleteExpiredSessions();
      const token = generateSessionToken();
      const session = db.createSession(user.user_id, hashSessionToken(token));

      res.status(201).json({
        token,
        user,
        session,
      });
    } catch (error: unknown) {
      if (error instanceof DuplicateUserError) {
        res.status(409).json({
          error: error.message,
          fieldErrors: { [error.field]: error.message },
        });
        return;
      }

      console.error('Registration failed:', error);
      res.status(500).json({
        error: 'Unable to complete registration right now. Please try again.',
      });
    }
  });

  router.post('/auth/login', authRateLimit, async (req: Request, res: Response) => {
    try {
      const body = (req.body ?? {}) as Record<string, unknown>;
      const rawIdentifier = typeof body.identifier === 'string' ? body.identifier : '';
      const rawPassword = typeof body.password === 'string' ? body.password : '';

      const validation = validateLoginInput({
        identifier: rawIdentifier,
        password: rawPassword,
      });

      if (!validation.valid) {
        res.status(400).json({
          error: 'Please enter both your username or email and password.',
          fieldErrors: validation.errors,
        });
        return;
      }

      const identifier = normalizeIdentifier(rawIdentifier);
      const record = db.findUserByIdentifier(identifier);

      if (!record) {
        res.status(401).json({
          error: 'Invalid username/email or password.',
        });
        return;
      }

      const passwordMatches = await verifyPassword(rawPassword, record.password);
      if (!passwordMatches) {
        res.status(401).json({
          error: 'Invalid username/email or password.',
        });
        return;
      }

      db.deleteExpiredSessions();
      const token = generateSessionToken();
      const session = db.createSession(record.user_id, hashSessionToken(token));

      const publicUser: PublicUserRecord = {
        user_id: record.user_id,
        username: record.username,
        email: record.email,
        created_at: record.created_at,
      };

      res.status(200).json({
        token,
        user: publicUser,
        session,
      });
    } catch (error: unknown) {
      console.error('Login failed:', error);
      res.status(500).json({
        error: 'Unable to sign in right now. Please try again.',
      });
    }
  });

  router.get('/auth/me', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    res.status(200).json({
      user: req.auth!.user,
      session: req.auth!.session,
    });
  });

  router.post('/auth/logout', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    db.deleteSession(req.auth!.tokenHash);
    res.status(200).json({ signedOut: true });
  });

  router.patch(
    '/auth/password',
    requireAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const body = (req.body ?? {}) as Record<string, unknown>;
        const currentPassword =
          typeof body.currentPassword === 'string' ? body.currentPassword : '';
        const newPassword =
          typeof body.newPassword === 'string' ? body.newPassword : '';
        const confirmNewPassword =
          typeof body.confirmNewPassword === 'string' ? body.confirmNewPassword : '';

        const validation = validatePasswordUpdateInput({
          currentPassword,
          newPassword,
          confirmNewPassword,
        });

        if (!validation.valid) {
          res.status(400).json({
            error: 'Please correct the highlighted fields.',
            fieldErrors: validation.errors,
          });
          return;
        }

        const record = db.findUserByIdentifier(req.auth!.user.username);
        if (!record) {
          res.status(404).json({ error: 'Account not found.' });
          return;
        }

        const validCurrent = await verifyPassword(currentPassword, record.password);
        if (!validCurrent) {
          res.status(401).json({
            error: 'Current password is incorrect.',
            fieldErrors: { currentPassword: 'Current password is incorrect.' },
          });
          return;
        }

        const nextHash = await hashPassword(newPassword);
        db.updateUserPassword(record.user_id, nextHash);

        res.status(200).json({ updated: true });
      } catch (error: unknown) {
        console.error('Password update failed:', error);
        res.status(500).json({
          error: 'Unable to update your password right now. Please try again.',
        });
      }
    }
  );

  router.get('/users', requireAuth, (_req: AuthenticatedRequest, res: Response) => {
    try {
      const users = db.listUsers();
      res.status(200).json({
        total: users.length,
        users,
      });
    } catch (error: unknown) {
      console.error('Failed to list users:', error);
      res.status(500).json({
        error: 'Unable to load registered accounts right now.',
      });
    }
  });

  return router;
}
