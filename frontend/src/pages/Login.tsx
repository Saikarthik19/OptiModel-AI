import React, { useState, useContext, FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { useLanguage, LANGUAGES, LanguageCode } from '../context/LanguageContext';
import { BrandLogo } from '../components/BrandLogo';
import { Lock, Mail, Eye, EyeOff, ArrowRight, Sparkles, Globe } from 'lucide-react';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const auth = useContext(AuthContext)!;
  const { language, setLanguage, t } = useLanguage();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email || !password) {
      setError('Email and password are required');
      return;
    }
    setLoading(true);
    try {
      await auth.login(email, password);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Invalid credentials or login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoFill = () => {
    setEmail('demo@optimodel.ai');
    setPassword('Password123!');
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-[#f8fafc] text-zinc-900 px-4 font-sans relative overflow-hidden">
      {/* Subtle top-right language switcher */}
      <div className="absolute top-5 right-5 z-20 flex items-center gap-2 px-3 py-1.5 rounded-xl bg-zinc-50 border border-zinc-200">
        <Globe className="w-3.5 h-3.5 text-emerald-700" />
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value as LanguageCode)}
          className="bg-transparent text-xs text-zinc-800 focus:outline-none cursor-pointer"
        >
          {LANGUAGES.map((l) => (
            <option key={l.code} value={l.code} className="bg-zinc-50">
              {l.nativeLabel}
            </option>
          ))}
        </select>
      </div>

      <div className="w-full max-w-md bg-white border border-zinc-200 rounded-2xl p-8 shadow-sm relative z-10">
        {/* Brand */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="mb-4">
            <BrandLogo size="lg" showText={false} />
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-zinc-900">{t('auth.signInTitle')}</h2>
          <p className="text-xs text-zinc-600 mt-1">{t('auth.signInSubtitle')}</p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-rose-50 border border-rose-500/30 text-rose-700 rounded-xl text-xs text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1.5">{t('auth.email')}</label>
            <div className="flex items-center bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2.5 focus-within:border-emerald-500 transition">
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
            <label className="block text-xs font-semibold text-zinc-700 mb-1.5">{t('auth.password')}</label>
            <div className="flex items-center bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2.5 focus-within:border-emerald-500 transition">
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

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 py-3 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow-sm transition flex items-center justify-center gap-2"
          >
            <span>{loading ? 'Authenticating...' : t('auth.signIn')}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Demo Fast Fill Button */}
        <div className="mt-5 pt-5 border-t border-zinc-200 text-center">
          <button
            type="button"
            onClick={handleDemoFill}
            className="w-full py-2 bg-zinc-50 hover:bg-zinc-100 border border-zinc-300 text-emerald-700 rounded-xl text-xs font-semibold transition flex items-center justify-center gap-2"
          >
            <Sparkles className="w-3.5 h-3.5 text-emerald-700" />
            <span>Fill Demo Credentials (demo@optimodel.ai)</span>
          </button>
        </div>

        <p className="mt-6 text-center text-xs text-zinc-600">
          {t('auth.noAccount')}{' '}
          <Link to="/register" className="text-emerald-700 hover:text-emerald-700 font-semibold">
            {t('auth.createAccount')}
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;