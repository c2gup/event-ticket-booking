import { useRef, useState, type FormEvent } from 'react';
import { Loader2, Mail, User } from 'lucide-react';
import { Navigate, useNavigate } from 'react-router-dom';
import { parseAuthApiError, registerUser } from '../api/auth.api';
import { AuthCardLayout } from '../components/auth/AuthCardLayout';
import { FormAlert } from '../components/common/FormAlert';
import { FormField } from '../components/common/FormField';
import { PasswordField } from '../components/common/PasswordField';
import { useAuth } from '../hooks/useAuth';
import {
  validateRegisterField,
  validateRegisterForm,
  type RegisterField,
  type RegisterFormValues,
} from '../utils/auth-validation';

export function RegisterPage() {
  const navigate = useNavigate();
  const { user, isAuthenticated, setAuthSession } = useAuth();

  const [values, setValues] = useState<RegisterFormValues>({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<RegisterField, string>>
  >({});
  const [touched, setTouched] = useState<
    Partial<Record<RegisterField, boolean>>
  >({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const nameInputRef = useRef<HTMLInputElement>(null);
  const emailInputRef = useRef<HTMLInputElement>(null);
  const passwordInputRef = useRef<HTMLInputElement>(null);
  const confirmPasswordInputRef = useRef<HTMLInputElement>(null);

  if (isAuthenticated && user) {
    return (
      <Navigate to={user.role === 'admin' ? '/admin' : '/'} replace />
    );
  }

  const handleFieldChange = (field: RegisterField, nextValue: string) => {
    const nextValues = { ...values, [field]: nextValue };
    setValues(nextValues);
    setApiError(null);

    if (fieldErrors[field]) {
      const nextError = validateRegisterField(field, nextValues);
      setFieldErrors((prev) => ({ ...prev, [field]: nextError }));
    }

    if (
      field === 'password' &&
      touched.confirmPassword &&
      nextValues.confirmPassword
    ) {
      const confirmError = validateRegisterField('confirmPassword', nextValues);
      setFieldErrors((prev) => ({ ...prev, confirmPassword: confirmError }));
    }
  };

  const handleFieldBlur = (field: RegisterField) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const error = validateRegisterField(field, values);
    setFieldErrors((prev) => ({ ...prev, [field]: error }));
  };

  const focusFirstInvalidField = (
    errors: Partial<Record<RegisterField, string>>
  ) => {
    if (errors.name) {
      nameInputRef.current?.focus();
    } else if (errors.email) {
      emailInputRef.current?.focus();
    } else if (errors.password) {
      passwordInputRef.current?.focus();
    } else if (errors.confirmPassword) {
      confirmPasswordInputRef.current?.focus();
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    setApiError(null);
    setTouched({
      name: true,
      email: true,
      password: true,
      confirmPassword: true,
    });

    const validationErrors = validateRegisterForm(values);
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      focusFirstInvalidField(validationErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      const authData = await registerUser({
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
      });

      setAuthSession(authData, true);
      const targetRoute = authData.user.role === 'admin' ? '/admin' : '/';
      navigate(targetRoute, { replace: true });
    } catch (error) {
      const parsed = parseAuthApiError(error);
      if (Object.keys(parsed.fieldErrors).length > 0) {
        setFieldErrors((prev) => ({
          ...prev,
          name: parsed.fieldErrors.name ?? prev.name,
          email: parsed.fieldErrors.email ?? prev.email,
          password: parsed.fieldErrors.password ?? prev.password,
        }));
      } else if (parsed.statusCode === 409) {
        setFieldErrors((prev) => ({
          ...prev,
          email: parsed.message,
        }));
        emailInputRef.current?.focus();
      }
      setApiError(parsed.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthCardLayout
      title="Create an account"
      subtitle="Join Encore to reserve seats and manage your upcoming event bookings."
      footerPrompt="Already have an account?"
      footerLinkText="Sign in"
      footerLinkTo="/login"
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {apiError && <FormAlert message={apiError} />}

        <FormField
          ref={nameInputRef}
          id="register-name"
          name="name"
          type="text"
          label="Full name"
          icon={User}
          placeholder="Alex Morgan"
          value={values.name}
          onChange={(e) => handleFieldChange('name', e.target.value)}
          onBlur={() => handleFieldBlur('name')}
          error={touched.name ? fieldErrors.name : undefined}
          autoComplete="name"
          enterKeyHint="next"
          disabled={isSubmitting}
          required
        />

        <FormField
          ref={emailInputRef}
          id="register-email"
          name="email"
          type="email"
          label="Email address"
          icon={Mail}
          placeholder="you@example.com"
          value={values.email}
          onChange={(e) => handleFieldChange('email', e.target.value)}
          onBlur={() => handleFieldBlur('email')}
          error={touched.email ? fieldErrors.email : undefined}
          autoComplete="username"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="next"
          disabled={isSubmitting}
          required
        />

        <PasswordField
          ref={passwordInputRef}
          id="register-password"
          name="password"
          label="Password"
          hint="Minimum 6 characters"
          placeholder="Create a password"
          value={values.password}
          onChange={(e) => handleFieldChange('password', e.target.value)}
          onBlur={() => handleFieldBlur('password')}
          error={touched.password ? fieldErrors.password : undefined}
          autoComplete="new-password"
          minLength={6}
          enterKeyHint="next"
          disabled={isSubmitting}
          required
        />

        <PasswordField
          ref={confirmPasswordInputRef}
          id="register-confirm-password"
          name="confirmPassword"
          label="Confirm password"
          placeholder="Re-enter your password"
          value={values.confirmPassword}
          onChange={(e) => handleFieldChange('confirmPassword', e.target.value)}
          onBlur={() => handleFieldBlur('confirmPassword')}
          error={
            touched.confirmPassword ? fieldErrors.confirmPassword : undefined
          }
          autoComplete="new-password"
          minLength={6}
          enterKeyHint="done"
          disabled={isSubmitting}
          required
        />

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-2 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-light-primary px-6 py-3 text-sm font-semibold text-light-on-primary transition-colors hover:bg-light-primary-container disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              <span>Creating account...</span>
            </>
          ) : (
            <span>Create account</span>
          )}
        </button>
      </form>
    </AuthCardLayout>
  );
}
