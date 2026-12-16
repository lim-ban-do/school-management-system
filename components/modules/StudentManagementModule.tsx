'use client';
import React, { useState } from 'react';
import { Search, Plus, Eye, Pencil, Trash2, Printer, Download, X } from 'lucide-react';
import { downloadCsv, triggerPrint } from '@/lib/exportUtils';
import { confirmAction, showSuccess, showToast } from '@/lib/alerts';

interface StudentManagementProps {
  dbData: any;
  onUpdateDb: (newData: any) => void;
}

export default function StudentManagementModule({ dbData, onUpdateDb }: StudentManagementProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [viewingStudent, setViewingStudent] = useState<any | null>(null);
  const [editingStudent, setEditingStudent] = useState<any | null>(null);

  const students = dbData?.students || [];
  const enrollments = dbData?.enrollments || [];
  const classes = dbData?.classes || [];
  const profiles = dbData?.profiles || [];

  const [newStudent, setNewStudent] = useState({
    admission_number: `ADM/2026/${String(students.length + 1).padStart(3, '0')}`,
    first_name: '',
    middle_name: '',
    last_name: '',
    sex: 'Male' as 'Male' | 'Female',
    date_of_birth: '2010-05-15',
    class_id: classes[0]?.id || 1,
    address: 'Lusaka',
  });

  const getStudentClassLabel = (student: any) => {
    if (student.grade && student.stream) return `${student.grade} - ${student.stream}`;
    const enr = enrollments.find((e: any) => e.student_id === student.id);
    const cls = classes.find((c: any) => c.id === enr?.class_id);
    return cls ? `Grade ${cls.grade} - ${cls.stream_name}` : 'Grade 10 - Science';
  };

  const filteredStudents = students.filter((s: any) =>
    `${s.first_name} ${s.middle_name || ''} ${s.last_name} ${s.admission_number} ${getStudentClassLabel(s)}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  const handleAddStudent = (e: React.FormEvent) => {
    e.preventDefault();
    const studentId = Date.now();
    const admissionNo = newStudent.admission_number.trim();
    const profileId = `p-stu-${studentId}`;
    const selectedClass = classes.find((c: any) => c.id === Number(newStudent.class_id));

    const createdStudent = {
      id: studentId,
      profile_id: profileId,
      admission_number: admissionNo,
      first_name: newStudent.first_name.trim(),
      middle_name: newStudent.middle_name.trim(),
      last_name: newStudent.last_name.trim(),
      sex: newStudent.sex,
      date_of_birth: newStudent.date_of_birth,
      address: newStudent.address.trim(),
      grade: selectedClass ? `Grade ${selectedClass.grade}` : 'Grade 10',
      stream: selectedClass ? selectedClass.stream_name : 'Science',
      status: 'active',
      enrollment_date: new Date().toISOString().split('T')[0],
    };

    const newProfile = {
      id: profileId,
      full_name: `${createdStudent.first_name} ${createdStudent.last_name}`,
      email: `${admissionNo.toLowerCase().replace(/[^a-z0-9]/g, '')}@student.school.edu.zm`,
      phone: '+260 970000000',
      role: 'student',
      password: admissionNo, // Admission number as password
      is_active: true,
      created_at: createdStudent.enrollment_date,
    };

    const newEnrollment = {
      id: studentId + 1,
      student_id: studentId,
      academic_year_id: 1,
      class_id: Number(newStudent.class_id),
      enrollment_date: createdStudent.enrollment_date,
      status: 'enrolled',
    };

    onUpdateDb({
      ...dbData,
      students: [...students, createdStudent],
      profiles: [...profiles, newProfile],
      enrollments: [...enrollments, newEnrollment],
    });
    setIsAddModalOpen(false);
    showSuccess(
      'Student Account Created',
      `Student ID / Admission No: ${admissionNo}\nLogin Username & Password: ${admissionNo}`
    );
    setNewStudent({
      admission_number: `ADM/2026/${String(students.length + 2).padStart(3, '0')}`,
      first_name: '',
      middle_name: '',
      last_name: '',
      sex: 'Male',
      date_of_birth: '2010-05-15',
      class_id: classes[0]?.id || 1,
      address: 'Lusaka',
    });
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStudent) return;
    const updatedStudents = students.map((s: any) =>
      s.id === editingStudent.id ? editingStudent : s
    );
    onUpdateDb({ ...dbData, students: updatedStudents });
    showToast(`Updated ${editingStudent.first_name} ${editingStudent.last_name}`);
    setEditingStudent(null);
  };

  const handleDeleteStudent = async (student: any) => {
    const ok = await confirmAction({
      title: 'Delete Student?',
      text: `Remove ${student.first_name} ${student.last_name} (${student.admission_number}) from the school register?`,
      confirmText: 'Delete Student',
    });
    if (!ok) return;
    const updatedStudents = students.filter((s: any) => s.id !== student.id);
    const updatedEnrollments = enrollments.filter((e: any) => e.student_id !== student.id);
    onUpdateDb({ ...dbData, students: updatedStudents, enrollments: updatedEnrollments });
    showToast('Student record removed', 'info');
  };

  const handleExportCsv = () => {
    downloadCsv(
      'students-roster.csv',
      ['#', 'Full Name', 'Admission No.', 'Class & Stream', 'Sex', 'Address', 'Status'],
      filteredStudents.map((s: any, idx: number) => [
        idx + 1,
        `${s.first_name} ${s.middle_name || ''} ${s.last_name}`.replace(/\s+/g, ' ').trim(),
        s.admission_number,
        getStudentClassLabel(s),
        s.sex || 'Male',
        s.address || '',
        s.status || 'active',
      ])
    );
    showToast('Student roster CSV downloaded');
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl shadow-xs border border-slate-200 print-card">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Student Management</h1>
          <p className="text-xs text-slate-500 font-medium">Manage student admissions, profiles, and class enrollments</p>
        </div>
        <div className="flex items-center gap-2 no-print">
          <button
            type="button"
            onClick={handleExportCsv}
            title="Export Students CSV"
            aria-label="Export Students CSV"
            className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => triggerPrint()}
            title="Print Student Roster"
            aria-label="Print Student Roster"
            className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            title="Add Student"
            aria-label="Add Student"
            className="bg-[#0284c7] hover:bg-[#0369a1] text-white font-bold p-2.5 rounded-xl flex items-center gap-2 shadow-xs transition-all cursor-pointer"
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
              placeholder="Search by name, admission no., or class..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#0284c7]"
            />
          </div>
          <span className="text-xs font-bold text-slate-500 tabular-nums">
            Showing {filteredStudents.length} of {students.length} students
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs font-bold uppercase tracking-wider">
                <th className="py-3.5 px-4">#</th>
                <th className="py-3.5 px-4">Full Name</th>
                <th className="py-3.5 px-4">Admission No.</th>
                <th className="py-3.5 px-4">Grade &amp; Stream</th>
                <th className="py-3.5 px-4">Sex</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right no-print">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700 tabular-nums">
              {filteredStudents.map((s: any, idx: number) => (
                <tr key={s.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3.5 px-4 text-slate-400 font-bold">{idx + 1}</td>
                  <td className="py-3.5 px-4 font-bold text-slate-900">
                    {s.first_name} {s.middle_name ? `${s.middle_name} ` : ''}{s.last_name}
                  </td>
                  <td className="py-3.5 px-4 text-[#0284c7] font-semibold font-mono">{s.admission_number}</td>
                  <td className="py-3.5 px-4">{getStudentClassLabel(s)}</td>
                  <td className="py-3.5 px-4">{s.sex || 'Male'}</td>
                  <td className="py-3.5 px-4 capitalize font-bold text-emerald-700">{s.status || 'active'}</td>
                  <td className="py-3.5 px-4 text-right no-print">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => setViewingStudent(s)}
                        title="View Student Profile"
                        aria-label="View Student Profile"
                        className="p-2 bg-sky-50 text-[#0284c7] hover:bg-sky-100 rounded-lg transition-colors cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingStudent({ ...s })}
                        title="Edit Student"
                        aria-label="Edit Student"
                        className="p-2 bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteStudent(s)}
                        title="Delete Student"
                        aria-label="Delete Student"
                        className="p-2 bg-rose-50 text-rose-600 hover:bg-rose-100 rounded-lg transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredStudents.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400 text-xs">
                    No students match your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Student Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 no-print">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="bg-[#0284c7] p-6 text-white flex items-center justify-between">
              <h3 className="text-lg font-bold">Add New Student</h3>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                title="Close"
                aria-label="Close"
                className="text-sky-100 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddStudent} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">First Name</label>
                  <input
                    type="text"
                    required
                    value={newStudent.first_name}
                    onChange={(e) => setNewStudent({ ...newStudent, first_name: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                    placeholder="First name"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Middle Name</label>
                  <input
                    type="text"
                    value={newStudent.middle_name}
                    onChange={(e) => setNewStudent({ ...newStudent, middle_name: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                    placeholder="Optional"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Last Name</label>
                  <input
                    type="text"
                    required
                    value={newStudent.last_name}
                    onChange={(e) => setNewStudent({ ...newStudent, last_name: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                    placeholder="Last name"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Admission Number</label>
                  <input
                    type="text"
                    required
                    value={newStudent.admission_number}
                    onChange={(e) => setNewStudent({ ...newStudent, admission_number: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Date of Birth</label>
                  <input
                    type="date"
                    value={newStudent.date_of_birth}
                    onChange={(e) => setNewStudent({ ...newStudent, date_of_birth: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Sex</label>
                  <select
                    value={newStudent.sex}
                    onChange={(e) => setNewStudent({ ...newStudent, sex: e.target.value as 'Male' | 'Female' })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Class &amp; Stream</label>
                  <select
                    value={newStudent.class_id}
                    onChange={(e) => setNewStudent({ ...newStudent, class_id: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                  >
                    {classes.map((c: any) => (
                      <option key={c.id} value={c.id}>
                        Grade {c.grade} - {c.stream_name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Home Address</label>
                <input
                  type="text"
                  value={newStudent.address}
                  onChange={(e) => setNewStudent({ ...newStudent, address: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                />
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold hover:bg-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#0284c7] text-white rounded-xl text-xs font-bold hover:bg-[#0369a1] shadow-md cursor-pointer"
                >
                  Save Student
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Student Modal */}
      {viewingStudent && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="bg-[#0284c7] p-6 text-white flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold">
                  {viewingStudent.first_name} {viewingStudent.middle_name || ''} {viewingStudent.last_name}
                </h3>
                <p className="text-xs text-sky-100 font-mono">{viewingStudent.admission_number}</p>
              </div>
              <div className="flex items-center gap-2 no-print">
                <button
                  type="button"
                  onClick={() => triggerPrint()}
                  title="Print Student Profile"
                  aria-label="Print Student Profile"
                  className="p-2 bg-white/15 hover:bg-white/25 text-white rounded-xl cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewingStudent(null)}
                  title="Close"
                  aria-label="Close"
                  className="p-1.5 text-sky-100 hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="p-6 space-y-3 text-xs">
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Class &amp; Stream</span>
                <span className="font-bold text-slate-900">{getStudentClassLabel(viewingStudent)}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Sex</span>
                <span className="font-bold text-slate-900">{viewingStudent.sex || 'Male'}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Date of Birth</span>
                <span className="font-bold text-slate-900 tabular-nums">{viewingStudent.date_of_birth || '2010-04-12'}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Enrollment Date</span>
                <span className="font-bold text-slate-900 tabular-nums">{viewingStudent.enrollment_date || '2026-01-12'}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Address</span>
                <span className="font-bold text-slate-900 text-right max-w-[220px]">{viewingStudent.address || 'Lusaka'}</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-slate-500">Status</span>
                <span className="font-bold text-emerald-700 capitalize">{viewingStudent.status || 'active'}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Student Modal */}
      {editingStudent && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 no-print">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="bg-slate-900 p-6 text-white flex items-center justify-between">
              <h3 className="text-lg font-bold">Edit Student Record</h3>
              <button
                type="button"
                onClick={() => setEditingStudent(null)}
                title="Close"
                aria-label="Close"
                className="text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveEdit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">First Name</label>
                  <input
                    type="text"
                    required
                    value={editingStudent.first_name}
                    onChange={(e) => setEditingStudent({ ...editingStudent, first_name: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Last Name</label>
                  <input
                    type="text"
                    required
                    value={editingStudent.last_name}
                    onChange={(e) => setEditingStudent({ ...editingStudent, last_name: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Admission No.</label>
                  <input
                    type="text"
                    required
                    value={editingStudent.admission_number}
                    onChange={(e) => setEditingStudent({ ...editingStudent, admission_number: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Status</label>
                  <select
                    value={editingStudent.status || 'active'}
                    onChange={(e) => setEditingStudent({ ...editingStudent, status: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                  >
                    <option value="active">Active</option>
                    <option value="transferred">Transferred</option>
                    <option value="graduated">Graduated</option>
                    <option value="withdrawn">Withdrawn</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Address</label>
                <input
                  type="text"
                  value={editingStudent.address || ''}
                  onChange={(e) => setEditingStudent({ ...editingStudent, address: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                />
              </div>
              <div className="pt-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingStudent(null)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#0284c7] text-white rounded-xl text-xs font-bold cursor-pointer"
                >
                  Update Student
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
