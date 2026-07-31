import React, { useState, useEffect, useCallback } from 'react';
import {
  UserCheck,
  ShieldCheck,
  RefreshCw,
  Clock,
  ShieldAlert,
  Terminal,
  CheckCircle2,
  Lock,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { User } from '../types';

interface ProfilePageProps {
  setCurrentTab: (tab: string) => void;
}

export const ProfilePage: React.FC<ProfilePageProps> = ({ setCurrentTab }) => {
  const { token, addNotification } = useAuth();

  const [profileData, setProfileData] = useState<User | null>(null);
  const [isLoadingProfile, setIsLoadingProfile] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string>('');

  // Interactive Test State (e.g. testing request without token)
  const [testResult, setTestResult] = useState<{
    status: number;
    body: any;
  } | null>(null);
  const [isTestingUnauthorized, setIsTestingUnauthorized] = useState<boolean>(false);

  const fetchProfile = useCallback(async () => {
    if (!token) {
      setIsLoadingProfile(false);
      setErrorMsg('No authentication token found. Please sign in first.');
      return;
    }

    setIsLoadingProfile(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/auth/profile', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();
      if (res.ok && data.success && data.user) {
        setProfileData(data.user);
      } else {
        setErrorMsg(data.error || 'Failed to fetch user profile.');
      }
    } catch (err: any) {
      setErrorMsg('Network error while connecting to /api/auth/profile.');
    } finally {
      setIsLoadingProfile(false);
    }
  }, [token]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const handleTestUnauthorizedRequest = async () => {
    setIsTestingUnauthorized(true);
    setTestResult(null);
    try {
      // Intentionally call without Bearer token header to prove middleware protection
      const res = await fetch('/api/auth/profile');
      const data = await res.json();
      setTestResult({
        status: res.status,
        body: data,
      });
      addNotification(
        'info',
        'Middleware Intercepted!',
        `Server responded with HTTP ${res.status}: ${data.error}`
      );
    } catch (err: any) {
      addNotification('error', 'Network Error', 'Could not reach server.');
    } finally {
      setIsTestingUnauthorized(false);
    }
  };

  if (!token) {
    return (
      <div className="max-w-md mx-auto py-12 text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600 mx-auto">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <h3 className="font-bold text-slate-900 text-lg">
          Authentication Required
        </h3>
        <p className="text-xs text-slate-500">
          You must be logged in with a valid JWT Bearer token to access the protected
          profile endpoint.
        </p>
        <button
          onClick={() => setCurrentTab('login')}
          className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold"
        >
          Go to Sign In
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-10">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold border border-indigo-200/80 mb-2">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Protected Route • GET /api/auth/profile</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            User Profile & Identity
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Retrieved from Express REST API using your JWT Bearer token.
          </p>
        </div>

        <button
          onClick={fetchProfile}
          disabled={isLoadingProfile}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-800 font-semibold text-xs transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${isLoadingProfile ? 'animate-spin' : ''}`} />
          <span>Refresh Profile</span>
        </button>
      </div>

      {/* Error State */}
      {errorMsg && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 text-xs flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div className="flex-1 font-semibold">{errorMsg}</div>
        </div>
      )}

      {/* Profile Details Card */}
      {isLoadingProfile ? (
        <div className="p-12 rounded-3xl bg-white border border-slate-200/80 shadow-xs flex items-center justify-center gap-3">
          <RefreshCw className="w-5 h-5 text-indigo-600 animate-spin" />
          <span className="text-sm text-slate-600 font-medium">
            Fetching secure profile from Express server...
          </span>
        </div>
      ) : profileData ? (
        <div className="rounded-3xl bg-white border border-slate-200/80 shadow-xs overflow-hidden">
          {/* Header Bar */}
          <div className="p-6 sm:p-8 bg-gradient-to-r from-slate-900 via-slate-900 to-indigo-950 text-white flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-indigo-600 text-white font-extrabold text-2xl flex items-center justify-center shadow-lg">
                {profileData.fullName.charAt(0).toUpperCase()}
              </div>
              <div>
                <h2 className="text-xl sm:text-2xl font-bold">
                  {profileData.fullName}
                </h2>
                <p className="text-xs sm:text-sm text-indigo-300">
                  {profileData.email}
                </p>
              </div>
            </div>

            <div className="hidden sm:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 text-emerald-300 text-xs font-semibold border border-emerald-500/30">
              <CheckCircle2 className="w-4 h-4" />
              <span>Verified Account</span>
            </div>
          </div>

          {/* Details Table */}
          <div className="p-6 sm:p-8 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/60 space-y-1">
                <span className="text-[11px] font-bold uppercase text-slate-500 tracking-wider">
                  MongoDB / User Document ID
                </span>
                <p className="text-sm font-mono font-semibold text-slate-900 break-all">
                  {profileData._id}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/60 space-y-1">
                <span className="text-[11px] font-bold uppercase text-slate-500 tracking-wider">
                  Email Address
                </span>
                <p className="text-sm font-semibold text-slate-900">
                  {profileData.email}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/60 space-y-1">
                <span className="text-[11px] font-bold uppercase text-slate-500 tracking-wider flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>Account Created</span>
                </span>
                <p className="text-sm font-semibold text-slate-900">
                  {new Date(profileData.createdAt).toLocaleString()}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/60 space-y-1">
                <span className="text-[11px] font-bold uppercase text-slate-500 tracking-wider flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>Last Modified / Timestamp</span>
                </span>
                <p className="text-sm font-semibold text-slate-900">
                  {new Date(profileData.updatedAt).toLocaleString()}
                </p>
              </div>
            </div>

            {/* Password Safety Note */}
            <div className="p-4 rounded-2xl bg-indigo-50/60 border border-indigo-100 flex items-start gap-3">
              <Lock className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
              <div className="text-xs text-indigo-950 space-y-0.5">
                <p className="font-bold">
                  Zero Password Leakage Guarantee
                </p>
                <p className="text-indigo-900/80 leading-relaxed">
                  Notice that your hashed bcrypt password is never exposed in the API
                  response JSON payload. Express removes sensitive hashes before sending user documents.
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* Interactive Middleware Security Lab */}
      <div className="rounded-3xl bg-white border border-slate-200/80 shadow-xs p-6 sm:p-8 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-slate-900 text-base">
              Interactive JWT Middleware Verification
            </h3>
            <p className="text-xs text-slate-500">
              Test what happens when a client calls <code className="text-indigo-700">/api/auth/profile</code>{' '}
              without an Authorization Bearer header.
            </p>
          </div>

          <button
            onClick={handleTestUnauthorizedRequest}
            disabled={isTestingUnauthorized}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs transition-colors disabled:opacity-60"
          >
            <Terminal className="w-4 h-4 text-rose-400" />
            <span>
              {isTestingUnauthorized ? 'Testing...' : 'Test Unauthorized Call (No Token)'}
            </span>
          </button>
        </div>

        {testResult && (
          <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Raw Server Response
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-500/20 text-rose-300 border border-rose-500/40">
                HTTP Status: {testResult.status} Unauthorized
              </span>
            </div>
            <pre className="text-xs font-mono text-emerald-400 overflow-x-auto">
              {JSON.stringify(testResult.body, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
};
