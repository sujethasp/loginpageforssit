import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { hashPasswordSync } from './password.ts';

export interface PublicUserRecord {
  user_id: number;
  username: string;
  email: string;
  created_at: string;
}

export interface UserCredentialRecord extends PublicUserRecord {
  password: string;
}

export interface ActiveSessionRecord {
  session_id: number;
  user_id: number;
  created_at: string;
  expires_at: string;
}

export class DuplicateUserError extends Error {
  public readonly field: 'username' | 'email';

  constructor(field: 'username' | 'email', message: string) {
    super(message);
    this.name = 'DuplicateUserError';
    this.field = field;
  }
}

export interface AuthDatabase {
  insertUser(params: {
    username: string;
    email: string;
    passwordHash: string;
  }): PublicUserRecord;
  findUserByIdentifier(identifier: string): UserCredentialRecord | null;
  findUserById(userId: number): PublicUserRecord | null;
  listUsers(): PublicUserRecord[];
  countUsers(): number;
  updateUserPassword(userId: number, newPasswordHash: string): boolean;
  createSession(userId: number, tokenHash: string, ttlHours?: number): ActiveSessionRecord;
  findValidSession(tokenHash: string): { user: PublicUserRecord; session: ActiveSessionRecord } | null;
  deleteSession(tokenHash: string): void;
  deleteExpiredSessions(): void;
  seedDemoUsersIfEmpty(): void;
  close(): void;
}

const SCHEMA_SQL = `
  CREATE TABLE IF NOT EXISTS users (
    user_id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE COLLATE NOCASE,
    email TEXT NOT NULL UNIQUE COLLATE NOCASE,
    password TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
  );

  CREATE TABLE IF NOT EXISTS sessions (
    session_id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    token_hash TEXT NOT NULL UNIQUE,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    expires_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id);
  CREATE INDEX IF NOT EXISTS idx_sessions_expires_at ON sessions(expires_at);
`;

export function createAuthDatabase(dbPath?: string): AuthDatabase {
  const resolvedPath =
    dbPath ?? path.resolve(process.cwd(), 'data', 'keystone_auth.db');

  if (resolvedPath !== ':memory:') {
    const dir = path.dirname(resolvedPath);
    fs.mkdirSync(dir, { recursive: true });
  }

  const sqlite = new DatabaseSync(resolvedPath);
  sqlite.exec('PRAGMA foreign_keys = ON;');
  if (resolvedPath !== ':memory:') {
    sqlite.exec('PRAGMA journal_mode = WAL;');
  }
  sqlite.exec(SCHEMA_SQL);

  const insertUserStmt = sqlite.prepare(
    'INSERT INTO users (username, email, password) VALUES (?, ?, ?)'
  );
  const selectUserByIdStmt = sqlite.prepare(
    'SELECT user_id, username, email, created_at FROM users WHERE user_id = ?'
  );
  const selectUserByIdentifierStmt = sqlite.prepare(
    'SELECT user_id, username, email, password, created_at FROM users WHERE lower(username) = lower(?) OR lower(email) = lower(?) LIMIT 1'
  );
  const listUsersStmt = sqlite.prepare(
    'SELECT user_id, username, email, created_at FROM users ORDER BY user_id DESC'
  );
  const countUsersStmt = sqlite.prepare('SELECT COUNT(*) AS count FROM users');
  const updatePasswordStmt = sqlite.prepare(
    'UPDATE users SET password = ? WHERE user_id = ?'
  );

  const insertSessionStmt = sqlite.prepare(
    'INSERT INTO sessions (user_id, token_hash, expires_at) VALUES (?, ?, ?)'
  );
  const selectSessionByIdStmt = sqlite.prepare(
    'SELECT session_id, user_id, created_at, expires_at FROM sessions WHERE session_id = ?'
  );
  const selectValidSessionStmt = sqlite.prepare(`
    SELECT
      s.session_id,
      s.user_id,
      s.created_at AS session_created_at,
      s.expires_at,
      u.username,
      u.email,
      u.created_at AS user_created_at
    FROM sessions s
    INNER JOIN users u ON u.user_id = s.user_id
    WHERE s.token_hash = ? AND s.expires_at > ?
    LIMIT 1
  `);
  const deleteSessionStmt = sqlite.prepare(
    'DELETE FROM sessions WHERE token_hash = ?'
  );
  const deleteExpiredSessionsStmt = sqlite.prepare(
    'DELETE FROM sessions WHERE expires_at <= ?'
  );

  return {
    insertUser({ username, email, passwordHash }) {
      const normalizedUsername = username.trim();
      const normalizedEmail = email.trim().toLowerCase();
      try {
        const result = insertUserStmt.run(
          normalizedUsername,
          normalizedEmail,
          passwordHash
        );
        const insertedId = Number(result.lastInsertRowid);
        const row = selectUserByIdStmt.get(insertedId) as unknown as PublicUserRecord | undefined;
        if (!row) {
          throw new Error('Inserted user record could not be loaded.');
        }
        return row;
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : String(error);
        if (message.includes('UNIQUE constraint failed: users.username')) {
          throw new DuplicateUserError(
            'username',
            'That username is already registered.'
          );
        }
        if (message.includes('UNIQUE constraint failed: users.email')) {
          throw new DuplicateUserError(
            'email',
            'An account with this email already exists.'
          );
        }
        throw error;
      }
    },

    findUserByIdentifier(identifier: string) {
      const normalized = identifier.trim();
      const row = selectUserByIdentifierStmt.get(normalized, normalized) as
        | (UserCredentialRecord & Record<string, unknown>)
        | undefined;
      if (!row) return null;
      return {
        user_id: Number(row.user_id),
        username: String(row.username),
        email: String(row.email),
        password: String(row.password),
        created_at: String(row.created_at),
      };
    },

    findUserById(userId: number) {
      const row = selectUserByIdStmt.get(userId) as
        | (PublicUserRecord & Record<string, unknown>)
        | undefined;
      if (!row) return null;
      return {
        user_id: Number(row.user_id),
        username: String(row.username),
        email: String(row.email),
        created_at: String(row.created_at),
      };
    },

    listUsers() {
      const rows = listUsersStmt.all() as Array<PublicUserRecord & Record<string, unknown>>;
      return rows.map((row) => ({
        user_id: Number(row.user_id),
        username: String(row.username),
        email: String(row.email),
        created_at: String(row.created_at),
      }));
    },

    countUsers() {
      const row = countUsersStmt.get() as { count: number } | undefined;
      return row ? Number(row.count) : 0;
    },

    updateUserPassword(userId: number, newPasswordHash: string) {
      const result = updatePasswordStmt.run(newPasswordHash, userId);
      return Number(result.changes) > 0;
    },

    createSession(userId: number, tokenHash: string, ttlHours = 24) {
      const expiresAt = new Date(Date.now() + ttlHours * 60 * 60 * 1000).toISOString();
      const result = insertSessionStmt.run(userId, tokenHash, expiresAt);
      const sessionId = Number(result.lastInsertRowid);
      const row = selectSessionByIdStmt.get(sessionId) as unknown as ActiveSessionRecord;
      return {
        session_id: Number(row.session_id),
        user_id: Number(row.user_id),
        created_at: String(row.created_at),
        expires_at: String(row.expires_at),
      };
    },

    findValidSession(tokenHash: string) {
      const nowIso = new Date().toISOString();
      const row = selectValidSessionStmt.get(tokenHash, nowIso) as
        | Record<string, unknown>
        | undefined;
      if (!row) return null;
      return {
        user: {
          user_id: Number(row.user_id),
          username: String(row.username),
          email: String(row.email),
          created_at: String(row.user_created_at),
        },
        session: {
          session_id: Number(row.session_id),
          user_id: Number(row.user_id),
          created_at: String(row.session_created_at),
          expires_at: String(row.expires_at),
        },
      };
    },

    deleteSession(tokenHash: string) {
      deleteSessionStmt.run(tokenHash);
    },

    deleteExpiredSessions() {
      deleteExpiredSessionsStmt.run(new Date().toISOString());
    },

    seedDemoUsersIfEmpty() {
      const existingCount = this.countUsers();
      if (existingCount > 0) return;

      const demoPasswordHash1 = hashPasswordSync('Engineering#2026');
      const demoPasswordHash2 = hashPasswordSync('Engineering#2026');

      insertUserStmt.run('maya.lin', 'maya.lin@keystone.internal', demoPasswordHash1);
      insertUserStmt.run('david.okonkwo', 'david.okonkwo@keystone.internal', demoPasswordHash2);
    },

    close() {
      sqlite.close();
    },
  };
}
