'use client';
import React, { useState } from 'react';
import { Bell, Plus, X, Trash2, Printer } from 'lucide-react';
import { triggerPrint } from '@/lib/exportUtils';
import { confirmAction, showToast } from '@/lib/alerts';

interface AnnouncementsModuleProps {
  dbData?: any;
  onUpdateDb?: (newData: any) => void;
  currentUserRole?: string;
}

export default function AnnouncementsModule({
  dbData,
  onUpdateDb,
  currentUserRole = 'admin',
}: AnnouncementsModuleProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [audience, setAudience] = useState<'all' | 'students' | 'parents' | 'teachers'>('all');

  const announcements = dbData?.announcements || [];
  const canManage = ['admin', 'headteacher', 'deputy_headteacher', 'registrar', 'bursar', 'teacher', 'class_teacher'].includes(currentUserRole);
  const canDelete = ['admin', 'headteacher', 'deputy_headteacher'].includes(currentUserRole);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !dbData || !onUpdateDb) return;
    const created = {
      id: Date.now(),
      title: newTitle.trim(),
      message: newDesc.trim(),
      audience,
      published_by: currentUserRole,
      published_at: new Date().toISOString().split('T')[0],
    };
    onUpdateDb({
      ...dbData,
      announcements: [created, ...announcements],
    });
    showToast('Announcement published');
    setNewTitle('');
    setNewDesc('');
    setIsModalOpen(false);
  };

  const handleDelete = async (id: number) => {
    if (!dbData || !onUpdateDb) return;
    const ok = await confirmAction({
      title: 'Delete Announcement?',
      text: 'This notice will be removed for all users.',
      confirmText: 'Delete Notice',
    });
    if (!ok) return;
    onUpdateDb({
      ...dbData,
      announcements: announcements.filter((a: any) => a.id !== id),
    });
    showToast('Announcement deleted', 'info');
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="bg-white p-6 rounded-2xl shadow-xs border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4 print-card">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Announcements</h1>
          <p className="text-xs text-slate-500 font-medium">Broadcast notices to students, parents, and teachers</p>
        </div>
        <div className="flex items-center gap-2 no-print">
          <button
            type="button"
            onClick={() => triggerPrint()}
            title="Print Announcements"
            aria-label="Print Announcements"
            className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4" />
          </button>
          {canManage && (
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              title="New Announcement"
              aria-label="New Announcement"
              className="bg-[#0284c7] hover:bg-[#0369a1] text-white font-bold p-2.5 rounded-xl flex items-center justify-center shadow-xs transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <div className="space-y-4">
        {announcements.map((ann: any) => (
          <div key={ann.id} className="bg-white p-6 rounded-2xl shadow-xs border border-slate-200 flex items-start gap-4 print-card">
            <div className="bg-sky-50 text-[#0284c7] p-3 rounded-xl mt-0.5 shrink-0">
              <Bell className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-base font-bold text-slate-900">{ann.title}</h3>
                {canDelete && (
                  <button
                    type="button"
                    onClick={() => handleDelete(ann.id)}
                    title="Delete Announcement"
                    aria-label="Delete Announcement"
                    className="p-2 bg-rose-50 text-rose-600 hover:bg-rose-100 rounded-lg transition-colors cursor-pointer no-print shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <p className="text-xs text-slate-600 font-medium mt-1 leading-relaxed">{ann.message}</p>
              <div className="text-[11px] text-slate-400 font-semibold mt-3 capitalize tabular-nums">
                Posted on {ann.published_at} · Audience: {ann.audience || 'all'}
              </div>
            </div>
          </div>
        ))}
        {announcements.length === 0 && (
          <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center text-xs text-slate-400">
            No announcements published yet.
          </div>
        )}
      </div>

      {isModalOpen && canManage && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 no-print">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="bg-[#0284c7] p-6 text-white flex items-center justify-between">
              <h3 className="text-lg font-bold">New Announcement</h3>
              <button type="button" onClick={() => setIsModalOpen(false)} title="Close" aria-label="Close" className="text-sky-100 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAdd} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Title</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                  placeholder="Notice title"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Audience</label>
                <select
                  value={audience}
                  onChange={(e) => setAudience(e.target.value as any)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                >
                  <option value="all">All School</option>
                  <option value="students">Students</option>
                  <option value="parents">Parents</option>
                  <option value="teachers">Teachers</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Message Content</label>
                <textarea
                  rows={3}
                  required
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                  placeholder="Write notice details..."
                />
              </div>
              <div className="pt-4 flex justify-end gap-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold cursor-pointer">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 bg-[#0284c7] text-white rounded-xl text-xs font-bold shadow-md cursor-pointer">
                  Publish Notice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
