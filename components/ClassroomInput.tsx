import React, { useState } from 'react';
import { StorageService } from '../services/storageService';
import { PlusCircle, Save, CheckCircle, XCircle } from 'lucide-react';

const ClassroomInput: React.FC = () => {
  const [formData, setFormData] = useState({ id: '', count: '' });
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.id.trim() || !formData.count) {
      setMessage({ type: 'error', text: 'Please fill in all fields.' });
      return;
    }

    const count = parseInt(formData.count);
    if (isNaN(count) || count <= 0 || count > 100) {
      setMessage({ type: 'error', text: 'Please enter a valid number of lights (1-100).' });
      return;
    }

    const success = StorageService.addClassroom(formData.id.toUpperCase(), count);
    
    if (success) {
      setMessage({ type: 'success', text: `Classroom ${formData.id.toUpperCase()} created successfully with ${count} lights.` });
      setFormData({ id: '', count: '' });
    } else {
      setMessage({ type: 'error', text: 'A classroom with this ID already exists.' });
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <header className="mb-8">
        <h2 className="text-2xl font-bold text-slate-800">Classroom Registration</h2>
        <p className="text-slate-500">Configure new classroom layouts and lighting capacity.</p>
      </header>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Classroom Number / ID</label>
            <div className="relative">
              <input
                type="text"
                value={formData.id}
                onChange={(e) => setFormData({ ...formData, id: e.target.value })}
                placeholder="e.g. A-101"
                className="w-full pl-4 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
              />
            </div>
            <p className="text-xs text-slate-400 mt-2">Unique identifier for the room.</p>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Number of Lights</label>
            <input
              type="number"
              value={formData.count}
              onChange={(e) => setFormData({ ...formData, count: e.target.value })}
              placeholder="e.g. 12"
              min="1"
              max="100"
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
            />
            <p className="text-xs text-slate-400 mt-2">Total lighting units installed in the ceiling.</p>
          </div>

          {message && (
            <div className={`p-4 rounded-xl flex items-center gap-3 ${
              message.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-red-50 text-red-700 border border-red-100'
            }`}>
              {message.type === 'success' ? <CheckCircle className="w-5 h-5"/> : <XCircle className="w-5 h-5"/>}
              <span className="font-medium">{message.text}</span>
            </div>
          )}

          <div className="pt-4">
            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-xl flex items-center justify-center gap-2 transition-colors shadow-lg shadow-blue-600/20"
            >
              <Save className="w-5 h-5" />
              Save Configuration
            </button>
          </div>
        </form>
      </div>

      <div className="mt-8 bg-blue-50 p-6 rounded-xl border border-blue-100 flex items-start gap-4">
        <PlusCircle className="w-6 h-6 text-blue-600 flex-shrink-0 mt-1" />
        <div>
          <h4 className="font-semibold text-blue-900">System Note</h4>
          <p className="text-blue-700 text-sm mt-1">
            Once a classroom is added, you can control its lights in the "Light Control" tab. 
            Light status and positions are automatically initialized to "OFF" and "NORMAL".
          </p>
        </div>
      </div>
    </div>
  );
};

export default ClassroomInput;