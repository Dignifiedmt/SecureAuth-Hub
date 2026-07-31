import React from 'react';
import {
  ShieldCheck,
  Lock,
  Database,
  KeyRound,
  FileCode2,
  Terminal,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface FooterProps {
  onOpenDbModal: () => void;
  setCurrentTab: (tab: string) => void;
}

export const Footer: React.FC<FooterProps> = ({
  onOpenDbModal,
  setCurrentTab,
}) => {
  const { dbStatus } = useAuth();

  return (
    <footer className="border-t border-slate-200 bg-slate-900 text-slate-400 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand & Overview */}
          <div className="md:col-span-1 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <span className="text-white font-bold text-lg">
                SecureAuth <span className="text-indigo-400">Hub</span>
              </span>
            </div>
            <p className="text-xs leading-relaxed text-slate-400">
              Modern full-stack authentication platform demonstrating JWT access
              tokens, bcrypt password hashing, RESTful Express APIs, and clean
              database storage.
            </p>
          </div>

          {/* Security Features */}
          <div className="space-y-2">
            <h4 className="text-xs font-semibold text-white uppercase tracking-wider">
              Security Specifications
            </h4>
            <ul className="space-y-1.5 text-xs text-slate-400">
              <li className="flex items-center gap-2">
                <Lock className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                <span>Bcrypt Password Hashing (10 rounds)</span>
              </li>
              <li className="flex items-center gap-2">
                <KeyRound className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                <span>Stateless JWT Bearer Authentication</span>
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                <span>Protected Express Middleware routes</span>
              </li>
              <li className="flex items-center gap-2">
                <FileCode2 className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                <span>Input sanitization & error masks</span>
              </li>
            </ul>
          </div>

          {/* Quick Navigation */}
          <div className="space-y-2">
            <h4 className="text-xs font-semibold text-white uppercase tracking-wider">
              Navigation & Testing
            </h4>
            <ul className="space-y-1.5 text-xs">
              <li>
                <button
                  onClick={() => setCurrentTab('home')}
                  className="hover:text-white transition-colors"
                >
                  Architecture Overview
                </button>
              </li>
              <li>
                <button
                  onClick={() => setCurrentTab('apilab')}
                  className="hover:text-white transition-colors flex items-center gap-1.5 text-indigo-300"
                >
                  <Terminal className="w-3.5 h-3.5" />
                  <span>API & Token Inspector Lab</span>
                </button>
              </li>
              <li>
                <button
                  onClick={onOpenDbModal}
                  className="hover:text-white transition-colors flex items-center gap-1.5"
                >
                  <Database className="w-3.5 h-3.5" />
                  <span>Database Connection Status</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Tech Stack */}
          <div className="space-y-2">
            <h4 className="text-xs font-semibold text-white uppercase tracking-wider">
              Tech Stack
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {[
                'React 19',
                'Tailwind CSS',
                'TypeScript',
                'Node.js',
                'Express.js',
                'Mongoose / Mongo',
                'bcryptjs',
                'JWT Bearer',
              ].map((tag) => (
                <span
                  key={tag}
                  className="px-2 py-0.5 text-[11px] font-medium rounded-md bg-slate-800 text-slate-300 border border-slate-700/80"
                >
                  {tag}
                </span>
              ))}
            </div>
            <div className="pt-2">
              <button
                onClick={onOpenDbModal}
                className="w-full text-left px-3 py-2 rounded-lg bg-slate-800/80 hover:bg-slate-800 border border-slate-700 flex items-center justify-between transition-colors"
              >
                <div className="flex items-center gap-2">
                  <Database className="w-4 h-4 text-indigo-400" />
                  <span className="text-xs font-medium text-slate-200">
                    Storage: {dbStatus?.mode === 'mongodb' ? 'MongoDB Atlas' : 'Embedded DB'}
                  </span>
                </div>
                <span className="text-[10px] text-indigo-400 font-semibold uppercase">
                  Configure
                </span>
              </button>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500">
          <p>© {new Date().getFullYear()} SecureAuth Hub — Full-Stack Security Architecture.</p>
          <div className="flex items-center gap-4 mt-2 sm:mt-0">
            <span>Powered by Express.js + Mongoose + React</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
