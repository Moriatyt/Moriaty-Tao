import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import DashboardView from './components/DashboardView';
import ClassroomInput from './components/ClassroomInput';
import LightControl from './components/LightControl';
import DataQuery from './components/DataQuery';
import { ViewState } from './types';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewState>('dashboard');

  const renderContent = () => {
    switch (currentView) {
      case 'dashboard':
        return <DashboardView />;
      case 'setup':
        return <ClassroomInput />;
      case 'control':
        return <LightControl />;
      case 'logs':
        return <DataQuery />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className="flex h-screen w-full bg-slate-50 overflow-hidden">
      {/* Sidebar Navigation */}
      <aside className="h-full hidden md:block z-20">
        <Sidebar currentView={currentView} onChangeView={setCurrentView} />
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-full overflow-hidden relative">
        {/* Mobile Header (Only visible on small screens) */}
        <div className="md:hidden bg-slate-900 text-white p-4 flex justify-between items-center">
          <span className="font-bold">LumiClass</span>
          <select 
            className="bg-slate-800 text-sm p-1 rounded"
            value={currentView}
            onChange={(e) => setCurrentView(e.target.value as ViewState)}
          >
            <option value="dashboard">Dashboard</option>
            <option value="setup">Setup</option>
            <option value="control">Control</option>
            <option value="logs">Logs</option>
          </select>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          <div className="max-w-7xl mx-auto h-full">
            {renderContent()}
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;