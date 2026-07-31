import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { NotificationToast } from './components/NotificationToast';
import { DatabaseStatusModal } from './components/DatabaseStatusModal';

import { LandingPage } from './pages/LandingPage';
import { RegisterPage } from './pages/RegisterPage';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { ProfilePage } from './pages/ProfilePage';
import { ApiLabPage } from './pages/ApiLabPage';

const MainContent: React.FC = () => {
  const { isAuthenticated, notifications, dismissNotification } = useAuth();
  const [currentTab, setCurrentTab] = useState<string>('home');
  const [isDbModalOpen, setIsDbModalOpen] = useState<boolean>(false);

  const renderActivePage = () => {
    switch (currentTab) {
      case 'home':
        return <LandingPage setCurrentTab={setCurrentTab} />;
      case 'register':
        return (
          <RegisterPage
            onSuccess={() => setCurrentTab('dashboard')}
            onSwitchToLogin={() => setCurrentTab('login')}
          />
        );
      case 'login':
        return (
          <LoginPage
            onSuccess={() => setCurrentTab('dashboard')}
            onSwitchToRegister={() => setCurrentTab('register')}
          />
        );
      case 'dashboard':
        return (
          <DashboardPage
            setCurrentTab={setCurrentTab}
            onOpenDbModal={() => setIsDbModalOpen(true)}
          />
        );
      case 'profile':
        return <ProfilePage setCurrentTab={setCurrentTab} />;
      case 'apilab':
        return <ApiLabPage />;
      default:
        return <LandingPage setCurrentTab={setCurrentTab} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50/60 text-slate-900 font-sans antialiased">
      {/* Navbar */}
      <Navbar
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        onOpenDbModal={() => setIsDbModalOpen(true)}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {renderActivePage()}
      </main>

      {/* Database & Storage Modal */}
      <DatabaseStatusModal
        isOpen={isDbModalOpen}
        onClose={() => setIsDbModalOpen(false)}
        onNavigateToLogin={() => setCurrentTab('login')}
      />

      {/* Notification Toast Suite */}
      <NotificationToast
        notifications={notifications}
        onDismiss={dismissNotification}
      />

      {/* Footer */}
      <Footer
        onOpenDbModal={() => setIsDbModalOpen(true)}
        setCurrentTab={setCurrentTab}
      />
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <MainContent />
    </AuthProvider>
  );
}
