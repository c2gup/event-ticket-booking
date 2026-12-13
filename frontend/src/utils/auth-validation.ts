const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface LoginFormValues {
  email: string;
  password: string;
}

export interface RegisterFormValues {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export type LoginField = keyof LoginFormValues;
export type RegisterField = keyof RegisterFormValues;

export const validateLoginField = (
  field: LoginField,
  values: LoginFormValues
): string | undefined => {
  if (field === 'email') {
    const trimmed = values.email.trim();
    if (!trimmed) {
      return 'Email address is required.';
    }
    if (!EMAIL_REGEX.test(trimmed)) {
      return 'Enter a valid email address (for example, name@example.com).';
    }
    return undefined;
  }

  if (!values.password) {
    return 'Password is required.';
  }

  return undefined;
};

export const validateLoginForm = (
  values: LoginFormValues
): Partial<Record<LoginField, string>> => {
  const errors: Partial<Record<LoginField, string>> = {};
  const emailError = validateLoginField('email', values);
  const passwordError = validateLoginField('password', values);

  if (emailError) errors.email = emailError;
  if (passwordError) errors.password = passwordError;

  return errors;
};

export const validateRegisterField = (
  field: RegisterField,
  values: RegisterFormValues
): string | undefined => {
  switch (field) {
    case 'name': {
      if (!values.name.trim()) {
        return 'Full name is required.';
      }
      return undefined;
    }
    case 'email': {
      const trimmed = values.email.trim();
      if (!trimmed) {
        return 'Email address is required.';
      }
      if (!EMAIL_REGEX.test(trimmed)) {
        return 'Enter a valid email address (for example, name@example.com).';
      }
      return undefined;
    }
    case 'password': {
      if (!values.password) {
        return 'Password is required.';
      }
      if (values.password.length < 6) {
        return 'Password must be at least 6 characters.';
      }
      return undefined;
    }
    case 'confirmPassword': {
      if (!values.confirmPassword) {
        return 'Please confirm your password.';
      }
      if (values.confirmPassword !== values.password) {
        return 'Passwords do not match.';
      }
      return undefined;
    }
  }
};

export const validateRegisterForm = (
  values: RegisterFormValues
): Partial<Record<RegisterField, string>> => {
  const errors: Partial<Record<RegisterField, string>> = {};
  const fields: RegisterField[] = [
    'name',
    'email',
    'password',
    'confirmPassword',
  ];

  for (const field of fields) {
    const err = validateRegisterField(field, values);
    if (err) {
      errors[field] = err;
    }
  }

  return errors;
};
