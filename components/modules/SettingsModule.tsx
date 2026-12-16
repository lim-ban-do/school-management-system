'use client';
import React, { useState } from 'react';
import { User, CheckCircle, Database, Cpu, Image as ImageIcon, Upload, RotateCcw, RefreshCw, AlertTriangle } from 'lucide-react';
import SchoolLogo from '@/components/SchoolLogo';
import type { SchoolBranding } from '@/lib/db';
import { confirmAction, showError, showSuccess, showToast } from '@/lib/alerts';

interface SettingsModuleProps {
  dbData?: any;
  onUpdateDb?: (newData: any) => void;
  authToken?: string | null;
  dbMode?: 'supabase' | 'local';
  supabaseConfigured?: boolean;
}

export default function SettingsModule({
  dbData,
  onUpdateDb,
  authToken,
  dbMode = 'local',
  supabaseConfigured = false,
}: SettingsModuleProps) {
  const [activeTab, setActiveTab] = useState<'branding' | 'profile' | 'supabase' | 'ai'>('branding');
  const [fullName, setFullName] = useState('Administrator');
  const [email, setEmail] = useState('admin@school.edu.zm');
  const [saved, setSaved] = useState(false);
  const [testingDb, setTestingDb] = useState(false);
  const [syncingDb, setSyncingDb] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<{
    checked: boolean;
    connected: boolean;
    needsSchema: boolean;
    message: string;
  } | null>(null);

  const initialBranding: SchoolBranding = dbData?.branding || {
    schoolName: 'School Management System',
    logoDataUrl: '',
  };

  const [schoolName, setSchoolName] = useState(initialBranding.schoolName);
  const [logoDataUrl, setLogoDataUrl] = useState(initialBranding.logoDataUrl);
  const [aiModel, setAiModel] = useState('gemini-3.5-flash');

  const triggerSaved = (label = 'Configurations saved successfully!') => {
    setSaved(true);
    showSuccess('Settings Saved', label);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleSaveBranding = (e: React.FormEvent) => {
    e.preventDefault();
    if (dbData && onUpdateDb) {
      onUpdateDb({
        ...dbData,
        branding: {
          schoolName: schoolName.trim() || 'School Management System',
          logoDataUrl: logoDataUrl.trim(),
        },
      });
    }
    triggerSaved('School logo & branding updated.');
  };

  const handleLogoFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      setLogoDataUrl(result);
      showToast('Logo image loaded — click Save to apply');
    };
    reader.readAsDataURL(file);
  };

  const handleResetLogo = async () => {
    const ok = await confirmAction({
      title: 'Reset School Logo?',
      text: 'Revert the school crest back to the default placeholder logo?',
      confirmText: 'Reset Logo',
    });
    if (!ok) return;
    setLogoDataUrl('');
    if (dbData && onUpdateDb) {
      onUpdateDb({
        ...dbData,
        branding: {
          schoolName: schoolName.trim() || 'School Management System',
          logoDataUrl: '',
        },
      });
    }
    triggerSaved('Logo reset to default placeholder.');
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    triggerSaved();
  };

  const handleTestSupabase = async () => {
    if (!authToken) {
      showError('Session Required', 'Please sign in as Administrator to test the server database link.');
      return;
    }
    setTestingDb(true);
    try {
      const res = await fetch('/api/school', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ action: 'test' }),
      });
      const data = await res.json();
      setConnectionStatus({
        checked: true,
        connected: Boolean(data.connected && !data.needsSchema),
        needsSchema: Boolean(data.needsSchema),
        message: data.message || 'Checked connection.',
      });
      if (data.connected && !data.needsSchema) {
        showSuccess('Supabase Connected', data.message);
      } else {
        showError('Supabase Setup Needed', data.message);
      }
    } catch {
      showError('Connection Test Failed', 'Could not reach the server database endpoint.');
    } finally {
      setTestingDb(false);
    }
  };

  const handleSyncToSupabase = async () => {
    if (!authToken || !dbData) {
      showError('Session Required', 'Sign in as Administrator to push school records to Supabase.');
      return;
    }
    setSyncingDb(true);
    try {
      const res = await fetch('/api/school', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ db: dbData }),
      });
      const payload = await res.json();
      if (!res.ok || payload.error) {
        showError('Sync Failed', payload.error || 'Ensure /supabase/schema.sql has been run in Supabase.');
      } else {
        showSuccess('Synced to Supabase', 'All school records have been pushed to your Supabase PostgreSQL database.');
      }
    } catch {
      showError('Sync Failed', 'Network error while syncing to Supabase.');
    } finally {
      setSyncingDb(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <h1 className="text-2xl font-black text-slate-900">System Settings & Configurations</h1>
        <p className="text-xs text-slate-500 font-medium">
          Manage school logo branding, user profile, Supabase database parameters, and Google Gemini AI configurations.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Sidebar options */}
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 space-y-1 h-fit">
          <button
            onClick={() => setActiveTab('branding')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'branding' ? 'bg-sky-50 text-sky-700' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <ImageIcon className="w-4 h-4" /> School Logo & Branding
          </button>
          <button
            onClick={() => setActiveTab('profile')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'profile' ? 'bg-sky-50 text-sky-700' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <User className="w-4 h-4" /> Profile Settings
          </button>
          <button
            onClick={() => setActiveTab('supabase')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'supabase' ? 'bg-sky-50 text-sky-700' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Database className="w-4 h-4" /> Supabase Database
          </button>
          <button
            onClick={() => setActiveTab('ai')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'ai' ? 'bg-sky-50 text-sky-700' : 'text-slate-600 hover:bg-slate-50'
            }`}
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

          {activeTab === 'branding' && (
            <form onSubmit={handleSaveBranding} className="space-y-5">
              <div className="flex items-center gap-4 pb-4 border-b border-slate-100">
                <div className="p-2 bg-slate-50 rounded-xl border border-slate-200">
                  <SchoolLogo logoUrl={logoDataUrl} schoolName={schoolName} size="lg" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Replaceable School Logo & Title</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Upload a custom school crest or paste a logo URL. This updates the login page, footer, and navigation sidebar.
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">System Title</label>
                <input
                  type="text"
                  value={schoolName}
                  onChange={(e) => setSchoolName(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-sky-600"
                  placeholder="School Management System"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Upload New Logo Image</label>
                <div className="flex items-center gap-3 flex-wrap">
                  <label className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold cursor-pointer transition-colors">
                    <Upload className="w-4 h-4" /> Choose Image File
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleLogoFileUpload}
                      className="hidden"
                    />
                  </label>
                  {logoDataUrl && (
                    <button
                      type="button"
                      onClick={handleResetLogo}
                      className="inline-flex items-center gap-1.5 px-3 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl text-xs font-bold cursor-pointer transition-colors"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Reset to Placeholder
                    </button>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Or Paste Logo Image URL</label>
                <input
                  type="text"
                  value={logoDataUrl}
                  onChange={(e) => setLogoDataUrl(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-sky-600"
                  placeholder="https://example.com/school-logo.png"
                />
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  className="bg-sky-600 hover:bg-sky-700 text-white font-bold px-6 py-3 rounded-xl text-xs shadow-md transition-all cursor-pointer"
                >
                  Save Branding & Logo
                </button>
              </div>
            </form>
          )}

          {activeTab === 'profile' && (
            <form onSubmit={handleSave} className="space-y-4">
              <div className="flex items-center gap-4 pb-4 border-b border-slate-100">
                <div className="w-16 h-16 rounded-full bg-sky-100 flex items-center justify-center font-black text-sky-700 text-xl">
                  AD
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">System Administrator</h3>
                  <p className="text-xs text-slate-500">{schoolName}</p>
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
            <div className="space-y-5">
              <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                <div className="bg-emerald-50 text-emerald-600 p-2.5 rounded-xl"><Database className="w-5 h-5" /></div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Supabase PostgreSQL Connection (Vercel Server)</h3>
                  <p className="text-xs text-slate-500">
                    Credentials are stored securely as server environment variables on Vercel — never exposed in the browser.
                  </p>
                </div>
              </div>

              <div
                className={`p-4 rounded-xl border text-xs flex items-start gap-3 ${
                  (supabaseConfigured || dbMode === 'supabase') && !connectionStatus?.needsSchema
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-amber-50 border-amber-200 text-amber-900'
                }`}
              >
                {(supabaseConfigured || dbMode === 'supabase') && !connectionStatus?.needsSchema ? (
                  <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                )}
                <div className="space-y-1">
                  <div className="font-bold">
                    {connectionStatus?.needsSchema
                      ? 'Supabase Connected — Run supabase/schema.sql to Create App State Table'
                      : supabaseConfigured || dbMode === 'supabase'
                        ? 'Supabase Server Link Active'
                        : 'Running in Local Fallback Mode'}
                  </div>
                  <p className="leading-relaxed">
                    {connectionStatus?.message ||
                      (supabaseConfigured
                        ? 'Your server is configured with SUPABASE_URL and your Supabase secret key.'
                        : 'Set SUPABASE_URL and SUPABASE_SECRET_KEY (or SUPABASE_SERVICE_ROLE_KEY) in Vercel → Project Settings → Environment Variables, then redeploy.')}
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs text-slate-700">
                <div className="font-bold text-slate-900">Quick Vercel + Supabase Link Checklist</div>
                <ol className="list-decimal list-inside space-y-1 text-slate-600">
                  <li>Open your Supabase Dashboard → <strong>SQL Editor</strong> and run <code className="px-1.5 py-0.5 bg-white border border-slate-200 rounded font-mono text-[11px]">supabase/schema.sql</code>.</li>
                  <li>In Supabase → <strong>Project Settings → API Keys</strong>, copy your <strong>Project URL</strong> and <strong>Secret key</strong> (<code className="px-1.5 py-0.5 bg-white border border-slate-200 rounded font-mono text-[11px]">sb_secret_...</code> or legacy <code className="px-1.5 py-0.5 bg-white border border-slate-200 rounded font-mono text-[11px]">service_role</code>).</li>
                  <li>In Vercel → <strong>Settings → Environment Variables</strong>, add <code className="px-1.5 py-0.5 bg-white border border-slate-200 rounded font-mono text-[11px]">SUPABASE_URL</code> and <code className="px-1.5 py-0.5 bg-white border border-slate-200 rounded font-mono text-[11px]">SUPABASE_SECRET_KEY</code>, then redeploy.</li>
                </ol>
              </div>

              <div className="pt-2 flex flex-wrap justify-end gap-3">
                <button
                  type="button"
                  onClick={handleTestSupabase}
                  disabled={testingDb}
                  className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-xl text-xs transition-all cursor-pointer flex items-center gap-2"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${testingDb ? 'animate-spin' : ''}`} />
                  <span>{testingDb ? 'Testing...' : 'Test Connection'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleSyncToSupabase}
                  disabled={syncingDb}
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs shadow-md transition-all cursor-pointer flex items-center gap-2"
                >
                  <Database className="w-3.5 h-3.5" />
                  <span>{syncingDb ? 'Syncing...' : 'Sync Data to Supabase'}</span>
                </button>
              </div>
            </div>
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

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600">
                Server secret <code className="px-1.5 py-0.5 bg-white border border-slate-200 rounded font-mono text-[11px]">GEMINI_API_KEY</code> is managed exclusively via environment variables on the server.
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
