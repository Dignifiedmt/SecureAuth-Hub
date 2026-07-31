import React from 'react';
import {
  ShieldCheck,
  LayoutDashboard,
  UserCheck,
  Terminal,
  LogOut,
  LogIn,
  UserPlus,
  Database,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface NavbarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  onOpenDbModal: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  setCurrentTab,
  onOpenDbModal,
}) => {
  const { user, isAuthenticated, logout, dbStatus } = useAuth();

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 bg-white/90 backdrop-blur-md shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setCurrentTab(isAuthenticated ? 'dashboard' : 'home')}
            className="flex items-center gap-2.5 text-slate-900 font-bold text-lg hover:opacity-90 transition-opacity focus:outline-hidden"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center text-white shadow-sm">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div className="flex flex-col text-left">
              <span className="tracking-tight leading-none text-slate-900 font-extrabold text-lg">
                SecureAuth <span className="text-indigo-600">Hub</span>
              </span>
              <span className="text-[10px] font-medium text-slate-500 uppercase tracking-wider mt-0.5">
                JWT & Bcrypt Suite
              </span>
            </div>
          </button>

          {/* Database Status Badge */}
          <button
            onClick={onOpenDbModal}
            className={`hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border transition-all ${
              dbStatus?.mode === 'mongodb'
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                : 'bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100'
            }`}
            title="Click to view database status or connect MongoDB Atlas URI"
          >
            <Database className="w-3.5 h-3.5" />
            <span>
              {dbStatus?.mode === 'mongodb' ? 'MongoDB Atlas' : 'Embedded DB'}
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse ml-0.5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <nav className="hidden md:flex items-center gap-1">
          <button
            onClick={() => setCurrentTab('home')}
            className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
              currentTab === 'home'
                ? 'bg-slate-100 text-slate-900 font-semibold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            Overview
          </button>

          {isAuthenticated && (
            <>
              <button
                onClick={() => setCurrentTab('dashboard')}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                  currentTab === 'dashboard'
                    ? 'bg-indigo-50 text-indigo-700 font-semibold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <LayoutDashboard className="w-4 h-4" />
                <span>Dashboard</span>
              </button>

              <button
                onClick={() => setCurrentTab('profile')}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                  currentTab === 'profile'
                    ? 'bg-indigo-50 text-indigo-700 font-semibold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <UserCheck className="w-4 h-4" />
                <span>Protected Profile</span>
              </button>
            </>
          )}

          <button
            onClick={() => setCurrentTab('apilab')}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
              currentTab === 'apilab'
                ? 'bg-violet-50 text-violet-700 font-semibold border border-violet-200/60'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <Terminal className="w-4 h-4 text-violet-600" />
            <span>API & Token Lab</span>
          </button>
        </nav>

        {/* Auth Actions */}
        <div className="flex items-center gap-3">
          {isAuthenticated ? (
            <div className="flex items-center gap-3">
              <button
                onClick={() => setCurrentTab('profile')}
                className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200/80 transition-colors"
              >
                <div className="w-7 h-7 rounded-full bg-indigo-600 text-white font-bold text-xs flex items-center justify-center">
                  {user?.fullName?.charAt(0).toUpperCase() || 'U'}
                </div>
                <span className="text-xs font-semibold text-slate-800 max-w-[120px] truncate">
                  {user?.fullName || 'User'}
                </span>
              </button>
              <button
                onClick={() => {
                  logout();
                  setCurrentTab('home');
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200/80 transition-colors"
                title="Logout"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentTab('login')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                  currentTab === 'login'
                    ? 'bg-slate-200 text-slate-900 font-semibold'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <LogIn className="w-4 h-4" />
                <span>Sign In</span>
              </button>
              <button
                onClick={() => setCurrentTab('register')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 shadow-xs transition-all"
              >
                <UserPlus className="w-4 h-4" />
                <span>Register</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile sub-nav bar */}
      <div className="md:hidden flex items-center justify-around border-t border-slate-100 bg-slate-50/80 px-2 py-1.5">
        <button
          onClick={() => setCurrentTab('home')}
          className={`px-3 py-1 rounded-md text-xs font-medium ${
            currentTab === 'home'
              ? 'bg-white shadow-xs text-indigo-600 font-semibold'
              : 'text-slate-600'
          }`}
        >
          Overview
        </button>

        {isAuthenticated ? (
          <>
            <button
              onClick={() => setCurrentTab('dashboard')}
              className={`px-3 py-1 rounded-md text-xs font-medium ${
                currentTab === 'dashboard'
                  ? 'bg-white shadow-xs text-indigo-600 font-semibold'
                  : 'text-slate-600'
              }`
            }
            >
              Dashboard
            </button>
            <button
              onClick={() => setCurrentTab('profile')}
              className={`px-3 py-1 rounded-md text-xs font-medium ${
                currentTab === 'profile'
                  ? 'bg-white shadow-xs text-indigo-600 font-semibold'
                  : 'text-slate-600'
              }`}
            >
              Profile
            </button>
          </>
        ) : (
          <button
            onClick={() => setCurrentTab('register')}
            className={`px-3 py-1 rounded-md text-xs font-medium ${
              currentTab === 'register'
                ? 'bg-white shadow-xs text-indigo-600 font-semibold'
                : 'text-slate-600'
            }`}
          >
            Register
          </button>
        )}

        <button
          onClick={() => setCurrentTab('apilab')}
          className={`px-3 py-1 rounded-md text-xs font-medium ${
            currentTab === 'apilab'
              ? 'bg-white shadow-xs text-violet-600 font-semibold'
              : 'text-slate-600'
          }`}
        >
          API Lab
        </button>
      </div>
    </header>
  );
};
