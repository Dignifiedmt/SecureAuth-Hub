import React from 'react';
import {
  ShieldCheck,
  Lock,
  KeyRound,
  Database,
  ArrowRight,
  UserPlus,
  LogIn,
  Terminal,
  Cpu,
  Layers,
  Sparkles,
  CheckCircle2,
  LockKeyhole,
} from 'lucide-react';

interface LandingPageProps {
  setCurrentTab: (tab: string) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ setCurrentTab }) => {
  return (
    <div className="space-y-16 pb-12">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-slate-900 via-slate-900 to-indigo-950 text-white p-8 sm:p-14 lg:p-16 shadow-xl border border-slate-800">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-violet-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-400/30 text-indigo-300 text-xs font-semibold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Full-Stack Security Suite</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.15]">
            Secure, Modern Identity &{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-violet-400 to-cyan-400">
              JWT Authentication
            </span>
          </h1>

          <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
            SecureAuth Hub provides a production-grade authentication workflow powered by{' '}
            <strong className="text-white">Node.js, Express.js, and MongoDB</strong>. Test
            user registration, bcrypt password hashing, stateless JWT Bearer tokens, and
            protected REST API routes in real-time.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              onClick={() => setCurrentTab('register')}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm shadow-lg shadow-indigo-600/30 transition-all transform hover:-translate-y-0.5"
            >
              <UserPlus className="w-4 h-4" />
              <span>Create Account</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => setCurrentTab('login')}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-white font-semibold text-sm border border-slate-700 transition-all"
            >
              <LogIn className="w-4 h-4 text-indigo-400" />
              <span>Sign In with Demo Account</span>
            </button>

            <button
              onClick={() => setCurrentTab('apilab')}
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-violet-500/10 hover:bg-violet-500/20 text-violet-300 font-semibold text-sm border border-violet-500/30 transition-all"
            >
              <Terminal className="w-4 h-4" />
              <span>Open API & Token Lab</span>
            </button>
          </div>

          <div className="pt-6 border-t border-slate-800/80 flex flex-wrap items-center gap-x-8 gap-y-3 text-xs text-slate-400">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>bcrypt 10-Round Salted Hash</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Stateless JWT Bearer Token</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Express Protected Middleware</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>MongoDB & Local Mongoose Storage</span>
            </div>
          </div>
        </div>
      </section>

      {/* Security Architecture Grid */}
      <section className="space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Security Architecture & Core Pillars
          </h2>
          <p className="text-sm text-slate-600">
            Every layer is engineered to adhere to modern web security guidelines and
            RESTful API conventions.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Card 1: Bcrypt */}
          <div className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-xs hover:shadow-md transition-all space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
              <Lock className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-900 text-lg">
              1. Bcrypt Hashing
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Passwords are never stored in plain text. SecureAuth Hub uses{' '}
              <span className="font-semibold text-slate-800">bcryptjs with 10 salt rounds</span>{' '}
              to generate secure, irreversible hashes before storage.
            </p>
            <div className="pt-2 border-t border-slate-100">
              <span className="text-[11px] font-mono text-indigo-700 font-semibold">
                $2a$10$e9X... (Salted Hash)
              </span>
            </div>
          </div>

          {/* Card 2: JWT Access Tokens */}
          <div className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-xs hover:shadow-md transition-all space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-violet-50 border border-violet-100 flex items-center justify-center text-violet-600">
              <KeyRound className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-900 text-lg">
              2. Stateless JWT Tokens
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Successful login issues a cryptographically signed{' '}
              <span className="font-semibold text-slate-800">JSON Web Token</span> with a
              24-hour expiration. No session cookies or sticky server state required.
            </p>
            <div className="pt-2 border-t border-slate-100">
              <span className="text-[11px] font-mono text-violet-700 font-semibold">
                Header • Payload • Signature
              </span>
            </div>
          </div>

          {/* Card 3: Protected Express Routes */}
          <div className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-xs hover:shadow-md transition-all space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-900 text-lg">
              3. Protected Middleware
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Private endpoints like <code className="text-emerald-700">/api/auth/profile</code>{' '}
              are shielded by custom Express middleware that validates the Bearer token
              signature on every request.
            </p>
            <div className="pt-2 border-t border-slate-100">
              <span className="text-[11px] font-mono text-emerald-700 font-semibold">
                Authorization: Bearer &lt;token&gt;
              </span>
            </div>
          </div>

          {/* Card 4: MongoDB Atlas */}
          <div className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-xs hover:shadow-md transition-all space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-sky-50 border border-sky-100 flex items-center justify-center text-sky-600">
              <Database className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-900 text-lg">
              4. MongoDB Integration
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Connect to MongoDB Atlas or use the built-in embedded persistent fallback.
              Mongoose schemas enforce unique email indexing and clean timestamp records.
            </p>
            <div className="pt-2 border-t border-slate-100">
              <span className="text-[11px] font-mono text-sky-700 font-semibold">
                Mongoose ORM Schema Ready
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Workflow Diagram Banner */}
      <section className="rounded-3xl bg-slate-900 border border-slate-800 p-6 sm:p-10 text-white">
        <div className="max-w-3xl space-y-6">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-indigo-400" />
            <h3 className="text-lg sm:text-xl font-bold">
              Authentication Lifecycle & Request Flow
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-slate-800/80 border border-slate-700 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-indigo-400">Step 01</span>
                <LockKeyhole className="w-4 h-4 text-slate-400" />
              </div>
              <h4 className="font-semibold text-sm">Client Request</h4>
              <p className="text-xs text-slate-400">
                User submits registration or login credentials. Passwords are sent over
                secure HTTPS to <code className="text-slate-300">/api/auth/register</code>.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-800/80 border border-slate-700 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-violet-400">Step 02</span>
                <Cpu className="w-4 h-4 text-slate-400" />
              </div>
              <h4 className="font-semibold text-sm">Backend & Bcrypt</h4>
              <p className="text-xs text-slate-400">
                Express validates input, hashes the password with bcrypt (salt rounds
                = 10), and stores the record in MongoDB. A JWT is signed with the secret key.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-800/80 border border-slate-700 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-400">Step 03</span>
                <ShieldCheck className="w-4 h-4 text-slate-400" />
              </div>
              <h4 className="font-semibold text-sm">Protected Access</h4>
              <p className="text-xs text-slate-400">
                The client stores the JWT and attaches it to Authorization headers when
                accessing protected routes like <code className="text-slate-300">/api/auth/profile</code>.
              </p>
            </div>
          </div>

          <div className="pt-4 flex flex-wrap items-center justify-between gap-4 border-t border-slate-800">
            <p className="text-xs text-slate-400">
              Want to see real request payloads, JWT headers, and database counts in action?
            </p>
            <button
              onClick={() => setCurrentTab('apilab')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition-colors"
            >
              <Terminal className="w-4 h-4" />
              <span>Launch API & Token Lab</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
