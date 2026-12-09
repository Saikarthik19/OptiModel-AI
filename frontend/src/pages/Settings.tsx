import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useLanguage, LANGUAGES } from '../context/LanguageContext';
import Sidebar from '../components/Sidebar';
import { Settings as SettingsIcon, User, Shield, Cpu, Key, Database, Server, Globe } from 'lucide-react';

const Settings: React.FC = () => {
  const auth = useContext(AuthContext);
  const { language, setLanguage, t } = useLanguage();

  return (
    <div className="flex h-screen bg-[#f8fafc] text-zinc-900 overflow-hidden font-sans">
      <Sidebar />

      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <header className="px-8 py-5 border-b border-zinc-200 bg-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-zinc-50 border border-zinc-200 text-emerald-700">
              <SettingsIcon className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-zinc-900 tracking-tight">{t('settings.title')}</h1>
              <p className="text-xs text-zinc-600">View configuration, language preferences, and system topology.</p>
            </div>
          </div>
        </header>

        <div className="p-8 max-w-4xl space-y-6">
          {/* Language Preferences */}
          <div className="bg-white border border-zinc-200 rounded-2xl p-6 shadow-sm space-y-4">
            <h2 className="text-sm font-bold text-zinc-900 flex items-center gap-2">
              <Globe className="w-4 h-4 text-emerald-700" />
              {t('settings.languageLabel')}
            </h2>
            <p className="text-xs text-zinc-600">{t('settings.languageDesc')}</p>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {LANGUAGES.map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => setLanguage(lang.code)}
                  className={`px-3 py-2.5 rounded-xl border text-xs font-semibold transition text-center ${
                    language === lang.code
                      ? 'bg-emerald-50 border-emerald-500/50 text-emerald-700'
                      : 'bg-zinc-50 border-zinc-200 text-zinc-700 hover:border-zinc-300'
                  }`}
                >
                  <div>{lang.nativeLabel}</div>
                  <div className="text-[10px] text-zinc-500 font-normal mt-0.5">{lang.label}</div>
                </button>
              ))}
            </div>
          </div>

          {/* User Account */}
          <div className="bg-white border border-zinc-200 rounded-2xl p-6 shadow-sm space-y-4">
            <h2 className="text-sm font-bold text-zinc-900 flex items-center gap-2">
              <User className="w-4 h-4 text-emerald-700" />
              Authenticated User Profile
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div className="p-3 bg-zinc-50 rounded-xl border border-zinc-200">
                <span className="text-zinc-600">Full Name:</span>
                <p className="font-semibold text-zinc-900 mt-1">{auth?.user?.name || 'OptiModel Admin'}</p>
              </div>
              <div className="p-3 bg-zinc-50 rounded-xl border border-zinc-200">
                <span className="text-zinc-600">Email Address:</span>
                <p className="font-semibold text-zinc-900 mt-1">{auth?.user?.email || 'demo@optimodel.ai'}</p>
              </div>
              <div className="p-3 bg-zinc-50 rounded-xl border border-zinc-200">
                <span className="text-zinc-600">Security Clearance:</span>
                <p className="font-semibold text-emerald-700 mt-1 capitalize">{auth?.user?.role || 'Administrator'}</p>
              </div>
            </div>
          </div>

          {/* AI Providers Config */}
          <div className="bg-white border border-zinc-200 rounded-2xl p-6 shadow-sm space-y-4">
            <h2 className="text-sm font-bold text-zinc-900 flex items-center gap-2">
              <Cpu className="w-4 h-4 text-teal-700" />
              Integrated AI Providers
            </h2>
            <div className="space-y-3 text-xs">
              <div className="p-4 bg-zinc-50 rounded-xl border border-zinc-200 flex items-center justify-between">
                <div>
                  <div className="font-semibold text-zinc-900">Google Gemini</div>
                  <div className="text-zinc-600 text-[11px]">gemini-3.5-flash-lite, gemini-embedding-001</div>
                </div>
                <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-500/30 rounded-full font-semibold text-[10px]">
                  ACTIVE & CONNECTED
                </span>
              </div>

              <div className="p-4 bg-zinc-50 rounded-xl border border-zinc-200 flex items-center justify-between">
                <div>
                  <div className="font-semibold text-zinc-900">Groq Cloud Inference</div>
                  <div className="text-zinc-600 text-[11px]">qwen/qwen3.8-27b, openai/gpt-oss-20b</div>
                </div>
                <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-500/30 rounded-full font-semibold text-[10px]">
                  ACTIVE & CONNECTED
                </span>
              </div>

              <div className="p-4 bg-zinc-50 rounded-xl border border-zinc-200 flex items-center justify-between">
                <div>
                  <div className="font-semibold text-zinc-900">OpenRouter</div>
                  <div className="text-zinc-600 text-[11px]">openrouter/free, mistralai/ministral-8b, llama-3.3-70b-instruct:free</div>
                </div>
                <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-500/30 rounded-full font-semibold text-[10px]">
                  ACTIVE & CONNECTED
                </span>
              </div>
            </div>
          </div>

          {/* System & Architecture */}
          <div className="bg-white border border-zinc-200 rounded-2xl p-6 shadow-sm space-y-4">
            <h2 className="text-sm font-bold text-zinc-900 flex items-center gap-2">
              <Server className="w-4 h-4 text-blue-700" />
              Project Architecture Specifications
            </h2>
            <div className="space-y-2 text-xs text-zinc-700">
              <div className="flex justify-between p-2.5 bg-zinc-50/40 rounded-lg">
                <span className="text-zinc-600">Platform Architecture:</span>
                <span className="font-semibold text-zinc-900">OptiModel AI – Multi-Model Auto-Routing & Cost Detection Platform</span>
              </div>
              <div className="flex justify-between p-2.5 bg-zinc-50/40 rounded-lg">
                <span className="text-zinc-600">Frontend Stack:</span>
                <span className="font-mono text-emerald-700">React 18 + Vite + TypeScript + TailwindCSS</span>
              </div>
              <div className="flex justify-between p-2.5 bg-zinc-50/40 rounded-lg">
                <span className="text-zinc-600">Backend Stack:</span>
                <span className="font-mono text-teal-700">Node.js + Express + TypeScript + Mongoose</span>
              </div>
              <div className="flex justify-between p-2.5 bg-zinc-50/40 rounded-lg">
                <span className="text-zinc-600">Database Engine:</span>
                <span className="font-mono text-emerald-700">MongoDB (Atlas / Memory Server)</span>
              </div>
              <div className="flex justify-between p-2.5 bg-zinc-50/40 rounded-lg">
                <span className="text-zinc-600">Security Model:</span>
                <span className="font-mono text-zinc-700">JWT Token in Authorization Header + Helmet + Rate Limiter</span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Settings;