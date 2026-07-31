import React, { useState } from 'react';
import {
  Database,
  X,
  CheckCircle2,
  AlertTriangle,
  Server,
  RefreshCw,
  HardDrive,
  UserPlus,
  ArrowRight,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface DatabaseStatusModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateToLogin?: () => void;
}

export const DatabaseStatusModal: React.FC<DatabaseStatusModalProps> = ({
  isOpen,
  onClose,
  onNavigateToLogin,
}) => {
  const { dbStatus, refreshDbStatus, addNotification } = useAuth();
  const [mongoUri, setMongoUri] = useState<string>('');
  const [isConnecting, setIsConnecting] = useState<boolean>(false);
  const [isSeeding, setIsSeeding] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleTestMongo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mongoUri.trim()) {
      addNotification('error', 'Missing URI', 'Please paste a valid MongoDB Atlas URI.');
      return;
    }

    setIsConnecting(true);
    try {
      const res = await fetch('/api/auth/db-test', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ uri: mongoUri.trim() }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        addNotification(
          'success',
          'MongoDB Atlas Connected!',
          'Your Express server is now connected to MongoDB Atlas.'
        );
        await refreshDbStatus();
      } else {
        addNotification(
          'error',
          'Connection Failed',
          data.message || data.error || 'Could not connect to MongoDB Atlas.'
        );
      }
    } catch (err: any) {
      addNotification('error', 'Network Error', 'Could not reach server.');
    } finally {
      setIsConnecting(false);
    }
  };

  const handleSeedDemoUser = async () => {
    setIsSeeding(true);
    try {
      const res = await fetch('/api/auth/demo-seed', {
        method: 'POST',
      });
      const data = await res.json();
      if (res.ok && data.success) {
        addNotification(
          'success',
          'Demo Account Ready!',
          'Seeded alex.riviera@secureauth.com / SecurePass2026!'
        );
        await refreshDbStatus();
        if (onNavigateToLogin) {
          onNavigateToLogin();
          onClose();
        }
      } else {
        addNotification('error', 'Seeding Failed', data.error || 'Failed to seed account');
      }
    } catch (err) {
      addNotification('error', 'Network Error', 'Could not seed demo account.');
    } finally {
      setIsSeeding(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-indigo-100 text-indigo-700">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">
                Database & Storage Configuration
              </h3>
              <p className="text-xs text-slate-500">
                Mongoose ORM with automatic embedded database fallback
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 p-1 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
          {/* Current Status Card */}
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase text-slate-500 tracking-wider">
                Active Storage Driver
              </span>
              <button
                onClick={refreshDbStatus}
                className="text-xs text-indigo-600 hover:text-indigo-800 flex items-center gap-1 font-medium"
                title="Refresh database status"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Refresh</span>
              </button>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {dbStatus?.mode === 'mongodb' ? (
                  <div className="p-2.5 rounded-xl bg-emerald-100 text-emerald-700">
                    <Server className="w-6 h-6" />
                  </div>
                ) : (
                  <div className="p-2.5 rounded-xl bg-indigo-100 text-indigo-700">
                    <HardDrive className="w-6 h-6" />
                  </div>
                )}
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 text-base">
                      {dbStatus?.mode === 'mongodb'
                        ? 'MongoDB Atlas (Cloud Cluster)'
                        : 'Persistent Embedded DB'}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                        dbStatus?.connected
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      <CheckCircle2 className="w-3 h-3" />
                      Connected
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {dbStatus?.mode === 'mongodb'
                      ? 'Connected via Mongoose ORM over secure TLS'
                      : 'Zero-configuration persistent storage (.secureauth_db.json)'}
                  </p>
                </div>
              </div>
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200/80">
              <div className="bg-white rounded-lg p-3 border border-slate-200/60">
                <span className="text-[11px] font-semibold text-slate-500 uppercase">
                  Registered Accounts
                </span>
                <p className="text-xl font-extrabold text-slate-900 mt-0.5">
                  {dbStatus?.userCount ?? 0}
                </p>
              </div>
              <div className="bg-white rounded-lg p-3 border border-slate-200/60 flex flex-col justify-between">
                <span className="text-[11px] font-semibold text-slate-500 uppercase">
                  Quick Seed Test Account
                </span>
                <button
                  onClick={handleSeedDemoUser}
                  disabled={isSeeding}
                  className="mt-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-md bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs transition-colors disabled:opacity-50"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>{isSeeding ? 'Seeding...' : 'Seed & Test Login'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* MongoDB Atlas Connect Form */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-slate-900">
                Connect Custom MongoDB Atlas URI
              </span>
              <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 text-slate-600">
                Optional
              </span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Have your own MongoDB Atlas connection string? Paste it below to switch
              Mongoose from embedded fallback to your cloud database dynamically.
            </p>
            <form onSubmit={handleTestMongo} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  MongoDB URI
                </label>
                <input
                  type="password"
                  value={mongoUri}
                  onChange={(e) => setMongoUri(e.target.value)}
                  placeholder="mongodb+srv://user:pass@cluster0.mongodb.net/secureauth"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-mono text-slate-900 focus:ring-2 focus:ring-indigo-600 focus:border-transparent outline-hidden"
                />
              </div>
              <button
                type="submit"
                disabled={isConnecting}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition-colors disabled:opacity-60"
              >
                {isConnecting ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Database className="w-4 h-4 text-indigo-400" />
                )}
                <span>
                  {isConnecting ? 'Connecting to Atlas...' : 'Connect to MongoDB Atlas'}
                </span>
                <ArrowRight className="w-4 h-4 opacity-70" />
              </button>
            </form>
          </div>

          {/* Info Box */}
          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200/80 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-xs text-amber-900 space-y-1">
              <p className="font-semibold">Zero-Config Development Ready</p>
              <p className="opacity-90 leading-relaxed">
                Even without a MongoDB Atlas URI, SecureAuth Hub uses an embedded Mongoose-compatible JSON engine so you can register, log in, and test JWT authentication instantly.
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
