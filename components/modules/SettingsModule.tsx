'use client';
import React, { useState } from 'react';
import { Settings, User, Lock, Bell, CheckCircle, Database, Cpu, Key, Globe } from 'lucide-react';

export default function SettingsModule() {
  const [activeTab, setActiveTab] = useState<'profile' | 'supabase' | 'ai'>('profile');
  const [fullName, setFullName] = useState('Administrator');
  const [email, setEmail] = useState('admin@digitalminds.edu.zm');
  const [saved, setSaved] = useState(false);

  // Supabase & AI Config state
  const [supabaseUrl, setSupabaseUrl] = useState('https://xyzschoolzambia.supabase.co');
  const [supabaseAnonKey, setSupabaseAnonKey] = useState('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...');
  const [aiModel, setAiModel] = useState('gemini-3.5-flash');
  const [aiApiKey, setAiApiKey] = useState('************************');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <h1 className="text-2xl font-black text-slate-900">System Settings & Configurations</h1>
        <p className="text-xs text-slate-500 font-medium">Manage user profile, Supabase database parameters, and Google Gemini AI configurations.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Sidebar options */}
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 space-y-1">
          <button 
            onClick={() => setActiveTab('profile')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${activeTab === 'profile' ? 'bg-sky-50 text-sky-700' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            <User className="w-4 h-4" /> Profile Settings
          </button>
          <button 
            onClick={() => setActiveTab('supabase')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${activeTab === 'supabase' ? 'bg-sky-50 text-sky-700' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            <Database className="w-4 h-4" /> Supabase Database
          </button>
          <button 
            onClick={() => setActiveTab('ai')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${activeTab === 'ai' ? 'bg-sky-50 text-sky-700' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            <Cpu className="w-4 h-4" /> Google Gemini AI
          </button>
        </div>

        {/* Main form */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 md:col-span-2">
          {saved && (
            <div className="mb-4 bg-emerald-50 border border-emerald-200 text-emerald-800 p-3 rounded-xl text-xs font-bold flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-600" /> Configurations saved successfully!
            </div>
          )}

          {activeTab === 'profile' && (
            <form onSubmit={handleSave} className="space-y-4">
              <div className="flex items-center gap-4 pb-4 border-b border-slate-100">
                <div className="w-16 h-16 rounded-full bg-sky-100 flex items-center justify-center font-black text-sky-700 text-xl">
                  AD
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">System Administrator</h3>
                  <p className="text-xs text-slate-500">DigitalMinds Secondary School</p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-sky-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-sky-600"
                />
              </div>

              <div className="pt-4 flex justify-end">
                <button type="submit" className="bg-sky-600 hover:bg-sky-700 text-white font-bold px-6 py-3 rounded-xl text-xs shadow-md transition-all cursor-pointer">
                  Update Profile
                </button>
              </div>
            </form>
          )}

          {activeTab === 'supabase' && (
            <form onSubmit={handleSave} className="space-y-4">
              <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                <div className="bg-emerald-50 text-emerald-600 p-2.5 rounded-xl"><Database className="w-5 h-5" /></div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Supabase PostgreSQL Configuration</h3>
                  <p className="text-xs text-slate-500">Connected to Zambian School Supabase instance</p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Supabase Project URL</label>
                <div className="relative">
                  <Globe className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={supabaseUrl}
                    onChange={(e) => setSupabaseUrl(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-sky-600 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Supabase Anon / Public API Key</label>
                <div className="relative">
                  <Key className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    value={supabaseAnonKey}
                    onChange={(e) => setSupabaseAnonKey(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-sky-600 font-mono"
                  />
                </div>
              </div>

              <div className="pt-4 flex justify-end">
                <button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-6 py-3 rounded-xl text-xs shadow-md transition-all cursor-pointer">
                  Save Supabase Settings
                </button>
              </div>
            </form>
          )}

          {activeTab === 'ai' && (
            <form onSubmit={handleSave} className="space-y-4">
              <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                <div className="bg-purple-50 text-purple-600 p-2.5 rounded-xl"><Cpu className="w-5 h-5" /></div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Google Gemini AI Configuration</h3>
                  <p className="text-xs text-slate-500">Generative AI model settings for smart school reporting</p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Gemini Model Selector</label>
                <select
                  value={aiModel}
                  onChange={(e) => setAiModel(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-sky-600"
                >
                  <option value="gemini-3.5-flash">gemini-3.5-flash (Recommended)</option>
                  <option value="gemini-2.5-flash">gemini-2.5-flash</option>
                  <option value="gemini-pro">gemini-pro</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Gemini API Key (Server Secret)</label>
                <div className="relative">
                  <Key className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    value={aiApiKey}
                    onChange={(e) => setAiApiKey(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-sky-600 font-mono"
                  />
                </div>
                <p className="text-[11px] text-slate-400 mt-1">Injected automatically at runtime from AI Studio environment secrets.</p>
              </div>

              <div className="pt-4 flex justify-end">
                <button type="submit" className="bg-purple-600 hover:bg-purple-700 text-white font-bold px-6 py-3 rounded-xl text-xs shadow-md transition-all cursor-pointer">
                  Save AI Configuration
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
