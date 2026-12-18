
import { useState, type FormEvent } from 'react';
import { supabase } from '../../lib/supabase';
import { ArrowRight, Flower2, X } from 'lucide-react';

type AuthModalProps = {
  onClose: () => void;
  onAuthenticated: (userId: string) => Promise<void>;
};

export default function AuthModal({
  onClose,
  onAuthenticated,
}: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'signup'>('login');

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [district, setDistrict] = useState('');
  const [city, setCity] = useState('');
  const [area, setArea] = useState('');
  const [fullAddress, setFullAddress] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const [forgotPassword, setForgotPassword] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) throw error;

      if (!data.user) {
        throw new Error('User account could not be verified.');
      }

      await onAuthenticated(data.user.id);
    } catch (error) {
      console.error('Login failed:', error);

      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Unable to sign in. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage('');
    setSuccessMessage('');

    if (password.length < 6) {
      setErrorMessage('Password must contain at least 6 characters.');
      setLoading(false);
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match.');
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: fullName.trim(),
            phone: phone.trim(),
            district: district.trim(),
            city: city.trim(),
            area: area.trim(),
            full_address: fullAddress.trim(),
            postal_code: postalCode.trim(),
          },
          emailRedirectTo: window.location.origin,
        },
      });

      if (error) throw error;

      if (!data.user) {
        throw new Error('Unable to create your account.');
      }

      if (data.session) {
        await onAuthenticated(data.user.id);
      } else {
        setSuccessMessage(
          'Your account has been created! Please check your email and verify your email address before signing in.'
        );
      }
    } catch (error) {
      console.error('Registration failed:', error);

      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Unable to create your account. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordRecovery = async (
    e: FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage('');

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(
        email.trim(),
        {
          redirectTo: window.location.origin,
        }
      );

      if (error) throw error;

      setResetSent(true);
    } catch (error) {
      console.error('Password recovery request failed:', error);

      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Unable to send the recovery email. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !loading) onClose();
      }}
    >
      <div className="auth-modal modal-card">
        <button
          className="modal-close"
          onClick={onClose}
          disabled={loading}
          aria-label="Close authentication"
        >
          <X size={19} />
        </button>

        <div className="brand auth-brand">
          <span className="brand-mark">
            <Flower2 size={23} />
          </span>
          <span className="brand-name">
            uni<span>craft</span>
            <small>HANDMADE MARKETPLACE</small>
          </span>
        </div>

        {forgotPassword ? (
          resetSent ? (
            <>
              <h2>Check your email.</h2>
              <p>
                If an account exists for {email.trim()}, a password
                recovery link has been sent. Check your inbox and spam
                folder.
              </p>

              <button
                className="button button-dark auth-continue"
                onClick={() => {
                  setForgotPassword(false);
                  setResetSent(false);
                  setErrorMessage('');
                }}
              >
                Back to sign in <ArrowRight size={16} />
              </button>
            </>
          ) : (
            <>
              <h2>Reset your password.</h2>
              <p>
                Enter your account email address and we'll send you
                a password recovery link.
              </p>

              <form
                className="checkout-form"
                onSubmit={handlePasswordRecovery}
              >
                <label>
                  Email address
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                  />
                </label>

                {errorMessage && (
                  <p role="alert" style={{ color: '#b54747' }}>
                    {errorMessage}
                  </p>
                )}

                <button
                  type="submit"
                  className="button button-dark auth-continue"
                  disabled={loading}
                >
                  {loading ? 'Sending email...' : 'Send recovery link'}
                  {!loading && <ArrowRight size={16} />}
                </button>
              </form>

              <button
                type="button"
                className="button button-plain"
                style={{ marginTop: 12 }}
                onClick={() => {
                  setForgotPassword(false);
                  setErrorMessage('');
                }}
                disabled={loading}
              >
                Back to sign in
              </button>
            </>
          )
        ) : (
          <>
            <h2>
              {mode === 'login' ? 'Welcome back.' : 'Join UniCraft.'}
            </h2>

            <p>
              {mode === 'login'
                ? 'Sign in to your UniCraft account.'
                : 'Create an account and discover handmade treasures.'}
            </p>

            <form
              className="checkout-form"
              onSubmit={mode === 'login' ? handleLogin : handleSignup}
            >
              {mode === 'signup' && (
                <>
                  <label>
                    Full name
                    <input
                      type="text"
                      required
                      autoComplete="name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Your full name"
                    />
                  </label>

                  <label>
                    Phone number
                    <input
                      type="tel"
                      required
                      autoComplete="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="01XXXXXXXXX"
                    />
                  </label>

                  <label>
                    District
                    <input
                      type="text"
                      required
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      placeholder="Your district"
                    />
                  </label>

                  <label>
                    City
                    <input
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Your city"
                    />
                  </label>

                  <label>
                    Area
                    <input
                      type="text"
                      required
                      value={area}
                      onChange={(e) => setArea(e.target.value)}
                      placeholder="Your area or locality"
                    />
                  </label>

                  <label>
                    Full delivery address
                    <textarea
                      required
                      value={fullAddress}
                      onChange={(e) => setFullAddress(e.target.value)}
                      placeholder="House, road, building, apartment, etc."
                      rows={3}
                    />
                  </label>

                  <label>
                    Postal code (optional)
                    <input
                      type="text"
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      placeholder="Postal code"
                    />
                  </label>
                </>
              )}

              <label>
                Email address
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                />
              </label>

              <label>
                Password
                <input
                  type="password"
                  required
                  minLength={6}
                  autoComplete={
                    mode === 'login' ? 'current-password' : 'new-password'
                  }
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                />
              </label>

              {mode === 'signup' ? (
                <label>
                  Confirm password
                  <input
                    type="password"
                    required
                    minLength={6}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your password"
                  />
                </label>
              ) : (
                <button
                  type="button"
                  className="button button-plain"
                  style={{ alignSelf: 'flex-end', padding: 0 }}
                  onClick={() => {
                    setForgotPassword(true);
                    setErrorMessage('');
                  }}
                >
                  Forgot password?
                </button>
              )}

              {errorMessage && (
                <p role="alert" style={{ color: '#b54747' }}>
                  {errorMessage}
                </p>
              )}

              {successMessage && (
                <p role="status" style={{ color: '#39734b' }}>
                  {successMessage}
                </p>
              )}

              <button
                type="submit"
                className="button button-dark auth-continue"
                disabled={loading}
              >
                {loading
                  ? mode === 'login'
                    ? 'Signing in...'
                    : 'Creating account...'
                  : mode === 'login'
                    ? 'Sign in'
                    : 'Create account'}
                {!loading && <ArrowRight size={16} />}
              </button>
            </form>

            <small className="auth-legal">
              Your account permissions are determined by UniCraft,
              not by a role you select.
            </small>

            <div style={{ textAlign: 'center', marginTop: 18 }}>
              <small>
                {mode === 'login'
                  ? "Don't have an account? "
                  : 'Already have an account? '}
              </small>

              <button
                type="button"
                className="button button-plain"
                style={{ padding: 0, display: 'inline' }}
                disabled={loading}
                onClick={() => {
                  setMode(mode === 'login' ? 'signup' : 'login');
                  setPassword('');
                  setConfirmPassword('');
                  setErrorMessage('');
                  setSuccessMessage('');
                }}
              >
                {mode === 'login' ? 'Create account' : 'Sign in'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
