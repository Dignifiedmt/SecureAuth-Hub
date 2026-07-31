import React, { useState } from 'react';
import {
  Terminal,
  Send,
  Code2,
  KeyRound,
  CheckCircle2,
  AlertCircle,
  Database,
  RefreshCw,
  Copy,
  Check,
  Play,
  ShieldCheck,
  FileJson,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const ApiLabPage: React.FC = () => {
  const { token, dbStatus, refreshDbStatus, addNotification } = useAuth();

  const [activeEndpoint, setActiveEndpoint] = useState<
    'register' | 'login' | 'profile' | 'inspect'
  >('profile');

  // Request Forms
  const [registerBody, setRegisterBody] = useState<string>(
    JSON.stringify(
      {
        fullName: 'Jordan Sterling',
        email: 'jordan@secureauth.com',
        password: 'Password123!',
      },
      null,
      2
    )
  );

  const [loginBody, setLoginBody] = useState<string>(
    JSON.stringify(
      {
        email: 'alex.riviera@secureauth.com',
        password: 'SecurePass2026!',
      },
      null,
      2
    )
  );

  const [inspectTokenInput, setInspectTokenInput] = useState<string>(token || '');

  // Response State
  const [responseStatus, setResponseStatus] = useState<number | null>(null);
  const [responseHeaders, setResponseHeaders] = useState<string>('');
  const [responseBody, setResponseBody] = useState<any>(null);
  const [isSending, setIsSending] = useState<boolean>(false);
  const [copiedResponse, setCopiedResponse] = useState<boolean>(false);

  const handleSendRequest = async () => {
    setIsSending(true);
    setResponseStatus(null);
    setResponseBody(null);
    setResponseHeaders('');

    try {
      let url = '/api/auth/profile';
      let method = 'GET';
      let headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      let body: string | undefined = undefined;

      if (activeEndpoint === 'register') {
        url = '/api/auth/register';
        method = 'POST';
        body = registerBody;
      } else if (activeEndpoint === 'login') {
        url = '/api/auth/login';
        method = 'POST';
        body = loginBody;
      } else if (activeEndpoint === 'profile') {
        url = '/api/auth/profile';
        method = 'GET';
        if (token) {
          headers['Authorization'] = `Bearer ${token}`;
        }
      } else if (activeEndpoint === 'inspect') {
        url = '/api/auth/token/inspect';
        method = 'POST';
        body = JSON.stringify({ token: inspectTokenInput.trim() || token });
      }

      const startTime = Date.now();
      const res = await fetch(url, {
        method,
        headers,
        body,
      });
      const duration = Date.now() - startTime;

      const data = await res.json();
      setResponseStatus(res.status);
      setResponseBody(data);
      setResponseHeaders(
        `HTTP/1.1 ${res.status} ${res.statusText}\nContent-Type: application/json\nX-Response-Time: ${duration}ms`
      );

      await refreshDbStatus();
    } catch (err: any) {
      setResponseStatus(500);
      setResponseBody({
        success: false,
        error: 'Network request failed: ' + err.message,
      });
    } finally {
      setIsSending(false);
    }
  };

  const handleCopyResponseBody = () => {
    if (!responseBody) return;
    navigator.clipboard.writeText(JSON.stringify(responseBody, null, 2));
    setCopiedResponse(true);
    addNotification('success', 'Copied', 'JSON response copied to clipboard');
    setTimeout(() => setCopiedResponse(false), 2000);
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Header Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-slate-900 via-slate-900 to-indigo-950 text-white p-6 sm:p-8 border border-slate-800 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/10 text-violet-300 text-xs font-semibold border border-violet-500/30">
            <Terminal className="w-3.5 h-3.5" />
            <span>Postman & Bruno Interactive Lab</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold">
            REST API & Token Inspector Suite
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
            Test and inspect all SecureAuth Hub REST endpoints live. Send custom JSON payloads,
            verify bcrypt hashing results, and evaluate protected JWT middleware.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 flex items-center gap-2 text-xs">
            <Database className="w-4 h-4 text-indigo-400" />
            <span>
              Stored Accounts:{' '}
              <strong className="text-white">{dbStatus?.userCount ?? 0}</strong>
            </span>
          </div>
        </div>
      </div>

      {/* Main Grid: Endpoints Selector & Request Panel + Response Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left column: Endpoints selector & Request input (5 columns) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs p-6 space-y-4">
            <h3 className="font-bold text-slate-900 text-base">
              Select API Endpoint
            </h3>

            <div className="grid grid-cols-1 gap-2">
              <button
                onClick={() => {
                  setActiveEndpoint('register');
                  setResponseStatus(null);
                  setResponseBody(null);
                }}
                className={`flex items-center justify-between p-3.5 rounded-xl border text-left transition-all ${
                  activeEndpoint === 'register'
                    ? 'border-indigo-600 bg-indigo-50/80 text-indigo-950 font-semibold shadow-xs'
                    : 'border-slate-200 bg-slate-50 hover:bg-slate-100/80 text-slate-700'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className="px-2 py-0.5 rounded-md bg-indigo-600 text-white text-[10px] font-bold uppercase">
                    POST
                  </span>
                  <span className="text-sm font-medium">/api/auth/register</span>
                </div>
                <span className="text-xs text-slate-500">Create Account</span>
              </button>

              <button
                onClick={() => {
                  setActiveEndpoint('login');
                  setResponseStatus(null);
                  setResponseBody(null);
                }}
                className={`flex items-center justify-between p-3.5 rounded-xl border text-left transition-all ${
                  activeEndpoint === 'login'
                    ? 'border-indigo-600 bg-indigo-50/80 text-indigo-950 font-semibold shadow-xs'
                    : 'border-slate-200 bg-slate-50 hover:bg-slate-100/80 text-slate-700'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className="px-2 py-0.5 rounded-md bg-indigo-600 text-white text-[10px] font-bold uppercase">
                    POST
                  </span>
                  <span className="text-sm font-medium">/api/auth/login</span>
                </div>
                <span className="text-xs text-slate-500">Sign In</span>
              </button>

              <button
                onClick={() => {
                  setActiveEndpoint('profile');
                  setResponseStatus(null);
                  setResponseBody(null);
                }}
                className={`flex items-center justify-between p-3.5 rounded-xl border text-left transition-all ${
                  activeEndpoint === 'profile'
                    ? 'border-emerald-600 bg-emerald-50/80 text-emerald-950 font-semibold shadow-xs'
                    : 'border-slate-200 bg-slate-50 hover:bg-slate-100/80 text-slate-700'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className="px-2 py-0.5 rounded-md bg-emerald-600 text-white text-[10px] font-bold uppercase">
                    GET
                  </span>
                  <span className="text-sm font-medium">/api/auth/profile</span>
                </div>
                <span className="text-xs text-emerald-700 font-semibold flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Protected
                </span>
              </button>

              <button
                onClick={() => {
                  setActiveEndpoint('inspect');
                  setResponseStatus(null);
                  setResponseBody(null);
                }}
                className={`flex items-center justify-between p-3.5 rounded-xl border text-left transition-all ${
                  activeEndpoint === 'inspect'
                    ? 'border-violet-600 bg-violet-50/80 text-violet-950 font-semibold shadow-xs'
                    : 'border-slate-200 bg-slate-50 hover:bg-slate-100/80 text-slate-700'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className="px-2 py-0.5 rounded-md bg-violet-600 text-white text-[10px] font-bold uppercase">
                    POST
                  </span>
                  <span className="text-sm font-medium">/api/auth/token/inspect</span>
                </div>
                <span className="text-xs text-slate-500">JWT Decoder</span>
              </button>
            </div>

            {/* Request Configuration */}
            <div className="space-y-3 pt-4 border-t border-slate-200">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Request Configuration
                </span>
                <span className="text-xs text-slate-500">
                  {activeEndpoint === 'profile'
                    ? 'Uses current JWT token'
                    : 'Editable JSON body'}
                </span>
              </div>

              {activeEndpoint === 'register' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Request JSON Body
                  </label>
                  <textarea
                    rows={6}
                    value={registerBody}
                    onChange={(e) => setRegisterBody(e.target.value)}
                    className="w-full p-3 rounded-xl border border-slate-300 font-mono text-xs text-slate-900 focus:ring-2 focus:ring-indigo-600 outline-hidden"
                  />
                </div>
              )}

              {activeEndpoint === 'login' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Request JSON Body
                  </label>
                  <textarea
                    rows={5}
                    value={loginBody}
                    onChange={(e) => setLoginBody(e.target.value)}
                    className="w-full p-3 rounded-xl border border-slate-300 font-mono text-xs text-slate-900 focus:ring-2 focus:ring-indigo-600 outline-hidden"
                  />
                </div>
              )}

              {activeEndpoint === 'profile' && (
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 space-y-1">
                  <p className="font-semibold text-slate-900">
                    Authorization Bearer Header
                  </p>
                  <p className="font-mono text-[11px] text-slate-600 break-all">
                    {token
                      ? `Bearer ${token.substring(0, 36)}...`
                      : 'No token set (will return 401 Unauthorized)'}
                  </p>
                </div>
              )}

              {activeEndpoint === 'inspect' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    JWT Token String to Verify
                  </label>
                  <textarea
                    rows={4}
                    value={inspectTokenInput}
                    onChange={(e) => setInspectTokenInput(e.target.value)}
                    placeholder="Paste any eyJ... token here"
                    className="w-full p-3 rounded-xl border border-slate-300 font-mono text-xs text-slate-900 focus:ring-2 focus:ring-indigo-600 outline-hidden"
                  />
                </div>
              )}

              <button
                onClick={handleSendRequest}
                disabled={isSending}
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-md transition-all disabled:opacity-60"
              >
                {isSending ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Play className="w-4 h-4" />
                )}
                <span>
                  {isSending ? 'Sending Request...' : 'Send Request to Server'}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Right column: Response Inspector (7 columns) */}
        <div className="lg:col-span-7">
          <div className="bg-slate-900 rounded-3xl border border-slate-800 shadow-xl p-6 sm:p-8 space-y-4 text-white h-full flex flex-col justify-between">
            <div className="space-y-4">
              {/* Top Header */}
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div className="flex items-center gap-2.5">
                  <Code2 className="w-5 h-5 text-indigo-400" />
                  <span className="font-bold text-base">
                    HTTP Response Inspector
                  </span>
                </div>

                {responseStatus && (
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold border ${
                        responseStatus >= 200 && responseStatus < 300
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                          : 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                      }`}
                    >
                      Status: {responseStatus}
                    </span>

                    <button
                      onClick={handleCopyResponseBody}
                      className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-300 flex items-center gap-1.5 transition-colors"
                      title="Copy JSON Response"
                    >
                      {copiedResponse ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>

              {/* Response Headers */}
              {responseHeaders && (
                <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/60">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    HTTP Headers
                  </span>
                  <pre className="text-xs font-mono text-slate-300 whitespace-pre-wrap">
                    {responseHeaders}
                  </pre>
                </div>
              )}

              {/* JSON Payload View */}
              <div>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5 mb-2">
                  <FileJson className="w-4 h-4 text-indigo-400" />
                  <span>JSON Body Payload</span>
                </span>
                <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 font-mono text-xs overflow-x-auto max-h-96">
                  {responseBody ? (
                    <pre className="text-emerald-400">
                      {JSON.stringify(responseBody, null, 2)}
                    </pre>
                  ) : (
                    <div className="py-12 text-center text-slate-500">
                      Click <strong className="text-slate-300">&quot;Send Request to Server&quot;</strong>{' '}
                      to trigger an HTTP call and inspect the JSON payload.
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Helper tips */}
            <div className="pt-4 border-t border-slate-800 text-xs text-slate-400 flex flex-wrap items-center justify-between gap-3">
              <span>
                Tip: Test registering duplicate emails to see the HTTP 409 Conflict handling!
              </span>
              <span className="text-indigo-400 font-semibold">
                Express + Mongoose Verified
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
