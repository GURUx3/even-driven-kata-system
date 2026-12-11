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
      eyebrow="Come on in"
      title="Create your account"
      description="A few details, then you’re one step closer to your next great night out."
      footer={<>Already a member? <Link to="/login" className="font-semibold text-[#bd563b] underline decoration-[#bd563b]/30 underline-offset-4 hover:decoration-[#bd563b]">Sign in</Link></>}
    >
      <form onSubmit={(event) => void submit(event)} className="space-y-4">
        <label className="block text-sm font-semibold text-[#493f56]">
          Name
          <input
            type="text"
            autoComplete="name"
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
            className="mt-2 w-full rounded-xl border border-[#ded8d0] bg-white px-4 py-3 text-[#292438] focus:border-[#c15a3e] focus:outline-none focus:ring-4 focus:ring-[#c15a3e]/10"
          />
        </label>
        <label className="block text-sm font-semibold text-[#493f56]">
          Email
          <input
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="mt-2 w-full rounded-xl border border-[#ded8d0] bg-white px-4 py-3 text-[#292438] focus:border-[#c15a3e] focus:outline-none focus:ring-4 focus:ring-[#c15a3e]/10"
          />
        </label>
        <label className="block text-sm font-semibold text-[#493f56]">
          Password
          <input
            type="password"
            minLength={8}
            autoComplete="new-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="mt-2 w-full rounded-xl border border-[#ded8d0] bg-white px-4 py-3 text-[#292438] focus:border-[#c15a3e] focus:outline-none focus:ring-4 focus:ring-[#c15a3e]/10"
          />
        </label>
        {error && <p role="alert" className="rounded-xl border border-[#f1c5ba] bg-[#fff2ee] px-4 py-3 text-sm text-[#a34331]">{error}</p>}
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-xl bg-[#d96a4a] px-4 py-3.5 font-semibold text-white shadow-[0_8px_18px_rgba(217,106,74,0.2)] transition-[background-color,box-shadow,transform] duration-150 ease-out hover:bg-[#c85a3c] hover:shadow-[0_10px_22px_rgba(217,106,74,0.26)] active:scale-[0.96] disabled:cursor-wait disabled:opacity-60"
        >
          {submitting ? 'Creating account…' : 'Create account'}
        </button>
      </form>
    </AuthLayout>
  );
}
