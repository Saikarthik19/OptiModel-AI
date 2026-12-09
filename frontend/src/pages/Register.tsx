import React, { useState, useContext, FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { BrandLogo } from '../components/BrandLogo';
import { Lock, Mail, User, ArrowRight, Eye, EyeOff } from 'lucide-react';

const Register: React.FC = () => {
  const navigate = useNavigate();
  const auth = useContext(AuthContext)!;
  const { t } = useLanguage();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name || !email || !password || !confirmPassword) {
      setError('All fields are required');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    setLoading(true);
    try {
      await auth.register(name, email, password);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-[#f8fafc] text-zinc-900 px-4 font-sans relative overflow-hidden">
      <div className="w-full max-w-md bg-white border border-zinc-200 rounded-2xl p-8 shadow-sm relative z-10">
        <div className="flex flex-col items-center text-center mb-8">
          <div className="mb-4">
            <BrandLogo size="lg" showText={false} />
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-zinc-900">{t('auth.registerTitle')}</h2>
          <p className="text-xs text-zinc-600 mt-1">{t('auth.signInSubtitle')}</p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-rose-50 border border-rose-500/30 text-rose-700 rounded-xl text-xs text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1.5">Full Name</label>
            <div className="flex items-center bg-zinc-50 border border-zinc-300 rounded-xl px-3 py-2.5 focus-within:border-emerald-500 transition">
              <User className="w-4 h-4 text-zinc-500 mr-2 shrink-0" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="John Doe"
                className="w-full bg-transparent text-xs text-zinc-900 placeholder-zinc-400 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1.5">Email Address</label>
            <div className="flex items-center bg-zinc-50 border border-zinc-300 rounded-xl px-3 py-2.5 focus-within:border-emerald-500 transition">
              <Mail className="w-4 h-4 text-zinc-500 mr-2 shrink-0" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@enterprise.com"
                className="w-full bg-transparent text-xs text-zinc-900 placeholder-zinc-400 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1.5">Password</label>
            <div className="flex items-center bg-zinc-50 border border-zinc-300 rounded-xl px-3 py-2.5 focus-within:border-emerald-500 transition">
              <Lock className="w-4 h-4 text-zinc-500 mr-2 shrink-0" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full bg-transparent text-xs text-zinc-900 placeholder-zinc-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-zinc-500 hover:text-zinc-700 text-xs ml-1"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1.5">Confirm Password</label>
            <div className="flex items-center bg-zinc-50 border border-zinc-300 rounded-xl px-3 py-2.5 focus-within:border-emerald-500 transition">
              <Lock className="w-4 h-4 text-zinc-500 mr-2 shrink-0" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full bg-transparent text-xs text-zinc-900 placeholder-zinc-400 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 py-3 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow-sm transition flex items-center justify-center gap-2"
          >
            <span>{loading ? 'Creating Account...' : t('auth.createAccount')}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-zinc-600">
          {t('auth.haveAccount')}{' '}
          <Link to="/login" className="text-emerald-700 hover:text-emerald-700 font-semibold">
            {t('auth.signIn')}
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;