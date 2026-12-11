export interface SlideStat {
  label: string;
  value: string;
  detail: string;
}

export interface SlideTable {
  headers: string[];
  rows: string[][];
}

export interface SlideFlowStep {
  step: string;
  title: string;
  detail: string;
}

export interface SlideCard {
  title: string;
  body: string;
}

export interface PresentationSlide {
  id: number;
  section: string;
  title: string;
  subtitle: string;
  layout: 'title' | 'bullets-cards' | 'flow' | 'table' | 'code-explain' | 'two-column';
  bullets?: string[];
  cards?: SlideCard[];
  stats?: SlideStat[];
  table?: SlideTable;
  flowSteps?: SlideFlowStep[];
  codeTitle?: string;
  codeSnippet?: string;
  leftColumn?: { heading: string; points: string[] };
  rightColumn?: { heading: string; points: string[] };
  presenterScript: string;
}

export const PRESENTATION_META = {
  title: 'SSIT Login Page',
  subtitle: 'Full-Stack User Authentication & Registration System',
  institution: 'Sri Siddhartha Institute of Technology',
  fileName: 'SSIT_Login_Page_Project_Explanation.pptx',
};

export const PRESENTATION_SLIDES: PresentationSlide[] = [
  {
    id: 1,
    section: 'Introduction',
    title: 'SSIT Login Page',
    subtitle: 'Full-Stack User Authentication & Registration System — Complete Project Walkthrough',
    layout: 'title',
    stats: [
      {
        label: 'Frontend Stack',
        value: 'React 19 + Vite',
        detail: 'Responsive TypeScript SPA styled with Tailwind CSS v4',
      },
      {
        label: 'Backend Layer',
        value: 'Node.js 22 + Express',
        detail: 'RESTful authentication API with bearer session control',
      },
      {
        label: 'Database Storage',
        value: 'Relational SQL',
        detail: 'Parameterized SQLite engine + SQL Server T-SQL schema',
      },
    ],
    presenterScript:
      'Welcome everyone. Today I will walk you through our full-stack project, the SSIT Login Page—a complete end-to-end user authentication and registration system designed for Sri Siddhartha Institute of Technology. Rather than just a static login screen, this prototype connects an interactive React frontend directly to a Node.js Express backend and a relational SQL database, handling account creation, credential verification, session security, and live account inspection.',
  },
  {
    id: 2,
    section: 'Problem & Objectives',
    title: 'Problem Statement & Engineering Goals',
    subtitle: 'Why internal institutional tools require reliable onboarding and identity verification',
    layout: 'bullets-cards',
    bullets: [
      'Organizations need a secure front door so only verified users can access internal engineering and campus tools.',
      'Credentials must be captured cleanly without blank or malformed submissions reaching the database.',
      'User records require relational integrity: unique primary keys, non-duplicate usernames and emails, and UTC creation timestamps.',
      'Passwords must never be stored in plaintext or leaked back to the browser.',
    ],
    cards: [
      {
        title: '1. Relational Table Design',
        body: 'Create a normalized users table with user_id (PK), username & email (UNIQUE, NOT NULL), hashed password (NOT NULL), and created_at.',
      },
      {
        title: '2. Clean Web Interface',
        body: 'Build responsive Login and Create Account forms with accessible labels, inline client validation, and clear error states.',
      },
      {
        title: '3. Backend Sign-Up & Login',
        body: 'Process form submissions in Express, execute parameterized INSERT and SELECT queries, and issue revokable sessions.',
      },
    ],
    presenterScript:
      'Let us start with the problem statement. To secure internal application access, our team needed an interactive interface connected directly to a relational database. We broke this objective into three pillars: designing a strict relational users table, crafting a clean responsive UI with client-side validation to prevent blank submissions, and building real backend logic that hashes passwords and runs parameterized SQL INSERT and SELECT statements.',
  },
  {
    id: 3,
    section: 'Architecture',
    title: 'End-to-End Three-Tier System Architecture',
    subtitle: 'How requests travel securely from browser UI to Express API and relational storage',
    layout: 'flow',
    flowSteps: [
      {
        step: 'Tier 1',
        title: 'React + Tailwind SPA',
        detail:
          'Renders split-screen Auth Portal and signed-in Workspace. Validates inputs before submission and holds the Bearer token in JS memory.',
      },
      {
        step: 'Tier 2',
        title: 'Express REST API (/api/*)',
        detail:
          'Enforces rate limiting, re-validates inputs using shared rules, hashes passwords with scrypt, and authenticates Bearer sessions.',
      },
      {
        step: 'Tier 3',
        title: 'Relational SQL Layer',
        detail:
          'Persists users and sessions via prepared SQL statements in SQLite (node:sqlite) with a ready-to-deploy SQL Server T-SQL schema.',
      },
    ],
    bullets: [
      'Single-server deployment: Express mounts Vite middleware in development and serves the compiled dist/ bundle in production on port 3000.',
      'Clean separation of concerns: shared validation lives in src/shared/, server security and DB logic in src/server/, and modular UI components in src/components/.',
      'Zero external browser storage for tokens: keeping sessions in React memory eliminates token theft via localStorage.',
    ],
    presenterScript:
      'Here is how the entire system fits together across three tiers. On the client, our React single-page application manages the Login, Sign-Up, and signed-in Workspace views. Every form submission travels over JSON to our Express backend under /api. The backend never trusts the client blindly—it re-validates inputs, applies per-IP rate limiting, runs cryptographic hashing, and communicates with our relational SQL database exclusively through prepared statements.',
  },
  {
    id: 4,
    section: 'Database Design',
    title: 'Relational Schema: users & sessions Tables',
    subtitle: 'Enforcing entity uniqueness, foreign-key integrity, and automatic UTC timestamps',
    layout: 'table',
    table: {
      headers: ['Table.Column', 'SQL Type', 'Constraints', 'Purpose'],
      rows: [
        ['users.user_id', 'INTEGER / INT', 'PRIMARY KEY, AUTO-INC', 'Unique numeric identity for each account'],
        ['users.username', 'TEXT / NVARCHAR(64)', 'NOT NULL, UNIQUE (NOCASE)', 'Case-insensitive unique login handle'],
        ['users.email', 'TEXT / NVARCHAR(255)', 'NOT NULL, UNIQUE (NOCASE)', 'Normalized lowercase work/student email'],
        ['users.password', 'TEXT / NVARCHAR(255)', 'NOT NULL', 'Salted scrypt hash (never plaintext)'],
        ['users.created_at', 'TEXT / DATETIME2(3)', 'NOT NULL, DEFAULT UTC', 'Immutable ISO-8601 registration timestamp'],
        ['sessions.session_id', 'INTEGER / INT', 'PRIMARY KEY, AUTO-INC', 'Tracks issued authentication sessions'],
        ['sessions.user_id', 'INTEGER / INT', 'FK -> users(user_id)', 'Cascades deletes if a user is removed'],
        ['sessions.token_hash', 'TEXT / CHAR(64)', 'NOT NULL, UNIQUE', 'SHA-256 digest of the Bearer session token'],
      ],
    },
    presenterScript:
      'Now let us look closely at our relational database design. We defined two linked tables in db/schema.sql along with an equivalent SQL Server T-SQL script in db/schema.sqlserver.sql. The users table satisfies every prompt constraint: user_id as auto-incrementing primary key, case-insensitive UNIQUE NOT NULL constraints on username and email, a NOT NULL password column storing only salted scrypt hashes, and an automatic UTC created_at timestamp. Our sessions table links via a foreign key to users with ON DELETE CASCADE so session tokens can be audited and revoked immediately on sign-out.',
  },
  {
    id: 5,
    section: 'Frontend Interface',
    title: 'Responsive UI & Component Modularity',
    subtitle: 'Institutional design language with clear visual hierarchy across desktop and mobile',
    layout: 'two-column',
    leftColumn: {
      heading: 'Unauthenticated Auth Portal',
      points: [
        'Balanced 12-column desktop split screen pairing an architectural visual panel with a single-elevation white form card.',
        'Branded with the Sri Siddhartha Institute of Technology crest logo and SSIT Login Page title across desktop and mobile.',
        'Accessible segmented mode switcher (Sign In / Create Account) with instant switching and zero page reloads.',
        'Password visibility toggles, live 4-stage strength meter, and an optional collapsible sample credentials drawer for fast testing.',
      ],
    },
    rightColumn: {
      heading: 'Authenticated Engineering Workspace',
      points: [
        'Clean three-zone top navigation bar: SSIT brand lockup, section tabs (Overview, Account Directory, Security), and Sign Out.',
        'Overview panel displays the user’s assigned user_id, total registered count, session expiration, and masked identity record.',
        'Account Directory queries live rows from the SQL users table with instant client-side search filtering and tabular numerals.',
        'Security Settings provides live password rotation (verifying the current password first) and one-click session revocation.',
      ],
    },
    presenterScript:
      'On the frontend, we focused on clarity, accessibility, and responsive engineering. Unauthenticated visitors land on a balanced desktop split-screen featuring the SSIT crest and a crisp Sign In / Create Account card that collapses cleanly for mobile screens. Once authenticated, users enter a structured three-tab workspace: Overview summarizes their assigned user_id and session details, Account Directory shows live rows queried from the relational users table without exposing passwords, and Security lets them rotate passwords or revoke their active session.',
  },
  {
    id: 6,
    section: 'Validation Layer',
    title: 'Shared Client & Server Validation Engine',
    subtitle: 'Guaranteeing zero blank submissions and consistent rules across both ends of the wire',
    layout: 'code-explain',
    codeTitle: 'src/shared/validation.ts — Unified Validation Rules',
    codeSnippet: `export function validateRegistrationInput(input, { requireConfirm }) {
  // 1. Trim whitespace to block blank or space-only inputs
  const username = input.username.trim();
  const email = input.email.trim().toLowerCase();

  // 2. Enforce structural constraints & max bounds
  if (!username) errors.username = 'Username is required.';
  else if (!/^[a-zA-Z0-9._-]+$/.test(username))
    errors.username = 'Use only letters, numbers, dots, underscores, or hyphens.';

  if (!email) errors.email = 'Email address is required.';
  else if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}$/.test(email))
    errors.email = 'Enter a valid email address.';

  if (!input.password.trim() || input.password.length < 8)
    errors.password = 'Password must be at least 8 characters.';
}`,
    bullets: [
      'Shared TypeScript module imported by both React forms and Express routes so rules never drift apart.',
      'Blocks empty strings and whitespace-only submissions immediately on the client with inline field errors and aria-invalid attributes.',
      'Server re-runs the exact same checks and returns structured HTTP 400 fieldErrors if someone bypasses the browser UI.',
    ],
    presenterScript:
      'A common bug in web apps is duplicating validation logic between the frontend and backend until they fall out of sync. We solved this by creating src/shared/validation.ts. When a user submits a blank Login or Sign-Up form, the browser catches it immediately, highlights each invalid input with accessible aria-describedby error text, and prevents wasted network calls. Then, when valid inputs reach Express, the server runs the exact same validator to defend against direct API tampering.',
  },
  {
    id: 7,
    section: 'Registration Flow',
    title: 'User Registration (Sign-Up Flow) Walkthrough',
    subtitle: 'From form capture to scrypt hashing and parameterized SQL INSERT execution',
    layout: 'flow',
    flowSteps: [
      {
        step: 'Step 1',
        title: 'Capture & Validate',
        detail: 'RegisterForm validates username, email, password, and confirmPassword, then POSTs JSON to /api/auth/register.',
      },
      {
        step: 'Step 2',
        title: 'Normalize & Hash',
        detail: 'Backend trims username, lowercases email, generates a 16-byte random salt, and derives a 64-byte scrypt key.',
      },
      {
        step: 'Step 3',
        title: 'SQL INSERT',
        detail: 'Prepared statement runs INSERT INTO users (username, email, password) VALUES (?, ?, ?). Duplicates return HTTP 409.',
      },
      {
        step: 'Step 4',
        title: 'Session & Redirect',
        detail: 'Server inserts a hashed session token into sessions, returns HTTP 201, and displays a confirmation banner with the new user_id.',
      },
    ],
    bullets: [
      'SQLite UNIQUE constraint errors on username or email are caught and translated into friendly field-specific HTTP 409 Conflict responses.',
      'The newly assigned auto-increment user_id and UTC created_at timestamp are immediately visible in the Overview and Account Directory.',
    ],
    presenterScript:
      'Let us trace what happens when a new user registers. First, RegisterForm captures the inputs and validates that no field is blank and that both passwords match. Next, Express normalizes the email to lowercase and runs Node crypto.scrypt with a unique random salt. Then our database layer executes a parameterized INSERT statement into the users table. If the username or email already exists, the database UNIQUE constraint fires and our API cleanly returns a 409 Conflict highlighting the duplicate field. On success, a session is created and the user lands directly in their workspace with their new user_id confirmed.',
  },
  {
    id: 8,
    section: 'Authentication Flow',
    title: 'Login Verification & Session Management',
    subtitle: 'Constant-time credential verification and revokable Bearer token sessions',
    layout: 'code-explain',
    codeTitle: 'src/server/password.ts & db.ts — Verification & Sessions',
    codeSnippet: `// 1. Parameterized lookup supporting username OR email
SELECT user_id, username, email, password, created_at
FROM users
WHERE lower(username) = lower(?) OR lower(email) = lower(?)
LIMIT 1;

// 2. Constant-time scrypt password comparison
const derivedKey = await scryptAsync(plainPassword, salt, 64);
const isMatch = crypto.timingSafeEqual(derivedKey, storedBuffer);

// 3. Store only SHA-256 hash of opaque 256-bit Bearer token
const token = crypto.randomBytes(32).toString('hex');
INSERT INTO sessions (user_id, token_hash, expires_at) VALUES (?, ?, ?);`,
    bullets: [
      'Users can sign in seamlessly with either their username or email address.',
      'crypto.timingSafeEqual prevents timing side-channel leaks during hash comparison.',
      'Login failures always return a uniform message ("Invalid username/email or password.") to prevent account enumeration.',
      'Clicking Sign Out executes DELETE FROM sessions WHERE token_hash = ? so the revoked token can never be reused.',
    ],
    presenterScript:
      'During Login, the backend accepts either a username or an email in one clean query using parameterized placeholders. If an account is found, we extract the stored salt, recompute the scrypt hash, and compare buffers using crypto.timingSafeEqual so attackers cannot infer match progress via response timing. If verification fails—whether the account does not exist or the password is wrong—we return the exact same 401 message to avoid leaking valid usernames. Once verified, we issue a random 32-byte token, store only its SHA-256 digest in the sessions table, and delete that row on sign-out.',
  },
  {
    id: 9,
    section: 'Backend API',
    title: 'Express REST API & Middleware Surface',
    subtitle: 'Every route, protection level, and response contract exposed by the backend',
    layout: 'table',
    table: {
      headers: ['Method & Path', 'Auth Gate', 'Database Operation', 'Response'],
      rows: [
        ['POST /api/auth/register', 'Public + Rate Limit', 'INSERT INTO users + sessions', '201 Created { token, user, session }'],
        ['POST /api/auth/login', 'Public + Rate Limit', 'SELECT users + INSERT sessions', '200 OK { token, user, session }'],
        ['GET /api/auth/me', 'Bearer requireAuth', 'JOIN sessions & users (unexpired)', '200 OK { user, session }'],
        ['POST /api/auth/logout', 'Bearer requireAuth', 'DELETE FROM sessions', '200 OK { signedOut: true }'],
        ['PATCH /api/auth/password', 'Bearer requireAuth', 'Verify current + UPDATE users', '200 OK { updated: true }'],
        ['GET /api/users', 'Bearer requireAuth', 'SELECT safe columns FROM users', '200 OK { total, users[] }'],
      ],
    },
    presenterScript:
      'This table summarizes our entire REST API surface in src/server/authRoutes.ts. Public authentication endpoints—register and login—are protected by an in-memory per-IP rate limiter allowing 60 attempts per 15-minute window. All four authenticated endpoints pass through our requireAuth middleware, which validates the Authorization Bearer token against unexpired rows in the sessions table. Notice that GET /api/users explicitly selects only user_id, username, email, and created_at, guaranteeing password hashes can never leak out of the server.',
  },
  {
    id: 10,
    section: 'Security Engineering',
    title: 'Defense-in-Depth Security Safeguards',
    subtitle: 'How the prototype neutralizes the most common web authentication vulnerabilities',
    layout: 'bullets-cards',
    bullets: [
      'Security is engineered at every boundary—input validation, cryptographic storage, query construction, HTTP headers, and client token handling.',
      'Server responses sanitize internal SQL exceptions so raw schema or driver internals are never exposed to clients.',
    ],
    cards: [
      {
        title: 'SQL Injection Prevention',
        body: '100% prepared statements with ? parameter binding via node:sqlite. Zero string concatenation with user input.',
      },
      {
        title: 'Credential Protection',
        body: 'Per-user random 16-byte salts + 64-byte scrypt hashing. Password hashes are excluded from all API projections.',
      },
      {
        title: 'XSS & Token Isolation',
        body: 'Safe React JSX rendering with zero raw HTML injection; Bearer tokens stay in memory rather than localStorage.',
      },
      {
        title: 'Brute-Force & Enumeration',
        body: 'Per-IP rate limiting on login/register, timingSafeEqual comparison, and uniform 401 authentication errors.',
      },
    ],
    presenterScript:
      'Because this is an authentication system, security cannot be an afterthought. We addressed four major threat classes directly in code. First, prepared SQL statements eliminate SQL injection. Second, per-user salted scrypt hashing ensures even identical passwords produce completely different database hashes. Third, keeping Bearer tokens strictly in React memory prevents malicious scripts from harvesting sessions out of localStorage. Finally, rate limiting and uniform error messages protect against brute-force and username enumeration attacks.',
  },
  {
    id: 11,
    section: 'Quality & Deployment',
    title: 'Automated Testing & Production Readiness',
    subtitle: 'Verified with deterministic unit tests, live browser checks, and Node.js 22 execution',
    layout: 'two-column',
    leftColumn: {
      heading: 'Automated Verification Suite',
      points: [
        '12 deterministic node:test unit tests covering validation rules, password strength, scrypt hashing, and SQLite CRUD/UNIQUE constraints.',
        'End-to-end headless Chromium browser tests validating blank submission blocking, real Sign-Up INSERT, persistence across server restarts, wrong-password rejection, and Sign-In.',
        'Responsive visual verification at desktop (1440×900) and mobile (390×844) with zero console errors or horizontal overflow.',
      ],
    },
    rightColumn: {
      heading: 'Production Deployment Engineering',
      points: [
        'Strict TypeScript type-checking (tsc --noEmit) and Vite production bundling (vite build) run cleanly with zero errors.',
        'Node.js 22 native TypeScript execution (npm start -> node server.ts) supported via explicit type-only imports.',
        'Dynamic Vite import ensures development tooling is never loaded in production, keeping Cloud Run cold starts fast and lean.',
      ],
    },
    presenterScript:
      'To prove the system works reliably beyond happy-path manual clicks, we built three layers of verification. Our 12 automated node:test unit tests check every validation rule, cryptographic hash edge case, and database UNIQUE constraint against an in-memory SQLite instance. We then ran live Chromium tests across desktop and mobile viewports to confirm real database writes persist across server restarts. Finally, we verified production startup under Node.js 22 directly so the app deploys cleanly to Cloud Run.',
  },
  {
    id: 12,
    section: 'Conclusion',
    title: 'Summary & Next-Step Roadmap',
    subtitle: 'A complete, extensible foundation for institutional identity management',
    layout: 'bullets-cards',
    bullets: [
      'Delivered an end-to-end authentication prototype fulfilling all relational database, responsive UI, validation, and backend INSERT/SELECT objectives.',
      'Includes ready-to-run SQLite persistence plus a drop-in SQL Server T-SQL schema script for enterprise migration.',
    ],
    cards: [
      {
        title: 'Multi-Factor Auth (MFA)',
        body: 'Extend the login flow with TOTP authenticator codes or institutional email OTP verification.',
      },
      {
        title: 'Role-Based Access (RBAC)',
        body: 'Add a roles table and permission middleware to separate Student, Faculty, and Admin capabilities.',
      },
      {
        title: 'Audit Logging & SSO',
        body: 'Record login IP/timestamps in an auth_audit_log table and integrate OAuth/SAML campus single sign-on.',
      },
    ],
    presenterScript:
      'In summary, the SSIT Login Page delivers a complete, production-structured user authentication and registration system—combining relational SQL integrity, strong password cryptography, accessible UI design, and verified deployment readiness. Looking ahead, this modular architecture makes it straightforward to layer on multi-factor authentication, role-based access control for students and faculty, audit logging, or migration to a hosted SQL Server instance. Thank you, and I am happy to walk through a live demo or answer any questions.',
  },
];
