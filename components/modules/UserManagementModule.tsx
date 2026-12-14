'use client';
import React, { useState } from 'react';
import { Users, Plus, Mail, MessageSquare, Key, Shield, Check, X, Copy } from 'lucide-react';

interface UserManagementProps {
  dbData: any;
  onUpdateDb: (newData: any) => void;
}

export default function UserManagementModule({ dbData, onUpdateDb }: UserManagementProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPhone, setNewUserPhone] = useState('');
  const [newUserRole, setNewUserRole] = useState('teacher');
  const [generatedCreds, setGeneratedCreds] = useState<{ email: string; pass: string; name: string; role: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const profiles = dbData?.profiles || [];

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    const randomPassword = `DM-${Math.floor(1000 + Math.random() * 9000)}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
    
    const newProfile = {
      id: `p-${Date.now()}`,
      full_name: newUserName,
      email: newUserEmail,
      phone: newUserPhone,
      role: newUserRole,
      created_at: new Date().toISOString().split('T')[0],
    };

    const updated = {
      ...dbData,
      profiles: [newProfile, ...profiles],
    };
    onUpdateDb(updated);

    setGeneratedCreds({
      email: newUserEmail,
      pass: randomPassword,
      name: newUserName,
      role: newUserRole,
    });
    setIsModalOpen(false);
    setNewUserName('');
    setNewUserEmail('');
    setNewUserPhone('');
  };

  const shareEmail = (creds: { email: string; pass: string; name: string; role: string }) => {
    const subject = encodeURIComponent('Your DigitalMinds School Management System Account');
    const body = encodeURIComponent(`Hello ${creds.name},\n\nYour DigitalMinds account has been created successfully as a ${creds.role.toUpperCase()}.\n\nLogin Credentials:\nEmail: ${creds.email}\nTemporary Password: ${creds.pass}\n\nPlease login at the DigitalMinds portal and update your password.\n\nBest regards,\nDigitalMinds Administration`);
    window.open(`mailto:${creds.email}?subject=${subject}&body=${body}`);
  };

  const shareWhatsApp = (creds: { email: string; pass: string; name: string; role: string }) => {
    const text = encodeURIComponent(`Hello ${creds.name}, your DigitalMinds ${creds.role.toUpperCase()} account is ready!\nEmail: ${creds.email}\nPassword: ${creds.pass}\nLogin at DigitalMinds Secondary School.`);
    window.open(`https://wa.me/?text=${text}`, '_blank');
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900">User Management & Credentials</h1>
          <p className="text-xs text-slate-500 font-medium">Create user accounts, auto-generate passwords, and share credentials via Email or WhatsApp</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-sky-600 hover:bg-sky-700 text-white font-bold px-4 py-2.5 rounded-xl text-xs flex items-center gap-2 shadow transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add New User
        </button>
      </div>

      {/* Newly Generated Credentials Alert Modal / Banner */}
      {generatedCreds && (
        <div className="bg-emerald-50 border-2 border-emerald-500 p-6 rounded-2xl shadow-md space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-emerald-600 text-white p-2.5 rounded-xl"><Key className="w-5 h-5" /></div>
              <div>
                <h3 className="text-sm font-black text-emerald-900">User Created & Password Generated Successfully!</h3>
                <p className="text-xs text-emerald-700">Credentials generated for {generatedCreds.name} ({generatedCreds.role})</p>
              </div>
            </div>
            <button onClick={() => setGeneratedCreds(null)} className="text-emerald-700 hover:text-emerald-900"><X className="w-5 h-5" /></button>
          </div>

          <div className="bg-white p-4 rounded-xl border border-emerald-200 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
            <div><span className="text-slate-400 font-sans block">Username / Email:</span> <span className="font-bold text-slate-900">{generatedCreds.email}</span></div>
            <div><span className="text-slate-400 font-sans block">Generated Password:</span> <span className="font-bold text-sky-700 text-sm">{generatedCreds.pass}</span></div>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <button
              onClick={() => shareEmail(generatedCreds)}
              className="bg-sky-600 hover:bg-sky-700 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-2 shadow transition-all cursor-pointer"
            >
              <Mail className="w-4 h-4" /> Share via Email
            </button>
            <button
              onClick={() => shareWhatsApp(generatedCreds)}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-2 shadow transition-all cursor-pointer"
            >
              <MessageSquare className="w-4 h-4" /> Share via WhatsApp
            </button>
            <button
              onClick={() => {
                navigator.clipboard.writeText(`Email: ${generatedCreds.email}\nPassword: ${generatedCreds.pass}`);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              }}
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-2 transition-all"
            >
              <Copy className="w-4 h-4" /> {copied ? 'Copied to Clipboard!' : 'Copy Credentials'}
            </button>
          </div>
        </div>
      )}

      {/* Users Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-200">
          <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">All System Users ({profiles.length})</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs font-bold uppercase tracking-wider">
                <th className="py-3.5 px-4">#</th>
                <th className="py-3.5 px-4">Full Name</th>
                <th className="py-3.5 px-4">Email</th>
                <th className="py-3.5 px-4">Role</th>
                <th className="py-3.5 px-4">Phone</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700">
              {profiles.map((p: any, idx: number) => (
                <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3.5 px-4 text-slate-400 font-bold">{idx + 1}</td>
                  <td className="py-3.5 px-4 font-bold text-slate-900">{p.full_name}</td>
                  <td className="py-3.5 px-4 text-sky-600">{p.email}</td>
                  <td className="py-3.5 px-4">
                    <span className="bg-sky-50 text-sky-700 font-bold px-2.5 py-1 rounded-full text-[10px] capitalize">
                      {p.role.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="py-3.5 px-4">{p.phone || '+260 970000000'}</td>
                  <td className="py-3.5 px-4 text-right space-x-2">
                    <button
                      onClick={() => setGeneratedCreds({ email: p.email, pass: 'DM-2026-SECURE', name: p.full_name, role: p.role })}
                      className="bg-sky-50 text-sky-700 hover:bg-sky-100 px-3 py-1 rounded-lg font-semibold transition-colors"
                    >
                      View Credentials
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add User Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden">
            <div className="bg-sky-700 p-6 text-white flex items-center justify-between">
              <h3 className="text-lg font-bold">Add New User & Generate Password</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-sky-200 hover:text-white"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleCreateUser} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-sky-600"
                  placeholder="e.g. Mr. Chileshe"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Email Address (Username)</label>
                <input
                  type="email"
                  required
                  value={newUserEmail}
                  onChange={(e) => setNewUserEmail(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-sky-600"
                  placeholder="user@digitalminds.edu.zm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number</label>
                <input
                  type="text"
                  value={newUserPhone}
                  onChange={(e) => setNewUserPhone(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-sky-600"
                  placeholder="+260 97..."
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Assign User Role</label>
                <select
                  value={newUserRole}
                  onChange={(e) => setNewUserRole(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-sky-600 capitalize"
                >
                  <option value="admin">System Administrator</option>
                  <option value="headteacher">Headteacher</option>
                  <option value="deputy_headteacher">Deputy Headteacher</option>
                  <option value="registrar">Registrar</option>
                  <option value="bursar">Bursar</option>
                  <option value="teacher">Teacher</option>
                  <option value="class_teacher">Class Teacher</option>
                  <option value="librarian">Librarian</option>
                  <option value="student">Student</option>
                  <option value="parent">Parent</option>
                </select>
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold hover:bg-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-sky-600 text-white rounded-xl text-xs font-bold hover:bg-sky-700 shadow-md"
                >
                  Create User & Generate Password
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
