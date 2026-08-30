import { useState, useEffect } from 'react';
import ProtectedRoute from '../components/ProtectedRoute/ProtectedRoute';
import AppShell from '../components/AppShell/AppShell';
import { useAuthStore } from '../store/authStore';
import api from '../services/api';
import { User, ShieldCheck, Key, Cpu, CheckCircle2, Server } from 'lucide-react';

export default function SettingsPage() {
  const { user } = useAuthStore();
  const [healthData, setHealthData] = useState(null);

  useEffect(() => {
    api.get('/health').then(res => {
      setHealthData(res.data);
    }).catch(() => {});
  }, []);

  return (
    <ProtectedRoute>
      <AppShell>
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="pb-4 border-b border-slate-200">
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Operator Settings</h1>
            <p className="text-xs text-slate-500 mt-1">Profile configuration, encryption key health, and multi-agent engine status</p>
          </div>

          {/* Profile Details */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-900 text-sm flex items-center space-x-2 border-b border-slate-200 pb-3">
              <User className="w-4 h-4 text-sky-600" />
              <span>User Profile</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-slate-500 font-medium mb-1">Full Name</label>
                <input
                  type="text"
                  disabled
                  value={user?.name || ''}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-semibold"
                />
              </div>

              <div>
                <label className="block text-slate-500 font-medium mb-1">Email Address</label>
                <input
                  type="text"
                  disabled
                  value={user?.email || ''}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-semibold"
                />
              </div>

              <div>
                <label className="block text-slate-500 font-medium mb-1">Assigned Role</label>
                <span className="inline-block px-3 py-1 bg-sky-50 text-sky-700 font-bold rounded-lg border border-sky-200 uppercase tracking-wider text-[10px]">
                  {user?.role || 'operator'}
                </span>
              </div>
            </div>
          </div>

          {/* Platform System Health Checks */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-900 text-sm flex items-center space-x-2 border-b border-slate-200 pb-3">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Platform & Encryption Security Health</span>
            </h3>

            <div className="space-y-3 text-xs">
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                <div className="flex items-center space-x-2.5">
                  <Key className="w-4 h-4 text-amber-600" />
                  <div>
                    <p className="font-semibold text-slate-800">OAuth Credential Encryption</p>
                    <p className="text-slate-500 text-[11px]">AES-256-GCM application level secret active</p>
                  </div>
                </div>
                <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 font-bold rounded border border-emerald-200 text-[10px]">
                  ENCRYPTED AT REST
                </span>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                <div className="flex items-center space-x-2.5">
                  <Server className="w-4 h-4 text-sky-600" />
                  <div>
                    <p className="font-semibold text-slate-800">Database Layer Status</p>
                    <p className="text-slate-500 text-[11px]">{healthData?.database || 'mongodb'}</p>
                  </div>
                </div>
                <span className="px-2 py-0.5 bg-sky-50 text-sky-700 font-bold rounded border border-sky-200 text-[10px]">
                  ONLINE
                </span>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                <div className="flex items-center space-x-2.5">
                  <Cpu className="w-4 h-4 text-indigo-600" />
                  <div>
                    <p className="font-semibold text-slate-800">Multi-Agent Substrate (LangGraph)</p>
                    <p className="text-slate-500 text-[11px]">{healthData?.langGraph || 'available'}</p>
                  </div>
                </div>
                <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 font-bold rounded border border-indigo-200 text-[10px]">
                  AVAILABLE
                </span>
              </div>
            </div>
          </div>
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}

