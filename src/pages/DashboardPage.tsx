import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  UserCheck,
  Terminal,
  Copy,
  Check,
  KeyRound,
  Lock,
  Database,
  ArrowUpRight,
  Clock,
  Code2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { TokenInspection } from '../types';

interface DashboardPageProps {
  setCurrentTab: (tab: string) => void;
  onOpenDbModal: () => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  setCurrentTab,
  onOpenDbModal,
}) => {
  const { user, token, dbStatus, addNotification } = useAuth();
  const [copied, setCopied] = useState<boolean>(false);
  const [inspection, setInspection] = useState<TokenInspection | null>(null);

  useEffect(() => {
    if (token) {
      // Decode locally or via API
      try {
        const parts = token.split('.');
        if (parts.length === 3) {
          const header = JSON.parse(atob(parts[0]));
          const payload = JSON.parse(atob(parts[1]));
          const now = Math.floor(Date.now() / 1000);
          const expiresInSeconds = payload.exp ? Math.max(0, payload.exp - now) : 0;
          setInspection({
            header,
            payload,
            valid: true,
            expiresInSeconds,
          });
        }
      } catch (err) {
        console.error('Failed to parse token locally:', err);
      }
    }
  }, [token]);

  const handleCopyToken = () => {
    if (!token) return;
    navigator.clipboard.writeText(token);
    setCopied(true);
    addNotification('success', 'Token Copied', 'JWT Bearer token copied to clipboard.');
    setTimeout(() => setCopied(false), 2000);
  };

  const formatExpirationTime = (seconds?: number): string => {
    if (!seconds || seconds <= 0) return 'Expired';
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${mins}m remaining`;
  };

  if (!user) {
    return (
      <div className="text-center py-16">
        <p className="text-sm text-slate-500">No active user session. Please sign in.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-10">
      {/* Welcome Hero Card */}
      <div className="rounded-3xl bg-gradient-to-r from-slate-900 via-slate-900 to-indigo-950 text-white p-6 sm:p-8 border border-slate-800 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-semibold border border-emerald-500/30">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Authenticated Bearer Session</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold">
            Welcome back, <span className="text-indigo-400">{user.fullName}</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-300">
            Account ID: <code className="font-mono text-white">{user._id}</code> • Email:{' '}
            <span className="text-white font-medium">{user.email}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => setCurrentTab('profile')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition-colors shadow-sm"
          >
            <UserCheck className="w-4 h-4" />
            <span>View Protected Profile</span>
          </button>
          <button
            onClick={() => setCurrentTab('apilab')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs border border-slate-700 transition-colors"
          >
            <Terminal className="w-4 h-4 text-violet-400" />
            <span>Open API Inspector</span>
          </button>
        </div>
      </div>

      {/* Grid: JWT Card & Security Checklist */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* JWT Bearer Card (2 columns) */}
        <div className="lg:col-span-2 rounded-3xl bg-white border border-slate-200/80 shadow-xs p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-violet-50 border border-violet-100 flex items-center justify-center text-violet-600">
                <KeyRound className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-base">
                  Active JWT Access Token
                </h3>
                <p className="text-xs text-slate-500">
                  Signed JSON Web Token issued upon successful authentication
                </p>
              </div>
            </div>

            <button
              onClick={handleCopyToken}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-xs transition-colors"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-600" />
                  <span className="text-emerald-700">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-slate-600" />
                  <span>Copy Token</span>
                </>
              )}
            </button>
          </div>

          {/* Raw Token Display */}
          <div className="relative rounded-2xl bg-slate-900 border border-slate-800 p-4 text-xs font-mono text-slate-300 break-all overflow-x-auto max-h-32">
            {token || 'No token found'}
          </div>

          {/* Decoded Inspection Tabs */}
          {inspection && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                  <Code2 className="w-4 h-4 text-indigo-600" />
                  <span>Decoded Payload & Expiration</span>
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                  <Clock className="w-3.5 h-3.5" />
                  {formatExpirationTime(inspection.expiresInSeconds)}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Header */}
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                  <span className="text-[10px] font-bold uppercase text-slate-500">
                    JWT Header
                  </span>
                  <pre className="text-xs font-mono text-slate-800">
                    {JSON.stringify(inspection.header, null, 2)}
                  </pre>
                </div>

                {/* Payload */}
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                  <span className="text-[10px] font-bold uppercase text-slate-500">
                    JWT Payload (Subject Claims)
                  </span>
                  <pre className="text-xs font-mono text-slate-800">
                    {JSON.stringify(inspection.payload, null, 2)}
                  </pre>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Security Checklist & Quick Stats (1 column) */}
        <div className="space-y-6">
          {/* Security Summary Card */}
          <div className="rounded-3xl bg-white border border-slate-200/80 shadow-xs p-6 space-y-4">
            <h3 className="font-bold text-slate-900 text-base">
              Security Architecture Status
            </h3>

            <div className="space-y-3">
              <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200/60">
                <Lock className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
                <div className="text-xs">
                  <p className="font-semibold text-slate-900">
                    Password Security
                  </p>
                  <p className="text-slate-600 mt-0.5">
                    Hashed with bcryptjs (10 salt rounds). Never sent in API responses.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200/60">
                <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div className="text-xs">
                  <p className="font-semibold text-slate-900">
                    Route Protection
                  </p>
                  <p className="text-slate-600 mt-0.5">
                    Express middleware enforces Bearer header token validation.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200/60">
                <Database className="w-5 h-5 text-sky-600 shrink-0 mt-0.5" />
                <div className="text-xs flex-1">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-slate-900">Storage Layer</p>
                    <button
                      onClick={onOpenDbModal}
                      className="text-indigo-600 font-semibold hover:underline text-[11px]"
                    >
                      Config
                    </button>
                  </div>
                  <p className="text-slate-600 mt-0.5">
                    {dbStatus?.mode === 'mongodb'
                      ? 'Connected to MongoDB Atlas cluster'
                      : 'Persistent local Mongoose JSON engine'}
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={() => setCurrentTab('profile')}
                className="w-full inline-flex items-center justify-between px-4 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-xs transition-colors"
              >
                <span>Test Protected /profile Endpoint</span>
                <ArrowUpRight className="w-4 h-4 text-slate-500" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
