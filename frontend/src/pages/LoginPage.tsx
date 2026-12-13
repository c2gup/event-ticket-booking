import { useRef, useState, type FormEvent } from 'react';
import { Loader2, Mail } from 'lucide-react';
import { Navigate, useNavigate } from 'react-router-dom';
import { loginUser, parseAuthApiError } from '../api/auth.api';
import { AuthCardLayout } from '../components/auth/AuthCardLayout';
import { FormAlert } from '../components/common/FormAlert';
import { FormField } from '../components/common/FormField';
import { PasswordField } from '../components/common/PasswordField';
import { useAuth } from '../hooks/useAuth';
import {
  validateLoginField,
  validateLoginForm,
  type LoginField,
  type LoginFormValues,
} from '../utils/auth-validation';

export function LoginPage() {
  const navigate = useNavigate();
  const { user, isAuthenticated, setAuthSession } = useAuth();

  const [values, setValues] = useState<LoginFormValues>({
    email: '',
    password: '',
  });
  const [rememberMe, setRememberMe] = useState(true);
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<LoginField, string>>
  >({});
  const [touched, setTouched] = useState<Partial<Record<LoginField, boolean>>>(
    {}
  );
  const [apiError, setApiError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const emailInputRef = useRef<HTMLInputElement>(null);
  const passwordInputRef = useRef<HTMLInputElement>(null);

  if (isAuthenticated && user) {
    return (
      <Navigate to={user.role === 'admin' ? '/admin' : '/'} replace />
    );
  }

  const handleFieldChange = (field: LoginField, nextValue: string) => {
    const nextValues = { ...values, [field]: nextValue };
    setValues(nextValues);
    setApiError(null);

    if (fieldErrors[field]) {
      const nextError = validateLoginField(field, nextValues);
      setFieldErrors((prev) => ({ ...prev, [field]: nextError }));
    }
  };

  const handleFieldBlur = (field: LoginField) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const error = validateLoginField(field, values);
    setFieldErrors((prev) => ({ ...prev, [field]: error }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    setApiError(null);
    setTouched({ email: true, password: true });

    const validationErrors = validateLoginForm(values);
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      if (validationErrors.email) {
        emailInputRef.current?.focus();
      } else if (validationErrors.password) {
        passwordInputRef.current?.focus();
      }
      return;
    }

    setIsSubmitting(true);
    try {
      const authData = await loginUser({
        email: values.email.trim(),
        password: values.password,
      });

      setAuthSession(authData, rememberMe);
      const targetRoute = authData.user.role === 'admin' ? '/admin' : '/';
      navigate(targetRoute, { replace: true });
    } catch (error) {
      const parsed = parseAuthApiError(error);
      if (Object.keys(parsed.fieldErrors).length > 0) {
        setFieldErrors((prev) => ({
          ...prev,
          email: parsed.fieldErrors.email ?? prev.email,
          password: parsed.fieldErrors.password ?? prev.password,
        }));
      }
      setApiError(parsed.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthCardLayout
      title="Welcome back"
      subtitle="Sign in to manage your tickets, check bookings, or host upcoming events."
      footerPrompt="New to Encore?"
      footerLinkText="Create an account"
      footerLinkTo="/register"
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {apiError && <FormAlert message={apiError} />}

        <FormField
          ref={emailInputRef}
          id="login-email"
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
          id="login-password"
          name="password"
          label="Password"
          placeholder="Enter your password"
          value={values.password}
          onChange={(e) => handleFieldChange('password', e.target.value)}
          onBlur={() => handleFieldBlur('password')}
          error={touched.password ? fieldErrors.password : undefined}
          autoComplete="current-password"
          enterKeyHint="done"
          disabled={isSubmitting}
          required
        />

        <label
          htmlFor="remember-me"
          className="inline-flex cursor-pointer items-center gap-2 text-xs text-light-on-surface-variant select-none"
        >
          <input
            id="remember-me"
            name="rememberMe"
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            disabled={isSubmitting}
            className="size-4 rounded-sm border-light-outline-variant accent-light-primary"
          />
          <span>Keep me signed in on this device</span>
        </label>

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-2 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-light-primary px-6 py-3 text-sm font-semibold text-light-on-primary transition-colors hover:bg-light-primary-container disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              <span>Signing in...</span>
            </>
          ) : (
            <span>Sign In</span>
          )}
        </button>
      </form>
    </AuthCardLayout>
  );
}
