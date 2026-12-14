'use client';
import React, { useState } from 'react';
import { Search, Plus, X, Eye, Pencil, Trash2, Printer, Download } from 'lucide-react';
import { downloadCsv, triggerPrint } from '@/lib/exportUtils';
import { confirmAction, showSuccess, showToast } from '@/lib/alerts';

interface StaffManagementProps {
  dbData: any;
  onUpdateDb: (newData: any) => void;
}

export default function StaffManagementModule({ dbData, onUpdateDb }: StaffManagementProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [viewingStaff, setViewingStaff] = useState<any | null>(null);
  const [editingStaff, setEditingStaff] = useState<any | null>(null);

  const staffRaw = dbData?.staff || [];
  const profiles = dbData?.profiles || [];

  const [newStaff, setNewStaff] = useState({
    full_name: '',
    email: '',
    phone: '+260 970000000',
    job_title: 'Teacher',
    department: 'Mathematics & Science',
    employee_number: `EMP00${staffRaw.length + 1}`,
  });

  const resolvedStaff = staffRaw.map((st: any) => {
    const profile = profiles.find((p: any) => p.id === st.profile_id);
    return {
      ...st,
      full_name: st.full_name || profile?.full_name || 'Staff Member',
      email: st.email || profile?.email || 'staff@school.edu.zm',
      phone: st.phone || profile?.phone || '+260 970000000',
    };
  });

  const filteredStaff = resolvedStaff.filter((st: any) =>
    `${st.full_name} ${st.job_title} ${st.department} ${st.employee_number}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  const handleAddStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStaff.full_name.trim()) return;
    const profileId = `p-staff-${Date.now()}`;
    const staffEntry = {
      id: Date.now(),
      profile_id: profileId,
      employee_number: newStaff.employee_number.trim(),
      job_title: newStaff.job_title.trim(),
      department: newStaff.department.trim(),
      employment_date: new Date().toISOString().split('T')[0],
      status: 'active',
      full_name: newStaff.full_name.trim(),
      email: newStaff.email.trim() || `${newStaff.employee_number.toLowerCase()}@school.edu.zm`,
      phone: newStaff.phone.trim(),
    };

    const newProfile = {
      id: profileId,
      full_name: staffEntry.full_name,
      email: staffEntry.email,
      phone: staffEntry.phone,
      role: staffEntry.job_title.toLowerCase().includes('bursar') ? 'bursar' : 'teacher',
      password: 'password123',
      is_active: true,
      created_at: staffEntry.employment_date,
    };

    onUpdateDb({
      ...dbData,
      staff: [...staffRaw, staffEntry],
      profiles: [...profiles, newProfile],
    });
    setIsAddModalOpen(false);
    showSuccess('Staff Member Added', `${staffEntry.full_name} (${staffEntry.employee_number}) has been added to staff records.`);
    setNewStaff({
      full_name: '',
      email: '',
      phone: '+260 970000000',
      job_title: 'Teacher',
      department: 'Mathematics & Science',
      employee_number: `EMP00${staffRaw.length + 2}`,
    });
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStaff) return;
    const updatedStaff = staffRaw.map((st: any) =>
      st.id === editingStaff.id
        ? {
            ...st,
            full_name: editingStaff.full_name,
            job_title: editingStaff.job_title,
            department: editingStaff.department,
            employee_number: editingStaff.employee_number,
            phone: editingStaff.phone,
            status: editingStaff.status,
          }
        : st
    );
    onUpdateDb({ ...dbData, staff: updatedStaff });
    showToast(`Updated ${editingStaff.full_name}`);
    setEditingStaff(null);
  };

  const handleDeleteStaff = async (staff: any) => {
    const ok = await confirmAction({
      title: 'Remove Staff Member?',
      text: `Remove ${staff.full_name} (${staff.employee_number}) from the staff directory?`,
      confirmText: 'Remove Staff',
    });
    if (!ok) return;
    const updatedStaff = staffRaw.filter((st: any) => st.id !== staff.id);
    onUpdateDb({ ...dbData, staff: updatedStaff });
    showToast('Staff member removed', 'info');
  };

  const handleExportCsv = () => {
    downloadCsv(
      'staff-directory.csv',
      ['#', 'Name', 'Job Title', 'Department', 'Employee No.', 'Email', 'Status'],
      filteredStaff.map((st: any, idx: number) => [
        idx + 1,
        st.full_name,
        st.job_title,
        st.department,
        st.employee_number,
        st.email,
        st.status,
      ])
    );
    showToast('Staff directory CSV downloaded');
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl shadow-xs border border-slate-200 print-card">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Staff Management</h1>
          <p className="text-xs text-slate-500 font-medium">Manage teachers, administrative staff, and departments</p>
        </div>
        <div className="flex items-center gap-2 no-print">
          <button
            type="button"
            onClick={handleExportCsv}
            title="Export Staff CSV"
            aria-label="Export Staff CSV"
            className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => triggerPrint()}
            title="Print Staff Directory"
            aria-label="Print Staff Directory"
            className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            title="Add Staff Member"
            aria-label="Add Staff Member"
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold p-2.5 rounded-xl flex items-center gap-2 shadow-xs transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-xs border border-slate-200 overflow-hidden print-card">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between gap-4 no-print">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search staff by name, role, or employee number..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>
          <span className="text-xs font-bold text-slate-500 tabular-nums">
            Showing {filteredStaff.length} of {resolvedStaff.length} staff members
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs font-bold uppercase tracking-wider">
                <th className="py-3.5 px-4">#</th>
                <th className="py-3.5 px-4">Name</th>
                <th className="py-3.5 px-4">Role / Title</th>
                <th className="py-3.5 px-4">Department</th>
                <th className="py-3.5 px-4">Employee No.</th>
                <th className="py-3.5 px-4 text-right no-print">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700 tabular-nums">
              {filteredStaff.map((st: any, idx: number) => (
                <tr key={st.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3.5 px-4 text-slate-400 font-bold">{idx + 1}</td>
                  <td className="py-3.5 px-4 font-bold text-slate-900">{st.full_name}</td>
                  <td className="py-3.5 px-4 text-emerald-700 font-bold">{st.job_title}</td>
                  <td className="py-3.5 px-4">{st.department}</td>
                  <td className="py-3.5 px-4 text-[#0284c7] font-semibold font-mono">{st.employee_number}</td>
                  <td className="py-3.5 px-4 text-right no-print">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => setViewingStaff(st)}
                        title="View Staff Details"
                        aria-label="View Staff Details"
                        className="p-2 bg-sky-50 text-[#0284c7] hover:bg-sky-100 rounded-lg transition-colors cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingStaff({ ...st })}
                        title="Edit Staff"
                        aria-label="Edit Staff"
                        className="p-2 bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteStaff(st)}
                        title="Remove Staff"
                        aria-label="Remove Staff"
                        className="p-2 bg-rose-50 text-rose-600 hover:bg-rose-100 rounded-lg transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredStaff.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400 text-xs">
                    No staff records match your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Staff Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 no-print">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="bg-emerald-700 p-6 text-white flex items-center justify-between">
              <h3 className="text-lg font-bold">Add Staff Member</h3>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                title="Close"
                aria-label="Close"
                className="text-emerald-100 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddStaff} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={newStaff.full_name}
                  onChange={(e) => setNewStaff({ ...newStaff, full_name: e.target.value })}
                  placeholder="e.g. Mr. Kachinga"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Role / Job Title</label>
                  <input
                    type="text"
                    required
                    value={newStaff.job_title}
                    onChange={(e) => setNewStaff({ ...newStaff, job_title: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Employee No.</label>
                  <input
                    type="text"
                    required
                    value={newStaff.employee_number}
                    onChange={(e) => setNewStaff({ ...newStaff, employee_number: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Department</label>
                <input
                  type="text"
                  required
                  value={newStaff.department}
                  onChange={(e) => setNewStaff({ ...newStaff, department: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Email</label>
                  <input
                    type="email"
                    value={newStaff.email}
                    onChange={(e) => setNewStaff({ ...newStaff, email: e.target.value })}
                    placeholder="name@school.edu.zm"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Phone</label>
                  <input
                    type="text"
                    value={newStaff.phone}
                    onChange={(e) => setNewStaff({ ...newStaff, phone: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                  />
                </div>
              </div>
              <div className="pt-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold shadow-md cursor-pointer"
                >
                  Save Staff
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Staff Modal */}
      {viewingStaff && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="bg-emerald-700 p-6 text-white flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold">{viewingStaff.full_name}</h3>
                <p className="text-xs text-emerald-100 font-mono">{viewingStaff.employee_number}</p>
              </div>
              <div className="flex items-center gap-2 no-print">
                <button
                  type="button"
                  onClick={() => triggerPrint()}
                  title="Print Staff Profile"
                  aria-label="Print Staff Profile"
                  className="p-2 bg-white/15 hover:bg-white/25 text-white rounded-xl cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewingStaff(null)}
                  title="Close"
                  aria-label="Close"
                  className="p-1.5 text-emerald-100 hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="p-6 space-y-3 text-xs">
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Job Title</span>
                <span className="font-bold text-slate-900">{viewingStaff.job_title}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Department</span>
                <span className="font-bold text-slate-900">{viewingStaff.department}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Email</span>
                <span className="font-bold text-[#0284c7]">{viewingStaff.email}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Phone</span>
                <span className="font-bold text-slate-900">{viewingStaff.phone}</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-slate-500">Employment Date</span>
                <span className="font-bold text-slate-900 tabular-nums">{viewingStaff.employment_date}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Staff Modal */}
      {editingStaff && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 no-print">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="bg-slate-900 p-6 text-white flex items-center justify-between">
              <h3 className="text-lg font-bold">Edit Staff Record</h3>
              <button
                type="button"
                onClick={() => setEditingStaff(null)}
                title="Close"
                aria-label="Close"
                className="text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveEdit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={editingStaff.full_name}
                  onChange={(e) => setEditingStaff({ ...editingStaff, full_name: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Job Title</label>
                  <input
                    type="text"
                    required
                    value={editingStaff.job_title}
                    onChange={(e) => setEditingStaff({ ...editingStaff, job_title: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Employee No.</label>
                  <input
                    type="text"
                    required
                    value={editingStaff.employee_number}
                    onChange={(e) => setEditingStaff({ ...editingStaff, employee_number: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Department</label>
                <input
                  type="text"
                  required
                  value={editingStaff.department}
                  onChange={(e) => setEditingStaff({ ...editingStaff, department: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                />
              </div>
              <div className="pt-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingStaff(null)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold cursor-pointer"
                >
                  Update Staff
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
