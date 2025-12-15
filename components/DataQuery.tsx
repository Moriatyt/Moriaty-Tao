import React, { useState, useEffect } from 'react';
import { StorageService } from '../services/storageService';
import { LogRecord, Classroom } from '../types';
import { Search, Database, ArrowDownCircle, AlertOctagon, CheckCircle2 } from 'lucide-react';

const DataQuery: React.FC = () => {
  const [logs, setLogs] = useState<LogRecord[]>([]);
  const [searchId, setSearchId] = useState('');
  const [classrooms, setClassrooms] = useState<Classroom[]>([]);

  useEffect(() => {
    const allLogs = StorageService.getLogs();
    setLogs(allLogs);
    setClassrooms(StorageService.getAllClassrooms());
  }, []);

  const handleSearch = () => {
    const filtered = StorageService.getLogs(searchId.toUpperCase());
    setLogs(filtered);
  };

  const formatDate = (iso: string) => {
    return new Date(iso).toLocaleString();
  };

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-2xl font-bold text-slate-800">System Logs & Query</h2>
        <p className="text-slate-500">Historical records of lighting operations and maintenance.</p>
      </header>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            placeholder="Search by Classroom ID..."
            value={searchId}
            onChange={(e) => setSearchId(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
          />
        </div>
        <button
          onClick={handleSearch}
          className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
        >
          Query Data
        </button>
        <button
           onClick={() => { setSearchId(''); setLogs(StorageService.getLogs()); }}
           className="px-6 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 font-medium rounded-lg transition-colors"
        >
          Reset
        </button>
      </div>

      {/* Data Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-4 font-semibold text-slate-600">Timestamp</th>
                <th className="px-6 py-4 font-semibold text-slate-600">Classroom</th>
                <th className="px-6 py-4 font-semibold text-slate-600">Position</th>
                <th className="px-6 py-4 font-semibold text-slate-600">Action Type</th>
                <th className="px-6 py-4 font-semibold text-slate-600">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-400">
                    <div className="flex flex-col items-center gap-2">
                      <Database className="w-8 h-8 opacity-50" />
                      <span>No logs found matching your criteria.</span>
                    </div>
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 text-slate-500 font-mono text-xs">{formatDate(log.timestamp)}</td>
                    <td className="px-6 py-4 font-medium text-slate-800">{log.classroomId}</td>
                    <td className="px-6 py-4 text-slate-600">
                      {log.lightPosition === 0 ? 'ALL LIGHTS' : `Light #${log.lightPosition}`}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${
                        log.action === 'TURN_ON' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                        log.action === 'TURN_OFF' ? 'bg-slate-100 text-slate-600 border-slate-200' :
                        log.action === 'REPORT_BROKEN' ? 'bg-red-50 text-red-700 border-red-100' :
                        'bg-blue-50 text-blue-700 border-blue-100'
                      }`}>
                        {log.action.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                       {log.currentStatus === 'Normal' ? (
                         <div className="flex items-center gap-1 text-emerald-600 text-xs font-medium">
                           <CheckCircle2 className="w-3.5 h-3.5" /> Normal
                         </div>
                       ) : (
                        <div className="flex items-center gap-1 text-red-600 text-xs font-medium">
                          <AlertOctagon className="w-3.5 h-3.5" /> Damaged
                        </div>
                       )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      
      {/* Database Summary Footer */}
      <div className="flex justify-end text-xs text-slate-400">
        <p>Total Records: {logs.length} | Storage: Local Browser Storage</p>
      </div>
    </div>
  );
};

export default DataQuery;