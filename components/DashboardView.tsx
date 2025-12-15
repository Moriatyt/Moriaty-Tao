import React, { useEffect, useState } from 'react';
import { StorageService } from '../services/storageService';
import { Classroom, LightStatus } from '../types';
import { Building2, Lightbulb, AlertTriangle, Activity } from 'lucide-react';

const DashboardView: React.FC = () => {
  const [stats, setStats] = useState({
    totalClassrooms: 0,
    totalLights: 0,
    activeLights: 0,
    brokenLights: 0,
  });

  useEffect(() => {
    const classrooms = StorageService.getAllClassrooms();
    let totalL = 0;
    let activeL = 0;
    let brokenL = 0;

    classrooms.forEach(c => {
      c.lights.forEach(l => {
        totalL++;
        if (l.isOn) activeL++;
        if (l.status === LightStatus.BROKEN) brokenL++;
      });
    });

    setStats({
      totalClassrooms: classrooms.length,
      totalLights: totalL,
      activeLights: activeL,
      brokenLights: brokenL,
    });
  }, []);

  const StatCard = ({ label, value, icon: Icon, color, bg }: any) => (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-slate-500 mb-1">{label}</p>
        <h3 className="text-3xl font-bold text-slate-800">{value}</h3>
      </div>
      <div className={`p-4 rounded-xl ${bg}`}>
        <Icon className={`w-8 h-8 ${color}`} />
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-2xl font-bold text-slate-800">System Overview</h2>
        <p className="text-slate-500">Real-time monitoring of campus lighting infrastructure.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          label="Total Classrooms" 
          value={stats.totalClassrooms} 
          icon={Building2} 
          color="text-blue-600" 
          bg="bg-blue-50" 
        />
        <StatCard 
          label="Total Lights Installed" 
          value={stats.totalLights} 
          icon={Lightbulb} 
          color="text-amber-600" 
          bg="bg-amber-50" 
        />
        <StatCard 
          label="Currently Active" 
          value={stats.activeLights} 
          icon={Activity} 
          color="text-emerald-600" 
          bg="bg-emerald-50" 
        />
        <StatCard 
          label="Maintenance Required" 
          value={stats.brokenLights} 
          icon={AlertTriangle} 
          color="text-red-600" 
          bg="bg-red-50" 
        />
      </div>

      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-8 text-white relative overflow-hidden">
        <div className="relative z-10">
          <h3 className="text-xl font-bold mb-2">Energy Efficiency Tip</h3>
          <p className="text-blue-100 max-w-xl">
            Ensure classrooms are turned off after 8:00 PM. Automated scheduling is coming in the next update.
            Check the "Data & Query" tab to identify classrooms with high usage patterns.
          </p>
        </div>
        <Lightbulb className="absolute -right-6 -bottom-6 w-48 h-48 text-white/10 rotate-12" />
      </div>
    </div>
  );
};

export default DashboardView;