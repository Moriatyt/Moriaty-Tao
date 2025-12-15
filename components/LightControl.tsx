import React, { useEffect, useState } from 'react';
import { StorageService } from '../services/storageService';
import { Classroom, Light, LightStatus } from '../types';
import { Lightbulb, Power, AlertCircle, Wrench } from 'lucide-react';

const LightControl: React.FC = () => {
  const [classrooms, setClassrooms] = useState<Classroom[]>([]);
  const [selectedClassroomId, setSelectedClassroomId] = useState<string>('');
  const [selectedClassroom, setSelectedClassroom] = useState<Classroom | null>(null);

  // Load initial data
  const refreshData = () => {
    const data = StorageService.getAllClassrooms();
    setClassrooms(data);
    if (selectedClassroomId) {
      const current = data.find(c => c.id === selectedClassroomId);
      setSelectedClassroom(current || null);
    }
  };

  useEffect(() => {
    refreshData();
  }, []);

  // Handle classroom selection
  useEffect(() => {
    if (selectedClassroomId) {
      refreshData();
    } else {
      setSelectedClassroom(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedClassroomId]);

  const handleToggleLight = (index: number, currentState: boolean, status: LightStatus) => {
    if (status === LightStatus.BROKEN) return; // Cannot turn on broken light
    if (!selectedClassroomId) return;
    
    StorageService.toggleLight(selectedClassroomId, index, !currentState);
    refreshData();
  };

  const handleReportStatus = (index: number, currentStatus: LightStatus, e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent toggling when clicking status button
    if (!selectedClassroomId) return;
    
    const newStatus = currentStatus === LightStatus.NORMAL ? LightStatus.BROKEN : LightStatus.NORMAL;
    StorageService.setLightStatus(selectedClassroomId, index, newStatus);
    refreshData();
  };

  const handleMasterSwitch = (state: boolean) => {
    if (!selectedClassroomId) return;
    StorageService.toggleAllLights(selectedClassroomId, state);
    refreshData();
  };

  return (
    <div className="space-y-6 h-full flex flex-col">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Light Control Panel</h2>
          <p className="text-slate-500">Select a classroom to manage lighting units.</p>
        </div>
        
        <div className="w-full sm:w-64">
          <label className="block text-xs font-semibold text-slate-500 uppercase mb-1 ml-1">Select Classroom</label>
          <select
            value={selectedClassroomId}
            onChange={(e) => setSelectedClassroomId(e.target.value)}
            className="w-full px-4 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-700 font-medium focus:ring-2 focus:ring-blue-500 outline-none"
          >
            <option value="">-- Choose Room --</option>
            {classrooms.map(c => (
              <option key={c.id} value={c.id}>{c.id} ({c.lightCount} Lights)</option>
            ))}
          </select>
        </div>
      </div>

      {!selectedClassroom ? (
         <div className="flex-1 flex flex-col items-center justify-center bg-slate-100 rounded-2xl border-2 border-dashed border-slate-300 min-h-[400px]">
           <Lightbulb className="w-16 h-16 text-slate-300 mb-4" />
           <p className="text-slate-500 font-medium">Please select a classroom above to load controls.</p>
         </div>
      ) : (
        <div className="flex-1 space-y-6">
          {/* Master Controls */}
          <div className="flex items-center gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
             <span className="font-semibold text-slate-700 mr-auto pl-2">Master Controls:</span>
             <button
               onClick={() => handleMasterSwitch(true)}
               className="flex items-center gap-2 px-5 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-lg font-medium transition-colors shadow-sm"
             >
               <Power className="w-4 h-4" /> Turn All ON
             </button>
             <button
               onClick={() => handleMasterSwitch(false)}
               className="flex items-center gap-2 px-5 py-2 bg-slate-700 hover:bg-slate-800 text-white rounded-lg font-medium transition-colors shadow-sm"
             >
               <Power className="w-4 h-4" /> Turn All OFF
             </button>
          </div>

          {/* Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {selectedClassroom.lights.map((light, idx) => (
              <LightUnit 
                key={light.id} 
                light={light} 
                index={idx} 
                onToggle={() => handleToggleLight(idx, light.isOn, light.status)}
                onStatusChange={(e) => handleReportStatus(idx, light.status, e)}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// Sub-component for individual light
const LightUnit: React.FC<{ 
  light: Light; 
  index: number; 
  onToggle: () => void;
  onStatusChange: (e: React.MouseEvent) => void;
}> = ({ light, index, onToggle, onStatusChange }) => {
  const isBroken = light.status === LightStatus.BROKEN;
  const isOn = light.isOn;

  return (
    <div 
      onClick={onToggle}
      className={`
        relative overflow-hidden rounded-xl border-2 p-4 cursor-pointer transition-all duration-300 group
        ${isBroken 
          ? 'bg-red-50 border-red-200' 
          : isOn 
            ? 'bg-amber-50 border-amber-400 shadow-[0_0_15px_rgba(251,191,36,0.4)]' 
            : 'bg-white border-slate-200 hover:border-blue-300'
        }
      `}
    >
      <div className="flex justify-between items-start mb-2">
        <span className="text-xs font-bold text-slate-400">POS {index + 1}</span>
        
        {/* Status Toggle Button */}
        <button
          onClick={onStatusChange}
          title={isBroken ? "Mark as Repaired" : "Report Broken"}
          className={`
            p-1.5 rounded-full transition-colors z-10
            ${isBroken ? 'bg-red-200 text-red-700 hover:bg-red-300' : 'bg-slate-100 text-slate-400 hover:bg-slate-200'}
          `}
        >
          {isBroken ? <Wrench className="w-3 h-3" /> : <AlertCircle className="w-3 h-3" />}
        </button>
      </div>

      <div className="flex flex-col items-center justify-center py-2">
        <Lightbulb 
          className={`
            w-12 h-12 transition-all duration-500
            ${isBroken ? 'text-red-400 opacity-50' : isOn ? 'text-amber-400 fill-amber-400 drop-shadow-lg' : 'text-slate-300'}
          `} 
        />
        <div className="mt-3 text-center">
          <span className={`
            inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide
            ${isBroken ? 'bg-red-100 text-red-600' : isOn ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-500'}
          `}>
            {isBroken ? 'FAULT' : isOn ? 'ON' : 'OFF'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default LightControl;