import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Sidebar } from '@/components/layout/Sidebar';
import { Dashboard } from '@/components/dashboard/Dashboard';
import { RoomsView } from '@/components/views/RoomsView';
import { StudentsView } from '@/components/views/StudentsView';
import { ReportsView } from '@/components/views/ReportsView';
import { HistoryView } from '@/components/views/HistoryView';
import { OccupancyView } from '@/components/views/OccupancyView';
import UserManagementView from '@/components/users/UserManagementView';
import { CleaningPdfView } from '@/components/cleaning/CleaningPdfView';

export default function DashboardPage() {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('occupancy');

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/');
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    // Set default tab based on role
    if (user?.role === 'CONTABILIDADE') {
      setActiveTab('payments');
    } else {
      setActiveTab('occupancy');
    }
  }, [user?.role]);

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'occupancy':
        return <OccupancyView />;
      case 'rooms':
        return <RoomsView />;
      case 'students':
      case 'checkin':
        return <StudentsView />;
      case 'reports':
        return <ReportsView />;
      case 'history':
        return <HistoryView />;
      case 'payments':
        return <OccupancyView />;
      case 'users':
        return <UserManagementView />;
      case 'cleaning':
        return <CleaningPdfView />;
      default:
        return <OccupancyView />;
    }
  };

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />
      <main className="flex-1 overflow-auto">
        <div className="p-6 lg:p-8">
          {renderContent()}
        </div>
      </main>
    </div>
  );
}
