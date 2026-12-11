export interface LoginInput {
  identifier: string;
  password: string;
}

export interface RegistrationInput {
  username: string;
  email: string;
  password: string;
  confirmPassword?: string;
}

export interface PasswordUpdateInput {
  currentPassword: string;
  newPassword: string;
  confirmNewPassword: string;
}

export interface ValidationResult<TField extends string> {
  valid: boolean;
  errors: Partial<Record<TField, string>>;
}

export interface PasswordStrength {
  score: 0 | 1 | 2 | 3 | 4;
  label: 'Too short' | 'Weak' | 'Fair' | 'Good' | 'Strong';
}

const USERNAME_PATTERN = /^[a-zA-Z0-9._-]+$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const MAX_USERNAME_LENGTH = 32;
export const MIN_USERNAME_LENGTH = 3;
export const MAX_EMAIL_LENGTH = 255;
export const MIN_PASSWORD_LENGTH = 8;
export const MAX_PASSWORD_LENGTH = 128;

export function normalizeIdentifier(value: string): string {
  return value.trim();
}

export function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

export function normalizeUsername(value: string): string {
  return value.trim();
}

export function validateLoginInput(
  input: LoginInput
): ValidationResult<'identifier' | 'password'> {
  const errors: Partial<Record<'identifier' | 'password', string>> = {};
  const identifier = typeof input.identifier === 'string' ? input.identifier.trim() : '';
  const password = typeof input.password === 'string' ? input.password : '';

  if (!identifier) {
    errors.identifier = 'Enter your username or email address.';
  } else if (identifier.length > MAX_EMAIL_LENGTH) {
    errors.identifier = `Username or email must be ${MAX_EMAIL_LENGTH} characters or fewer.`;
  }

  if (!password.trim()) {
    errors.password = 'Enter your password.';
  } else if (password.length > MAX_PASSWORD_LENGTH) {
    errors.password = `Password must be ${MAX_PASSWORD_LENGTH} characters or fewer.`;
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateRegistrationInput(
  input: RegistrationInput,
  options: { requireConfirm?: boolean } = {}
): ValidationResult<'username' | 'email' | 'password' | 'confirmPassword'> {
  const errors: Partial<
    Record<'username' | 'email' | 'password' | 'confirmPassword', string>
  > = {};

  const username = typeof input.username === 'string' ? input.username.trim() : '';
  const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : '';
  const password = typeof input.password === 'string' ? input.password : '';
  const confirmPassword =
    typeof input.confirmPassword === 'string' ? input.confirmPassword : '';

  if (!username) {
    errors.username = 'Username is required.';
  } else if (username.length < MIN_USERNAME_LENGTH) {
    errors.username = `Username must be at least ${MIN_USERNAME_LENGTH} characters.`;
  } else if (username.length > MAX_USERNAME_LENGTH) {
    errors.username = `Username must be ${MAX_USERNAME_LENGTH} characters or fewer.`;
  } else if (!USERNAME_PATTERN.test(username)) {
    errors.username = 'Use only letters, numbers, dots, underscores, or hyphens.';
  }

  if (!email) {
    errors.email = 'Email address is required.';
  } else if (email.length > MAX_EMAIL_LENGTH) {
    errors.email = `Email must be ${MAX_EMAIL_LENGTH} characters or fewer.`;
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = 'Enter a valid email address.';
  }

  if (!password.trim()) {
    errors.password = 'Password is required.';
  } else if (password.length < MIN_PASSWORD_LENGTH) {
    errors.password = `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
  } else if (password.length > MAX_PASSWORD_LENGTH) {
    errors.password = `Password must be ${MAX_PASSWORD_LENGTH} characters or fewer.`;
  }

  if (options.requireConfirm) {
    if (!confirmPassword.trim()) {
      errors.confirmPassword = 'Confirm your password.';
    } else if (password !== confirmPassword) {
      errors.confirmPassword = 'Passwords do not match.';
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validatePasswordUpdateInput(
  input: PasswordUpdateInput
): ValidationResult<'currentPassword' | 'newPassword' | 'confirmNewPassword'> {
  const errors: Partial<
    Record<'currentPassword' | 'newPassword' | 'confirmNewPassword', string>
  > = {};

  const currentPassword =
    typeof input.currentPassword === 'string' ? input.currentPassword : '';
  const newPassword = typeof input.newPassword === 'string' ? input.newPassword : '';
  const confirmNewPassword =
    typeof input.confirmNewPassword === 'string' ? input.confirmNewPassword : '';

  if (!currentPassword.trim()) {
    errors.currentPassword = 'Enter your current password.';
  }

  if (!newPassword.trim()) {
    errors.newPassword = 'Enter a new password.';
  } else if (newPassword.length < MIN_PASSWORD_LENGTH) {
    errors.newPassword = `New password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
  } else if (newPassword.length > MAX_PASSWORD_LENGTH) {
    errors.newPassword = `New password must be ${MAX_PASSWORD_LENGTH} characters or fewer.`;
  } else if (currentPassword && newPassword === currentPassword) {
    errors.newPassword = 'New password must be different from your current password.';
  }

  if (!confirmNewPassword.trim()) {
    errors.confirmNewPassword = 'Confirm your new password.';
  } else if (newPassword !== confirmNewPassword) {
    errors.confirmNewPassword = 'Passwords do not match.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function evaluatePasswordStrength(password: string): PasswordStrength {
  if (!password || password.length < MIN_PASSWORD_LENGTH) {
    return { score: 0, label: 'Too short' };
  }

  let points = 1;
  if (password.length >= 12) points += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) points += 1;
  if (/\d/.test(password) && /[^a-zA-Z0-9]/.test(password)) points += 1;

  if (points <= 1) return { score: 1, label: 'Weak' };
  if (points === 2) return { score: 2, label: 'Fair' };
  if (points === 3) return { score: 3, label: 'Good' };
  return { score: 4, label: 'Strong' };
}
