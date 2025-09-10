import { useState, useEffect } from 'react';
import { Toaster } from 'react-hot-toast';
import { getAuthToken } from './lib/api';
import Navigation from './components/Navigation';
import Login from './components/Login';
import ContainerManagement from './components/ContainerManagement';
import UserManagement from './components/UserManagement';
import Reports from './components/Reports';
import Profile from './components/Profile';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState('containers');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = getAuthToken();
    setIsAuthenticated(!!token);
    setLoading(false);
  }, []);

  const handleLoginSuccess = () => {
    setIsAuthenticated(true);
    setActiveTab('containers');
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'containers':
        return <ContainerManagement />;
      case 'users':
        return <UserManagement />;
      case 'reports':
        return <Reports />;
      case 'profile':
        return <Profile />;
      default:
        return <ContainerManagement />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Login onLoginSuccess={handleLoginSuccess} />
        <Toaster position="top-right" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation activeTab={activeTab} onTabChange={setActiveTab} />
      <main className="max-w-7xl mx-auto">
        {renderContent()}
      </main>
      <Toaster position="top-right" />
    </div>
  );
}

export default App;
