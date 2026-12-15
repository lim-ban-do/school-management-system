'use client';
import React, { useState } from 'react';
import { Plus, Mail, MessageSquare, Key, X, Copy, Search, Power, Check, Printer, Download } from 'lucide-react';
import { downloadCsv, triggerPrint } from '@/lib/exportUtils';
import { confirmAction, showSuccess, showToast } from '@/lib/alerts';

interface UserManagementProps {
  dbData: any;
  onUpdateDb: (newData: any) => void;
}

export default function UserManagementModule({ dbData, onUpdateDb }: UserManagementProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPhone, setNewUserPhone] = useState('');
  const [newUserRole, setNewUserRole] = useState('teacher');
  const [generatedCreds, setGeneratedCreds] = useState<{ id?: string; email: string; pass: string; name: string; role: string; encrypted?: boolean } | null>(null);
  const [copied, setCopied] = useState(false);

  const profiles = dbData?.profiles || [];

  const filteredProfiles = profiles.filter((p: any) => {
    const matchesSearch =
      `${p.full_name} ${p.email} ${p.role}`.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = roleFilter === 'all' || p.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    const randomPassword = `DM-${Math.floor(1000 + Math.random() * 9000)}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

    const newProfile = {
      id: `p-${Date.now()}`,
      full_name: newUserName,
      email: newUserEmail,
      phone: newUserPhone || '+260 970000000',
      role: newUserRole,
      password: randomPassword,
      is_active: true,
      created_at: new Date().toISOString().split('T')[0],
    };

    onUpdateDb({
      ...dbData,
      profiles: [newProfile, ...profiles],
    });

    setGeneratedCreds({
      email: newUserEmail,
      pass: randomPassword,
      name: newUserName,
      role: newUserRole,
    });
    showSuccess('User Account Created', `Password generated for ${newUserName}: ${randomPassword}`);
    setIsModalOpen(false);
    setNewUserName('');
    setNewUserEmail('');
    setNewUserPhone('');
  };

  const handleToggleActive = async (profile: any) => {
    const currentlyActive = profile.is_active !== false;
    const ok = await confirmAction({
      title: currentlyActive ? 'Deactivate User?' : 'Activate User?',
      text: currentlyActive
        ? `${profile.full_name} will no longer be able to sign in until reactivated.`
        : `Restore sign-in access for ${profile.full_name}?`,
      confirmText: currentlyActive ? 'Deactivate' : 'Activate',
      confirmColor: currentlyActive ? '#dc2626' : '#059669',
    });
    if (!ok) return;
    const updatedProfiles = profiles.map((p: any) =>
      p.id === profile.id ? { ...p, is_active: !currentlyActive } : p
    );
    onUpdateDb({ ...dbData, profiles: updatedProfiles });
    showToast(`${profile.full_name} ${currentlyActive ? 'deactivated' : 'activated'}`);
  };

  const handleViewCredentials = (p: any) => {
    if (p.password) {
      setGeneratedCreds({ id: p.id, email: p.email, pass: p.password, name: p.full_name, role: p.role, encrypted: false });
    } else {
      setGeneratedCreds({
        id: p.id,
        email: p.email,
        pass: 'Encrypted in database — click Generate New Password below to reset',
        name: p.full_name,
        role: p.role,
        encrypted: true,
      });
    }
  };

  const handleResetPassword = async (profileId: string) => {
    const target = profiles.find((p: any) => p.id === profileId);
    if (!target) return;
    const ok = await confirmAction({
      title: 'Generate New Password?',
      text: `Create a fresh login password for ${target.full_name}? Their old password will stop working immediately.`,
      confirmText: 'Generate Password',
    });
    if (!ok) return;
    const newPass = `DM-${Math.floor(1000 + Math.random() * 9000)}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
    const updatedProfiles = profiles.map((p: any) =>
      p.id === profileId ? { ...p, password: newPass } : p
    );
    onUpdateDb({ ...dbData, profiles: updatedProfiles });
    setGeneratedCreds({
      id: target.id,
      email: target.email,
      pass: newPass,
      name: target.full_name,
      role: target.role,
      encrypted: false,
    });
    showSuccess('Password Reset', `New password generated for ${target.full_name}: ${newPass}`);
  };

  const shareEmail = (creds: { email: string; pass: string; name: string; role: string }) => {
    const subject = encodeURIComponent('Your School Management System Account');
    const body = encodeURIComponent(
      `Hello ${creds.name},\n\nYour account has been created as ${creds.role.replace('_', ' ').toUpperCase()}.\n\nLogin Credentials:\nEmail: ${creds.email}\nPassword: ${creds.pass}\n\nPlease sign in and update your password.\n\nBest regards,\nSchool Administration`
    );
    window.location.href = `mailto:${creds.email}?subject=${subject}&body=${body}`;
  };

  const shareWhatsApp = (creds: { email: string; pass: string; name: string; role: string }) => {
    const text = encodeURIComponent(
      `Hello ${creds.name}, your School Management System (${creds.role.replace('_', ' ').toUpperCase()}) account is ready!\nUsername/Email: ${creds.email}\nPassword: ${creds.pass}`
    );
    window.open(`https://wa.me/?text=${text}`, '_blank', 'noopener,noreferrer');
  };

  const handleExportUsers = () => {
    downloadCsv(
      'system-users.csv',
      ['#', 'Full Name', 'Email', 'Role', 'Status', 'Created'],
      filteredProfiles.map((p: any, idx: number) => [
        idx + 1,
        p.full_name,
        p.email,
        p.role,
        p.is_active !== false ? 'Active' : 'Deactivated',
        p.created_at || '',
      ])
    );
    showToast('System users CSV downloaded');
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="bg-white p-6 rounded-2xl shadow-xs border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4 print-card">
        <div>
          <h1 className="text-2xl font-black text-slate-900">User Management &amp; Credentials</h1>
          <p className="text-xs text-slate-500 font-medium">
            Create user accounts, auto-generate passwords, and share credentials via Email or WhatsApp
          </p>
        </div>
        <div className="flex items-center gap-2 no-print">
          <button
            type="button"
            onClick={handleExportUsers}
            title="Export Users CSV"
            aria-label="Export Users CSV"
            className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => triggerPrint()}
            title="Print Users List"
            aria-label="Print Users List"
            className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            title="Add New User"
            aria-label="Add New User"
            className="bg-[#0284c7] hover:bg-[#0369a1] text-white font-bold p-2.5 rounded-xl flex items-center gap-2 shadow-xs transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Newly Generated / Viewed Credentials Panel */}
      {generatedCreds && (
        <div className="bg-emerald-50 border border-emerald-500 p-6 rounded-2xl shadow-md space-y-4 print-card">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-emerald-600 text-white p-2.5 rounded-xl"><Key className="w-5 h-5" /></div>
              <div>
                <h3 className="text-sm font-black text-emerald-900">User Login Credentials</h3>
                <p className="text-xs text-emerald-700">
                  Account for {generatedCreds.name} ({generatedCreds.role.replace('_', ' ')})
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setGeneratedCreds(null)}
              title="Close Credentials"
              aria-label="Close Credentials"
              className="text-emerald-700 hover:text-emerald-900 cursor-pointer no-print"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="bg-white p-4 rounded-xl border border-emerald-200 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
            <div>
              <span className="text-slate-400 font-sans block">Username / Email:</span>
              <span className="font-bold text-slate-900">{generatedCreds.email}</span>
            </div>
            <div>
              <span className="text-slate-400 font-sans block">Generated Password:</span>
              <span className="font-bold text-[#0284c7] text-sm">{generatedCreds.pass}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap no-print">
            {generatedCreds.id && (
              <button
                type="button"
                onClick={() => handleResetPassword(generatedCreds.id!)}
                className="bg-amber-600 hover:bg-amber-700 text-white px-3.5 py-2.5 rounded-xl text-xs font-bold shadow-xs transition-all cursor-pointer inline-flex items-center gap-1.5"
              >
                <Key className="w-3.5 h-3.5" />
                <span>Generate New Password</span>
              </button>
            )}
            {!generatedCreds.encrypted && (
              <>
                <button
                  type="button"
                  onClick={() => shareEmail(generatedCreds)}
                  title="Share via Email"
                  aria-label="Share via Email"
                  className="bg-[#0284c7] hover:bg-[#0369a1] text-white p-2.5 rounded-xl shadow-xs transition-all cursor-pointer"
                >
                  <Mail className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => shareWhatsApp(generatedCreds)}
                  title="Share via WhatsApp"
                  aria-label="Share via WhatsApp"
                  className="bg-emerald-600 hover:bg-emerald-700 text-white p-2.5 rounded-xl shadow-xs transition-all cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(`Email: ${generatedCreds.email}\nPassword: ${generatedCreds.pass}`);
                    setCopied(true);
                    showToast('Credentials copied to clipboard');
                    setTimeout(() => setCopied(false), 2000);
                  }}
                  title={copied ? 'Copied!' : 'Copy Credentials'}
                  aria-label="Copy Credentials"
                  className="bg-white border border-emerald-200 hover:bg-emerald-100 text-emerald-800 p-2.5 rounded-xl transition-all cursor-pointer inline-flex items-center gap-1.5 text-xs font-bold"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Users Table */}
      <div className="bg-white rounded-2xl shadow-xs border border-slate-200 overflow-hidden print-card">
        <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 no-print">
          <span className="text-xs font-bold text-slate-700 uppercase tracking-wider tabular-nums">
            All System Users ({filteredProfiles.length})
          </span>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search users..."
                className="pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-[#0284c7]"
              />
            </div>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium"
            >
              <option value="all">All Roles</option>
              <option value="admin">Admin</option>
              <option value="headteacher">Headteacher</option>
              <option value="deputy_headteacher">Deputy Head</option>
              <option value="registrar">Registrar</option>
              <option value="bursar">Bursar</option>
              <option value="teacher">Teacher</option>
              <option value="class_teacher">Class Teacher</option>
              <option value="librarian">Librarian</option>
              <option value="student">Student</option>
              <option value="parent">Parent</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs font-bold uppercase tracking-wider">
                <th className="py-3.5 px-4">#</th>
                <th className="py-3.5 px-4">Full Name</th>
                <th className="py-3.5 px-4">Email</th>
                <th className="py-3.5 px-4">Role</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right no-print">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700">
              {filteredProfiles.map((p: any, idx: number) => {
                const isActive = p.is_active !== false;
                const creds = { email: p.email, pass: p.password || '(Reset password in User Management to view)', name: p.full_name, role: p.role };
                return (
                  <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3.5 px-4 text-slate-400 font-bold tabular-nums">{idx + 1}</td>
                    <td className="py-3.5 px-4 font-bold text-slate-900">{p.full_name}</td>
                    <td className="py-3.5 px-4 text-[#0284c7]">{p.email}</td>
                    <td className="py-3.5 px-4 capitalize text-slate-700">{p.role.replace('_', ' ')}</td>
                    <td className="py-3.5 px-4">
                      <span className={isActive ? 'text-emerald-700 font-bold' : 'text-rose-600 font-bold'}>
                        {isActive ? 'Active' : 'Deactivated'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right no-print">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleViewCredentials(p)}
                          title="View Credentials"
                          aria-label="View Credentials"
                          className="p-2 bg-sky-50 text-[#0284c7] hover:bg-sky-100 rounded-lg transition-colors cursor-pointer"
                        >
                          <Key className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => shareEmail(creds)}
                          title="Email Credentials"
                          aria-label="Email Credentials"
                          className="p-2 bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                        >
                          <Mail className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => shareWhatsApp(creds)}
                          title="Share via WhatsApp"
                          aria-label="Share via WhatsApp"
                          className="p-2 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-lg transition-colors cursor-pointer"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                        </button>
                        {p.role !== 'admin' && (
                          <button
                            type="button"
                            onClick={() => handleToggleActive(p)}
                            title={isActive ? 'Deactivate User' : 'Activate User'}
                            aria-label={isActive ? 'Deactivate User' : 'Activate User'}
                            className={`p-2 rounded-lg transition-colors cursor-pointer ${
                              isActive
                                ? 'bg-rose-50 text-rose-600 hover:bg-rose-100'
                                : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                            }`}
                          >
                            <Power className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add User Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 no-print">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="bg-[#0284c7] p-6 text-white flex items-center justify-between">
              <h3 className="text-lg font-bold">Add New User &amp; Generate Password</h3>
              <button type="button" onClick={() => setIsModalOpen(false)} title="Close" aria-label="Close" className="text-sky-100 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateUser} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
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
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                  placeholder="user@school.edu.zm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number</label>
                <input
                  type="text"
                  value={newUserPhone}
                  onChange={(e) => setNewUserPhone(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                  placeholder="+260 97..."
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Assign User Role</label>
                <select
                  value={newUserRole}
                  onChange={(e) => setNewUserRole(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium capitalize"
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
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold hover:bg-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#0284c7] text-white rounded-xl text-xs font-bold hover:bg-[#0369a1] shadow-md cursor-pointer"
                >
                  Create User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
