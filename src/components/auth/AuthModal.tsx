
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
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage('');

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
          aria-label="Close login"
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

        <h2>Welcome back.</h2>
        <p>Sign in to your UniCraft account.</p>

        <form className="checkout-form" onSubmit={handleLogin}>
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
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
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
            {loading ? 'Signing in...' : 'Sign in'}
            {!loading && <ArrowRight size={16} />}
          </button>
        </form>

        <small className="auth-legal">
          Your account permissions are determined by UniCraft, not by a
          role you select.
        </small>
      </div>
    </div>
  );
}
