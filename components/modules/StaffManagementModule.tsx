'use client';
import React, { useState } from 'react';
import { UserCheck, Search, Plus, X } from 'lucide-react';

interface StaffManagementProps {
  dbData: any;
  onUpdateDb: (newData: any) => void;
}

export default function StaffManagementModule({ dbData, onUpdateDb }: StaffManagementProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newStaff, setNewStaff] = useState({
    name: '',
    role: 'Teacher',
    subject: 'Mathematics',
    employee_number: 'EMP004',
  });

  const staffList = [
    { id: 1, name: 'Mr. Chisala', role: 'Teacher', subject: 'Mathematics', emp: 'EMP001' },
    { id: 2, name: 'Mrs. Mwale', role: 'Teacher', subject: 'English', emp: 'EMP002' },
    { id: 3, name: 'Mr. Banda', role: 'Teacher', subject: 'Physics', emp: 'EMP003' },
    { id: 4, name: 'Ms. Phiri', role: 'Teacher', subject: 'Chemistry', emp: 'EMP004' },
    { id: 5, name: 'Mr. Mulenga', role: 'Bursar', subject: 'Finance', emp: 'EMP005' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Staff Management</h1>
          <p className="text-xs text-slate-500 font-medium">Manage teachers, administrative staff, and departments</p>
        </div>
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2.5 rounded-xl text-xs flex items-center gap-2 shadow-md transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add Staff
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search staff..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>
          <span className="text-xs font-bold text-slate-500">Showing 1-5 of 48 staff members</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs font-bold uppercase tracking-wider">
                <th className="py-3.5 px-4">#</th>
                <th className="py-3.5 px-4">Name</th>
                <th className="py-3.5 px-4">Role</th>
                <th className="py-3.5 px-4">Subject / Dept</th>
                <th className="py-3.5 px-4">Employee No.</th>
                <th className="py-3.5 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700">
              {staffList.map((st, idx) => (
                <tr key={st.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3.5 px-4 text-slate-400 font-bold">{idx + 1}</td>
                  <td className="py-3.5 px-4 font-bold text-slate-900">{st.name}</td>
                  <td className="py-3.5 px-4"><span className="bg-emerald-50 text-emerald-700 font-bold px-2 py-0.5 rounded text-[10px]">{st.role}</span></td>
                  <td className="py-3.5 px-4">{st.subject}</td>
                  <td className="py-3.5 px-4 text-blue-600 font-semibold">{st.emp}</td>
                  <td className="py-3.5 px-4 text-right space-x-2">
                    <button onClick={() => alert(`Viewing staff ${st.name}`)} className="bg-blue-50 text-blue-600 hover:bg-blue-100 px-2.5 py-1 rounded-lg font-semibold transition-colors">View</button>
                    <button onClick={() => alert(`Editing staff ${st.name}`)} className="bg-slate-100 text-slate-700 hover:bg-slate-200 px-2.5 py-1 rounded-lg font-semibold transition-colors">Edit</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isAddModalOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden">
            <div className="bg-emerald-800 p-6 text-white flex items-center justify-between">
              <h3 className="text-lg font-bold">Add Staff Member</h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-emerald-200 hover:text-white"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
                <input type="text" placeholder="e.g. Mr. Kachinga" className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Role & Department</label>
                <input type="text" placeholder="e.g. Teacher - Physics" className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium" />
              </div>
              <div className="pt-4 flex justify-end gap-3">
                <button onClick={() => setIsAddModalOpen(false)} className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold">Cancel</button>
                <button onClick={() => { alert('Staff added successfully!'); setIsAddModalOpen(false); }} className="px-5 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold shadow-md">Save Staff</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
