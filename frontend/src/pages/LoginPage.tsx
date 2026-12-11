import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AuthLayout } from '../components/layout/AuthLayout';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      navigate('/events', { replace: true });
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : 'Unable to sign in');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout
      eyebrow="Welcome back"
      title="Welcome back"
      description="Sign in to find your next live experience."
      footer={<>New here? <Link to="/register" className="font-semibold text-[#bd563b] underline decoration-[#bd563b]/30 underline-offset-4 hover:decoration-[#bd563b]">Create an account</Link></>}
    >
      <form onSubmit={(event) => void submit(event)} className="space-y-5">
        <label className="block text-sm font-semibold text-[#493f56]">
          Email
          <input
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="mt-2 w-full rounded-xl border border-[#ded8d0] bg-white px-4 py-3 text-[#292438] placeholder:text-[#aaa3ad] focus:border-[#c15a3e] focus:outline-none focus:ring-4 focus:ring-[#c15a3e]/10"
          />
        </label>
        <label className="block text-sm font-semibold text-[#493f56]">
          Password
          <input
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="mt-2 w-full rounded-xl border border-[#ded8d0] bg-white px-4 py-3 text-[#292438] placeholder:text-[#aaa3ad] focus:border-[#c15a3e] focus:outline-none focus:ring-4 focus:ring-[#c15a3e]/10"
          />
        </label>
        {error && <p role="alert" className="rounded-xl border border-[#f1c5ba] bg-[#fff2ee] px-4 py-3 text-sm text-[#a34331]">{error}</p>}
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-xl bg-[#d96a4a] px-4 py-3.5 font-semibold text-white shadow-[0_8px_18px_rgba(217,106,74,0.2)] transition-[background-color,box-shadow,transform] duration-150 ease-out hover:bg-[#c85a3c] hover:shadow-[0_10px_22px_rgba(217,106,74,0.26)] active:scale-[0.96] disabled:cursor-wait disabled:opacity-60"
        >
          {submitting ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </AuthLayout>
  );
}
