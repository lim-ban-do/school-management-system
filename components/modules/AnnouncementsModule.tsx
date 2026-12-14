'use client';
import React, { useState } from 'react';
import { Bell, Plus, X } from 'lucide-react';

export default function AnnouncementsModule() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [announcements, setAnnouncements] = useState([
    { id: 1, title: 'School Reopens on 5th January 2027', date: 'Dec 10, 2026', desc: 'All students are expected to report back to school by 08:00 hours in full uniform.' },
    { id: 2, title: 'Mid-Term Exams Next Week', date: 'Dec 5, 2026', desc: 'Mid-term examinations will commence on Monday. Timetables have been pinned on notice boards.' },
    { id: 3, title: 'School Fees Deadline: 15th Dec 2026', date: 'Dec 1, 2026', desc: 'Parents and guardians are reminded to clear outstanding school fee balances before exams.' },
  ]);

  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle) return;
    setAnnouncements([{ id: Date.now(), title: newTitle, date: 'Today', desc: newDesc }, ...announcements]);
    setNewTitle('');
    setNewDesc('');
    setIsModalOpen(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Announcements</h1>
          <p className="text-xs text-slate-500 font-medium">Broadcast notices to students, parents, and teachers</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-4 py-2.5 rounded-xl text-xs flex items-center gap-2 shadow transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" /> New Announcement
        </button>
      </div>

      <div className="space-y-4">
        {announcements.map((ann) => (
          <div key={ann.id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex items-start gap-4">
            <div className="bg-blue-50 text-blue-600 p-3 rounded-xl mt-1">
              <Bell className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <h3 className="text-base font-bold text-slate-900">{ann.title}</h3>
              <p className="text-xs text-slate-500 font-medium mt-1 leading-relaxed">{ann.desc}</p>
              <div className="text-[11px] text-slate-400 font-semibold mt-3">Posted on: {ann.date}</div>
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden">
            <div className="bg-blue-900 p-6 text-white flex items-center justify-between">
              <h3 className="text-lg font-bold">New Announcement</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-blue-200 hover:text-white"><X className="w-5 h-5" /></button>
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
                <label className="block text-xs font-bold text-slate-700 mb-1">Message Content</label>
                <textarea
                  rows={3}
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                  placeholder="Write notice details..."
                />
              </div>
              <div className="pt-4 flex justify-end gap-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold">Cancel</button>
                <button type="submit" className="px-5 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold shadow-md">Publish Notice</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
