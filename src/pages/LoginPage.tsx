import React, { useState } from 'react';
import {
  LogIn,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldAlert,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface LoginPageProps {
  onSuccess: () => void;
  onSwitchToRegister: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  onSuccess,
  onSwitchToRegister,
}) => {
  const { loginWithCredentials, addNotification } = useAuth();

  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isSeedingDemo, setIsSeedingDemo] = useState<boolean>(false);
  const [formError, setFormError] = useState<string>('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!email.trim() || !password) {
      setFormError('Please enter both your email address and password.');
      return;
    }

    setIsSubmitting(true);
    const result = await loginWithCredentials(email.trim(), password);
    setIsSubmitting(false);

    if (result.success) {
      onSuccess();
    } else {
      setFormError(result.error || 'Login failed');
    }
  };

  const handleQuickDemoFill = async () => {
    setIsSeedingDemo(true);
    try {
      const res = await fetch('/api/auth/demo-seed', {
        method: 'POST',
      });
      const data = await res.json();
      if (res.ok && data.success && data.credentials) {
        setEmail(data.credentials.email);
        setPassword(data.credentials.password);
        addNotification(
          'info',
          'Demo Account Ready',
          `Filled credentials for ${data.credentials.email}. Click Sign In to continue!`
        );
      } else {
        addNotification('error', 'Demo Fill Failed', 'Could not seed account.');
      }
    } catch (err) {
      addNotification('error', 'Network Error', 'Could not reach server.');
    } finally {
      setIsSeedingDemo(false);
    }
  };

  return (
    <div className="max-w-md mx-auto py-8">
      <div className="bg-white rounded-3xl shadow-xl border border-slate-200/80 p-6 sm:p-8 space-y-6">
        {/* Title Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 mx-auto">
            <LogIn className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900">Sign In</h2>
          <p className="text-xs text-slate-500">
            Enter your credentials or use the instant demo account to test JWT tokens.
          </p>
        </div>

        {/* Quick Demo Fill Card */}
        <div className="p-3.5 rounded-2xl bg-gradient-to-r from-indigo-50 to-violet-50 border border-indigo-200/80 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-indigo-900 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
              <span>Instant Test Credentials</span>
            </span>
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white text-indigo-700 border border-indigo-100">
              Zero Typing
            </span>
          </div>
          <p className="text-xs text-indigo-950/80 leading-relaxed">
            Click below to automatically seed and fill a test account with a valid
            bcrypt-hashed password.
          </p>
          <button
            type="button"
            onClick={handleQuickDemoFill}
            disabled={isSeedingDemo}
            className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-white hover:bg-indigo-50/80 text-indigo-700 font-bold text-xs border border-indigo-300 shadow-xs transition-colors disabled:opacity-60"
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>
              {isSeedingDemo ? 'Seeding Demo Account...' : 'Fill Demo Account Credentials'}
            </span>
          </button>
        </div>

        {/* Error Alert */}
        {formError && (
          <div
            className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-xs flex items-start gap-2.5"
            role="alert"
          >
            <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <div className="flex-1 font-medium">{formError}</div>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email */}
          <div>
            <label
              htmlFor="loginEmail"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
              <input
                id="loginEmail"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="elena@example.com"
                required
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-indigo-600 focus:border-transparent outline-hidden transition-all"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label
              htmlFor="loginPassword"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
              <input
                id="loginPassword"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
                className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-indigo-600 focus:border-transparent outline-hidden transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-3 text-slate-400 hover:text-slate-700 focus:outline-hidden"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full mt-2 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-md shadow-indigo-600/25 transition-all disabled:opacity-60"
          >
            {isSubmitting ? (
              <span className="inline-flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Verifying Credentials...</span>
              </span>
            ) : (
              <>
                <span>Sign In</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Switch to Register */}
        <div className="pt-4 border-t border-slate-200 text-center text-xs text-slate-600">
          Don&apos;t have an account yet?{' '}
          <button
            type="button"
            onClick={onSwitchToRegister}
            className="text-indigo-600 hover:text-indigo-800 font-semibold underline focus:outline-hidden"
          >
            Register here
          </button>
        </div>
      </div>
    </div>
  );
};
