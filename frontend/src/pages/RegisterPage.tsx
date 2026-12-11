import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AuthLayout } from '../components/layout/AuthLayout';

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await register(name, email, password);
      navigate('/events', { replace: true });
    } catch (registrationError) {
      setError(
        registrationError instanceof Error ? registrationError.message : 'Unable to create account',
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout
      title="Create your account"
      description="A few details, then you’re one step closer to your next great night out."
      footer={<>Already a member? <Link to="/login" className="text-link">Sign in</Link></>}
    >
      <form onSubmit={(event) => void submit(event)} className="form-stack">
        <label className="field">
          Name
          <input
            type="text"
            name="name"
            autoComplete="name"
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
            className="field__control"
          />
        </label>
        <label className="field">
          Email
          <input
            type="email"
            name="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="field__control"
          />
        </label>
        <label className="field">
          Password
          <input
            type="password"
            name="password"
            minLength={8}
            autoComplete="new-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="field__control"
          />
        </label>
        {error && <p role="alert" className="notice notice--error">{error}</p>}
        <button
          type="submit"
          disabled={submitting}
          aria-busy={submitting}
          className="button button--primary form-submit"
        >
          {submitting ? 'Creating account…' : 'Create account'}
        </button>
      </form>
    </AuthLayout>
  );
}
