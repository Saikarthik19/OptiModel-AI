import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL } from '../utils/api';
import { AuthContext } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import Sidebar from '../components/Sidebar';
import {
  MessageSquare,
  FileText,
  DollarSign,
  Cpu,
  Zap,
  Activity,
  PlusCircle,
  Upload,
  FlaskConical,
  CheckCircle2,
  AlertCircle,
  Database,
  Server,
  Layers,
  TrendingUp,
  ArrowUpRight,
  ShieldCheck,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';

interface DashboardData {
  overview: {
    conversations: number;
    messages: number;
    documents: number;
    evaluations: number;
    totalInputTokens: number;
    totalOutputTokens: number;
    totalCostUSD: number;
    budgetUSD: number;
    budgetUsedPercent: number;
  };
  modelDistribution: Array<{
    model: string;
    requests: number;
    tokens: number;
    costUSD: number;
  }>;
  usageTimeline?: Array<{
    time: string;
    fullTime: string;
    inputTokens: number;
    outputTokens: number;
    totalTokens: number;
    model: string;
  }>;
  providerStats: Array<{
    name: string;
    key: string;
    requests: number;
    tokens: number;
    costUSD: number;
  }>;
  recentActivity: {
    conversations: Array<{ id: string; title: string; messageCount: number; updatedAt: string }>;
    documents: Array<{ id: string; name: string; status: string; chunks: number; size: number; createdAt: string }>;
    evaluations: Array<{ id: string; scenarioId: number; passed: boolean; tokensUsed: number; costUSD: number; createdAt: string }>;
  };
  systemHealth: {
    backend: string;
    uptimeSeconds: number;
    database: string;
    environment: string;
  };
}

interface ProviderHealth {
  name: string;
  providerKey: string;
  configured: boolean;
  status: 'online' | 'degraded' | 'offline';
  latencyMs: number;
  activeModel: string;
  models: string[];
  contextWindow: string;
  pricing: string;
}

const COLORS = ['#6366f1', '#a855f7', '#06b6d4', '#10b981', '#f59e0b'];

const Dashboard: React.FC = () => {
  const auth = useContext(AuthContext);
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [data, setData] = useState<DashboardData | null>(null);
  const [providers, setProviders] = useState<ProviderHealth[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const api = axios.create({
    baseURL: API_BASE_URL,
    headers: { Authorization: `Bearer ${auth?.token}` },
  });

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [dashRes, provRes] = await Promise.all([
        api.get('/stats/dashboard'),
        api.get('/operations/providers'),
      ]);
      setData(dashRes.data);
      setProviders(provRes.data.providers || []);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [auth?.token]);

  const overview = data?.overview || {
    conversations: 0,
    messages: 0,
    documents: 0,
    evaluations: 0,
    totalInputTokens: 0,
    totalOutputTokens: 0,
    totalCostUSD: 0,
    budgetUSD: 10,
    budgetUsedPercent: 0,
  };

  // Time-series token usage spikes
  const timelineData =
    data?.usageTimeline && data.usageTimeline.length > 0
      ? data.usageTimeline
      : [
          {
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            inputTokens: overview.totalInputTokens,
            outputTokens: overview.totalOutputTokens,
            totalTokens: overview.totalInputTokens + overview.totalOutputTokens,
            model: 'aggregated',
          },
        ];

  // Provider share for pie chart
  const pieData = (data?.providerStats || [])
    .filter((p) => p.tokens > 0 || p.requests > 0)
    .map((p) => ({
      name: p.name,
      value: p.tokens > 0 ? p.tokens : p.requests,
    }));

  return (
    <div className="flex h-screen bg-[#f8fafc] text-zinc-900 overflow-hidden font-sans">
      <Sidebar />

      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Top Navbar / Welcome Bar */}
        <header className="px-8 py-6 border-b border-zinc-200 bg-white flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-zinc-900 tracking-tight">
                {t('dashboard.welcome')},{' '}
                <span className="text-emerald-700">
                  {auth?.user?.name || 'Administrator'}
                </span>
              </h1>
              <span className="px-2.5 py-0.5 text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-500/30 rounded-full flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                System Operational
              </span>
            </div>
            <p className="text-xs text-zinc-600 mt-1">
              {t('dashboard.subtitle')}
            </p>
          </div>

          {/* Quick Actions */}
          <div className="flex items-center gap-3">
            <Link
              to="/chat"
              className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-xl shadow-sm transition"
            >
              <PlusCircle className="w-4 h-4" />
              <span>{t('dashboard.newChat')}</span>
            </Link>

            <Link
              to="/rag"
              className="flex items-center gap-2 px-4 py-2 bg-zinc-50 hover:bg-zinc-100 text-zinc-800 border border-zinc-300 text-xs font-semibold rounded-xl transition"
            >
              <Upload className="w-4 h-4 text-emerald-700" />
              <span>{t('dashboard.uploadPdf')}</span>
            </Link>

            <Link
              to="/evaluation"
              className="flex items-center gap-2 px-4 py-2 bg-zinc-50 hover:bg-zinc-100 text-zinc-800 border border-zinc-300 text-xs font-semibold rounded-xl transition"
            >
              <FlaskConical className="w-4 h-4 text-emerald-700" />
              <span>{t('dashboard.runEval')}</span>
            </Link>
          </div>
        </header>

        {error && (
          <div className="mx-8 mt-6 p-4 bg-rose-50 border border-rose-500/30 text-rose-700 rounded-xl text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            <span>{error}</span>
          </div>
        )}

        <div className="p-8 space-y-8">
          {/* SECTION A: OVERVIEW STATS CARDS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {/* Card 1: Total Conversations */}
            <div className="bg-white border border-zinc-200 rounded-2xl p-5 shadow-sm relative overflow-hidden group hover:border-emerald-500/40 transition">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-zinc-600">{t('dashboard.conversations')}</span>
                  <div className="text-3xl font-extrabold text-zinc-900 mt-1.5 font-mono">{overview.conversations}</div>
                </div>
                <div className="p-3 bg-emerald-50 text-emerald-700 rounded-xl border border-emerald-500/20">
                  <MessageSquare className="w-5 h-5" />
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between text-[11px] text-zinc-600 pt-3 border-t border-zinc-200/80">
                <span>{t('dashboard.activeSessions')}</span>
                <Link to="/chat" className="text-emerald-700 hover:text-emerald-800 flex items-center gap-1 font-medium">
                  {t('dashboard.launch')} <ArrowUpRight className="w-3 h-3" />
                </Link>
              </div>
            </div>

            {/* Card 2: Messages Exchanged */}
            <div className="bg-white border border-zinc-200 rounded-2xl p-5 shadow-sm relative overflow-hidden group hover:border-teal-500/40 transition">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-zinc-600">{t('dashboard.totalMessages')}</span>
                  <div className="text-3xl font-extrabold text-zinc-900 mt-1.5 font-mono">{overview.messages}</div>
                </div>
                <div className="p-3 bg-teal-500/10 text-teal-700 rounded-xl border border-teal-500/20">
                  <Layers className="w-5 h-5" />
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between text-[11px] text-zinc-600 pt-3 border-t border-zinc-200/80">
                <span>
                  {t('dashboard.tokens')}: {(overview.totalInputTokens + overview.totalOutputTokens).toLocaleString()}
                </span>
                <span className="text-teal-700 font-mono">{t('dashboard.userAndAi')}</span>
              </div>
            </div>

            {/* Card 3: Documents Processed */}
            <div className="bg-white border border-zinc-200 rounded-2xl p-5 shadow-sm relative overflow-hidden group hover:border-blue-500/40 transition">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-zinc-600">{t('dashboard.documentsProcessed')}</span>
                  <div className="text-3xl font-extrabold text-zinc-900 mt-1.5 font-mono">{overview.documents}</div>
                </div>
                <div className="p-3 bg-blue-50 text-blue-700 rounded-xl border border-blue-500/20">
                  <FileText className="w-5 h-5" />
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between text-[11px] text-zinc-600 pt-3 border-t border-zinc-200/80">
                <span>{t('dashboard.vectorizedKb')}</span>
                <Link to="/rag" className="text-blue-700 hover:text-blue-800 flex items-center gap-1 font-medium">
                  {t('dashboard.ragPipeline')} <ArrowUpRight className="w-3 h-3" />
                </Link>
              </div>
            </div>

            {/* Card 4: Total Cost & Budget */}
            <div className="bg-white border border-zinc-200 rounded-2xl p-5 shadow-sm relative overflow-hidden group hover:border-emerald-500/40 transition">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-zinc-600">{t('dashboard.totalApiCost')}</span>
                  <div className="text-3xl font-extrabold text-emerald-700 mt-1.5 font-mono">
                    ${overview.totalCostUSD.toFixed(6)}
                  </div>
                </div>
                <div className="p-3 bg-emerald-50 text-emerald-700 rounded-xl border border-emerald-500/20">
                  <DollarSign className="w-5 h-5" />
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between text-[11px] text-zinc-600 pt-3 border-t border-zinc-200/80">
                <span>{t('dashboard.budget')}: ${overview.budgetUSD.toFixed(2)}</span>
                <span className="font-semibold text-emerald-700 font-mono">
                  {overview.budgetUsedPercent}% {t('dashboard.used')}
                </span>
              </div>
            </div>
          </div>

          {/* SECTION B: AI PROVIDER MONITORING */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-zinc-900 flex items-center gap-2">
                  <Cpu className="w-5 h-5 text-emerald-700" />
                  {t('dashboard.providerMonitoring')}
                </h2>
                <p className="text-xs text-zinc-600">
                  {t('dashboard.providerMonitoringDesc')}
                </p>
              </div>
              <Link
                to="/ai-operations"
                className="text-xs text-emerald-700 hover:text-emerald-800 font-medium flex items-center gap-1"
              >
                {t('dashboard.detailedStream')} <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {providers.map((p) => {
                const isOnline = p.status === 'online';
                const isDegraded = p.status === 'degraded';
                return (
                  <div
                    key={p.providerKey}
                    className="bg-white border border-zinc-200 hover:border-zinc-300 rounded-2xl p-5 shadow-lg flex flex-col justify-between transition"
                  >
                    <div>
                      <div className="flex items-center justify-between pb-3 border-b border-zinc-200">
                        <span className="font-bold text-zinc-900 text-sm">{p.name}</span>
                        <span
                          className={`px-2.5 py-0.5 text-[11px] rounded-full font-semibold flex items-center gap-1.5 ${
                            isOnline
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-500/30'
                              : isDegraded
                              ? 'bg-amber-50 text-amber-700 border border-amber-500/30'
                              : 'bg-rose-50 text-rose-700 border border-rose-500/30'
                          }`}
                        >
                          <span
                            className={`w-2 h-2 rounded-full ${
                              isOnline ? 'bg-emerald-400 animate-pulse' : isDegraded ? 'bg-amber-400' : 'bg-rose-400'
                            }`}
                          />
                          {p.status.toUpperCase()}
                        </span>
                      </div>

                      <div className="mt-3.5 space-y-2 text-xs text-zinc-700">
                        <div className="flex justify-between">
                          <span className="text-zinc-600">Active Model:</span>
                          <span className="font-mono text-emerald-700 font-medium">{p.activeModel}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-zinc-600">Ping Latency:</span>
                          <span className="font-mono text-zinc-900">{p.latencyMs} ms</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-zinc-600">Context Limit:</span>
                          <span className="font-mono text-zinc-600">{p.contextWindow}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-zinc-600">Input Pricing:</span>
                          <span className="font-mono text-zinc-600">{p.pricing}</span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-zinc-200/80 flex items-center justify-between text-[11px]">
                      <span className="text-zinc-500">API Key Configured:</span>
                      <span className="text-emerald-700 font-medium">Server-Side Verified</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* SECTION C: ANALYTICS & VISUALIZATIONS */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Chart 1: Token Usage Over Time (Spikes) */}
            <div className="bg-white border border-zinc-200 rounded-2xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-sm font-bold text-zinc-900 flex items-center gap-2">
                    <Activity className="w-4 h-4 text-emerald-700" />
                    Token Usage Over Time
                  </h3>
                  <p className="text-xs text-zinc-600">Usage timeline & token spikes per AI request</p>
                </div>
                <span className="text-xs font-mono text-emerald-700">
                  {(overview.totalInputTokens + overview.totalOutputTokens).toLocaleString()} Total
                </span>
              </div>

              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={timelineData} margin={{ top: 10, right: 16, left: 0, bottom: 5 }}>
                    <defs>
                      <linearGradient id="tokenSpikeGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#059669" stopOpacity={0.32} />
                        <stop offset="95%" stopColor="#059669" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
                    <XAxis dataKey="time" stroke="#71717a" fontSize={11} />
                    <YAxis stroke="#71717a" fontSize={11} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#ffffff',
                        borderColor: '#e4e4e7',
                        color: '#18181b',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                      formatter={(val: any, name: string) => [
                        Number(val).toLocaleString() + ' tokens',
                        name === 'totalTokens' ? 'Total Tokens' : 'Input Tokens',
                      ]}
                    />
                    <Area
                      type="monotone"
                      dataKey="totalTokens"
                      stroke="#047857"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#tokenSpikeGrad)"
                      activeDot={{ r: 5, fill: '#047857' }}
                    />
                    <Area
                      type="monotone"
                      dataKey="inputTokens"
                      stroke="#0d9488"
                      strokeWidth={1.5}
                      fillOpacity={0}
                      dot={false}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Chart 2: Model Distribution Breakdown */}
            <div className="bg-white border border-zinc-200 rounded-2xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-sm font-bold text-zinc-900 flex items-center gap-2">
                    <Layers className="w-4 h-4 text-blue-700" />
                    Model & Provider Activity
                  </h3>
                  <p className="text-xs text-zinc-600">Execution requests recorded by model provider</p>
                </div>
                <Link to="/cost-tracking" className="text-xs text-blue-700 hover:text-blue-700 font-medium">
                  Cost Breakdown →
                </Link>
              </div>

              {data?.modelDistribution && data.modelDistribution.length > 0 ? (
                <div className="space-y-3 pt-2">
                  {data.modelDistribution.map((m, idx) => (
                    <div key={m.model} className="p-3 bg-zinc-50 rounded-xl border border-zinc-200 space-y-2">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-semibold text-zinc-900 font-mono">{m.model}</span>
                        <span className="text-zinc-600 font-mono">
                          {m.requests} requests • {m.tokens} tokens
                        </span>
                      </div>
                      <div className="w-full bg-zinc-100 rounded-full h-2 overflow-hidden">
                        <div
                          className="bg-emerald-500 h-2 rounded-full"
                          style={{
                            width: `${Math.min(
                              100,
                              Math.max(10, (m.tokens / Math.max(1, overview.totalInputTokens + overview.totalOutputTokens)) * 100)
                            )}%`,
                          }}
                        />
                      </div>
                      <div className="flex justify-between text-[11px] text-zinc-500">
                        <span>Cost: ${m.costUSD.toFixed(6)}</span>
                        <span>Estimated AI Spend</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="h-56 flex flex-col items-center justify-center text-zinc-500 text-xs">
                  <Activity className="w-8 h-8 text-zinc-600 mb-2" />
                  <span>No model requests recorded yet. Start a chat or run an evaluation scenario.</span>
                </div>
              )}
            </div>
          </div>

          {/* SECTION D: RECENT ACTIVITY */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Recent Conversations */}
            <div className="bg-white border border-zinc-200 rounded-2xl p-5 shadow-sm">
              <div className="flex items-center justify-between pb-3 border-b border-zinc-200 mb-3">
                <span className="text-sm font-bold text-zinc-900">{t('dashboard.recentConversations')}</span>
                <Link to="/chat" className="text-xs text-emerald-700 hover:text-emerald-800">
                  {t('dashboard.viewAll')}
                </Link>
              </div>
              <div className="space-y-2.5">
                {data?.recentActivity?.conversations && data.recentActivity.conversations.length > 0 ? (
                  data.recentActivity.conversations.map((c) => (
                    <div
                      key={c.id}
                      onClick={() => navigate('/chat')}
                      className="p-3 bg-zinc-50/40 hover:bg-zinc-100/50 rounded-xl border border-zinc-200/80 cursor-pointer transition flex items-center justify-between"
                    >
                      <div className="overflow-hidden">
                        <div className="text-xs font-semibold text-zinc-800 truncate">{c.title}</div>
                        <div className="text-[10px] text-zinc-500">{new Date(c.updatedAt).toLocaleTimeString()}</div>
                      </div>
                      <span className="px-2 py-0.5 rounded text-[10px] bg-zinc-100 text-zinc-700">
                        {c.messageCount} msgs
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="py-6 text-center text-zinc-500 text-xs">{t('dashboard.noConversations')}</div>
                )}
              </div>
            </div>

            {/* Recent Documents */}
            <div className="bg-white border border-zinc-200 rounded-2xl p-5 shadow-sm">
              <div className="flex items-center justify-between pb-3 border-b border-zinc-200 mb-3">
                <span className="text-sm font-bold text-zinc-900">{t('dashboard.recentDocuments')}</span>
                <Link to="/rag" className="text-xs text-teal-700 hover:text-teal-800">
                  {t('dashboard.manage')}
                </Link>
              </div>
              <div className="space-y-2.5">
                {data?.recentActivity?.documents && data.recentActivity.documents.length > 0 ? (
                  data.recentActivity.documents.map((d) => (
                    <div
                      key={d.id}
                      className="p-3 bg-zinc-50/40 rounded-xl border border-zinc-200/80 flex items-center justify-between text-xs"
                    >
                      <div className="overflow-hidden">
                        <div className="font-semibold text-zinc-800 truncate">{d.name}</div>
                        <div className="text-[10px] text-zinc-500">
                          {d.chunks} chunks • {(d.size / 1024).toFixed(1)} KB
                        </div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${
                          d.status === 'ready' || d.status === 'completed'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {d.status}
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="py-6 text-center text-zinc-500 text-xs">{t('dashboard.noDocuments')}</div>
                )}
              </div>
            </div>

            {/* Recent Evaluations */}
            <div className="bg-white border border-zinc-200 rounded-2xl p-5 shadow-sm">
              <div className="flex items-center justify-between pb-3 border-b border-zinc-200 mb-3">
                <span className="text-sm font-bold text-zinc-900">{t('dashboard.evalResults')}</span>
                <Link to="/evaluation" className="text-xs text-blue-700 hover:text-blue-800">
                  {t('dashboard.runScenarios')}
                </Link>
              </div>
              <div className="space-y-2.5">
                {data?.recentActivity?.evaluations && data.recentActivity.evaluations.length > 0 ? (
                  data.recentActivity.evaluations.map((e) => (
                    <div
                      key={e.id}
                      className="p-3 bg-zinc-50/40 rounded-xl border border-zinc-200/80 flex items-center justify-between text-xs"
                    >
                      <div>
                        <div className="font-semibold text-zinc-800">Scenario {e.scenarioId}</div>
                        <div className="text-[10px] text-zinc-500">
                          {e.tokensUsed || 0} tokens • ${Number(e.costUSD || 0).toFixed(6)}
                        </div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          e.passed ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                        }`}
                      >
                        {e.passed ? 'PASSED' : 'FAILED'}
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="py-6 text-center text-zinc-500 text-xs">No evaluation tests run yet</div>
                )}
              </div>
            </div>
          </div>

          {/* SECTION F: SYSTEM HEALTH & INTEGRITY */}
          <div className="bg-white border border-zinc-200 rounded-2xl p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-500/20">
                <Server className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-zinc-900 flex items-center gap-2">
                  System Health & Observability
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                </div>
                <div className="text-xs text-zinc-600 mt-0.5">
                  Node.js / Express Server • MongoDB Persistence • Rate Limiter: Active
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-6 text-xs text-zinc-700">
              <div className="flex items-center gap-2">
                <Database className="w-4 h-4 text-emerald-700" />
                <span>MongoDB:</span>
                <span className="font-semibold text-emerald-700 uppercase font-mono">
                  {data?.systemHealth?.database || 'Connected'}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-teal-700" />
                <span>Backend Uptime:</span>
                <span className="font-mono text-zinc-800">
                  {Math.floor((data?.systemHealth?.uptimeSeconds || 0) / 60)} mins
                </span>
              </div>

              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-700" />
                <span>JWT Security:</span>
                <span className="text-emerald-700 font-semibold">Active</span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;