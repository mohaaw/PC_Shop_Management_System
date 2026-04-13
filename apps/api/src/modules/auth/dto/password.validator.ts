import {
  registerDecorator,
  ValidationOptions,
} from 'class-validator';

/**
 * Custom validator for password complexity requirements:
 * - Minimum 8 characters
 * - At least one uppercase letter
 * - At least one lowercase letter
 * - At least one number
 * - At least one special character
 */
export function IsStrongPassword(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'isStrongPassword',
      target: object.constructor,
      propertyName,
      options: {
        message:
          'Password must be at least 8 characters long and contain at least one uppercase letter, one lowercase letter, one number, and one special character',
        ...validationOptions,
      },
      validator: {
        validate(value: string): boolean {
          if (typeof value !== 'string') return false;
          if (value.length < 8) return false;
          if (!/[A-Z]/.test(value)) return false;
          if (!/[a-z]/.test(value)) return false;
          if (!/[0-9]/.test(value)) return false;
          if (!/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(value)) return false;
          return true;
        },
      },
    });
  };
}

/**
 * Returns a human-readable list of password requirements
 */
export function getPasswordRequirements(): string {
  return [
    'At least 8 characters long',
    'At least one uppercase letter (A-Z)',
    'At least one lowercase letter (a-z)',
    'At least one number (0-9)',
    'At least one special character (!@#$%^&* etc.)',
  ].join('. ');
}

/**
 * Validate password and return array of requirement violations
 * @param password - The password to validate
 * @returns Array of unmet requirements, empty if password is valid
 */
export function validatePasswordRequirements(password: string): string[] {
  const violations: string[] = [];

  if (password.length < 8) {
    violations.push('Password must be at least 8 characters long');
  }
  if (!/[A-Z]/.test(password)) {
    violations.push('Password must contain at least one uppercase letter (A-Z)');
  }
  if (!/[a-z]/.test(password)) {
    violations.push('Password must contain at least one lowercase letter (a-z)');
  }
  if (!/[0-9]/.test(password)) {
    violations.push('Password must contain at least one number (0-9)');
  }
  if (!/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password)) {
    violations.push('Password must contain at least one special character (!@#$%^&* etc.)');
  }

  return violations;
}
