"use client";

import { useState, useEffect } from "react";
import { useUser } from "@clerk/nextjs";
import { useApp } from "@/context/AppContext";
import {
  Users,
  BookOpen,
  Calendar,
  Megaphone,
  Building2,
  Plus,
  Pencil,
  Trash2,
  X,
} from "lucide-react";
import {
  createClass,
  updateClass,
  deleteClass,
  createSubject,
  updateSubject,
  deleteSubject,
  getAnnouncements,
  createAnnouncement,
  deleteAnnouncement,
  getTerms,
  createTerm,
  deleteTerm,
  getTeacherAssignments,
  assignTeacherToClass,
  removeTeacherAssignment,
} from "@/app/actions/admin";
import { formatDate } from "@/lib/utils";

export default function AdminPage() {
  const { user } = useUser();
  const { campuses, classes, subjects, loading, refresh } = useApp();
  const [announcements, setAnnouncements] = useState<Array<{ id: string; title: string; content: string; createdAt: Date }>>([]);
  const [terms, setTerms] = useState<Array<{ id: string; name: string; startDate: Date; endDate: Date }>>([]);
  const [teacherAssignments, setTeacherAssignments] = useState<Array<{ id: string; classId: string; teacherName: string; className: string }>>([]);
  const [classModal, setClassModal] = useState<{ open: boolean; edit?: { id: string; name: string; form: string; stream: string; capacity: number; campusId?: string } }>({ open: false });
  const [subjectModal, setSubjectModal] = useState<{ open: boolean; edit?: { id: string; name: string; code: string } }>({ open: false });
  const [announcementModal, setAnnouncementModal] = useState(false);
  const [termModal, setTermModal] = useState(false);
  const [assignModal, setAssignModal] = useState(false);
  const [announcementForm, setAnnouncementForm] = useState({ title: "", content: "" });
  const [termForm, setTermForm] = useState({ name: "", startDate: "", endDate: "" });
  const [assignForm, setAssignForm] = useState({ classId: "", teacherId: "", teacherName: "", subjectId: "" });
  const [classForm, setClassForm] = useState({ name: "", form: "", stream: "", capacity: 35, campusId: "" });
  const [subjectForm, setSubjectForm] = useState({ name: "", code: "" });

  useEffect(() => {
    getAnnouncements().then((a) => setAnnouncements(Array.isArray(a) ? a : [])).catch(() => setAnnouncements([]));
    getTerms().then((t) => setTerms(Array.isArray(t) ? t : [])).catch(() => setTerms([]));
    getTeacherAssignments()
      .then((ta) => setTeacherAssignments(Array.isArray(ta) ? ta.map((x: any) => ({ id: x.id, classId: x.classId, teacherName: x.teacherName, className: x.class?.name || "" })) : []))
      .catch(() => setTeacherAssignments([]));
  }, [classModal.open, subjectModal.open, announcementModal, termModal, assignModal]);

  const handleCreateClass = async (e: React.FormEvent) => {
    e.preventDefault();
    await createClass({ ...classForm, campusId: classForm.campusId || undefined });
    await refresh();
    setClassModal({ open: false });
    setClassForm({ name: "", form: "", stream: "", capacity: 35, campusId: "" });
  };

  const handleUpdateClass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (classModal.edit) {
      await updateClass(classModal.edit.id, classForm);
      await refresh();
      setClassModal({ open: false });
    }
  };

  const handleDeleteClass = async (id: string) => {
    if (confirm("Delete this class?")) {
      await deleteClass(id);
      await refresh();
    }
  };

  const handleCreateSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    await createSubject(subjectForm);
    await refresh();
    setSubjectModal({ open: false });
    setSubjectForm({ name: "", code: "" });
  };

  const handleUpdateSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (subjectModal.edit) {
      await updateSubject(subjectModal.edit.id, subjectForm);
      await refresh();
      setSubjectModal({ open: false });
    }
  };

  const handleDeleteSubject = async (id: string) => {
    if (confirm("Delete this subject?")) {
      await deleteSubject(id);
      await refresh();
    }
  };

  const handleCreateAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    await createAnnouncement(announcementForm);
    setAnnouncements((prev) => [{ id: "", title: announcementForm.title, content: announcementForm.content, createdAt: new Date() }, ...prev] as any);
    setAnnouncementModal(false);
    setAnnouncementForm({ title: "", content: "" });
  };

  const handleCreateTerm = async (e: React.FormEvent) => {
    e.preventDefault();
    await createTerm({ name: termForm.name, startDate: new Date(termForm.startDate), endDate: new Date(termForm.endDate) });
    setTerms((prev) => [{ id: "", name: termForm.name, startDate: new Date(termForm.startDate), endDate: new Date(termForm.endDate) }, ...prev] as any);
    setTermModal(false);
    setTermForm({ name: "", startDate: "", endDate: "" });
  };

  const handleAssignTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    await assignTeacherToClass({ classId: assignForm.classId, teacherId: assignForm.teacherId || assignForm.teacherName, teacherName: assignForm.teacherName, subjectId: assignForm.subjectId || undefined });
    setTeacherAssignments((prev) => [...prev, { id: "", classId: assignForm.classId, teacherName: assignForm.teacherName, className: classes.find((c) => c.id === assignForm.classId)?.name || "" }]);
    setAssignModal(false);
    setAssignForm({ classId: "", teacherId: "", teacherName: "", subjectId: "" });
  };

  if (loading) return <div className="flex min-h-[400px] items-center justify-center"><div className="h-8 w-8 animate-spin rounded-full border-2 border-primary-500 border-t-transparent" /></div>;

  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <h1 className="text-2xl font-bold text-slate-900">Administration</h1>
          <p className="mt-1 text-slate-600">Manage users, classes, subjects, and school operations</p>
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-100 text-primary-600"><Users className="h-6 w-6" /></div>
              <div>
                <p className="text-xl font-bold text-slate-900">Users</p>
                <p className="text-sm text-slate-500">Clerk roles</p>
              </div>
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-sky-100 text-sky-600"><Building2 className="h-6 w-6" /></div>
              <div>
                <p className="text-xl font-bold text-slate-900">{campuses?.length ?? 0}</p>
                <p className="text-sm text-slate-500">Campuses</p>
              </div>
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600"><BookOpen className="h-6 w-6" /></div>
              <div>
                <p className="text-xl font-bold text-slate-900">{classes?.length ?? 0}</p>
                <p className="text-sm text-slate-500">Classes</p>
              </div>
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-100 text-amber-600"><Calendar className="h-6 w-6" /></div>
              <div>
                <p className="text-xl font-bold text-slate-900">{terms?.length ?? 0}</p>
                <p className="text-sm text-slate-500">Terms</p>
              </div>
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-100 text-violet-600"><Megaphone className="h-6 w-6" /></div>
              <div>
                <p className="text-xl font-bold text-slate-900">{announcements?.length ?? 0}</p>
                <p className="text-sm text-slate-500">Announcements</p>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-10">
          {/* Classes */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">Classes</h2>
              <button onClick={() => { setClassModal({ open: true }); setClassForm({ name: "", form: "", stream: "", capacity: 35, campusId: "" }); }} className="flex items-center gap-2 rounded-lg bg-primary-600 px-3 py-2 text-sm font-medium text-white hover:bg-primary-700">
                <Plus className="h-4 w-4" /> Add Class
              </button>
            </div>
            <div className="mt-4 space-y-2">
              {classes.map((c) => (
                <div key={c.id} className="flex items-center justify-between rounded-lg bg-slate-50 px-4 py-3">
                  <div>
                    <span className="font-medium">{c.name}</span>
                    <span className="ml-2 text-slate-500">{c.campus?.name || "—"} • Capacity: {c.capacity}</span>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => { setClassModal({ open: true, edit: { id: c.id, name: c.name, form: c.form, stream: c.stream, capacity: c.capacity, campusId: c.campusId || "" } }); setClassForm({ name: c.name, form: c.form, stream: c.stream, capacity: c.capacity, campusId: c.campusId || "" }); }} className="rounded p-2 text-slate-500 hover:bg-slate-200"><Pencil className="h-4 w-4" /></button>
                    <button onClick={() => handleDeleteClass(c.id)} className="rounded p-2 text-red-500 hover:bg-red-50"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Subjects */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">Subjects</h2>
              <button onClick={() => { setSubjectModal({ open: true }); setSubjectForm({ name: "", code: "" }); }} className="flex items-center gap-2 rounded-lg bg-primary-600 px-3 py-2 text-sm font-medium text-white hover:bg-primary-700">
                <Plus className="h-4 w-4" /> Add Subject
              </button>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {subjects.map((s) => (
                <div key={s.id} className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2">
                  <span className="font-medium">{s.name}</span>
                  <span className="text-slate-500">({s.code})</span>
                  <button onClick={() => { setSubjectModal({ open: true, edit: { id: s.id, name: s.name, code: s.code } }); setSubjectForm({ name: s.name, code: s.code }); }} className="text-slate-500 hover:text-primary-600"><Pencil className="h-3 w-3" /></button>
                  <button onClick={() => handleDeleteSubject(s.id)} className="text-red-500 hover:text-red-600"><Trash2 className="h-3 w-3" /></button>
                </div>
              ))}
            </div>
          </div>

          {/* Announcements */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">Announcements</h2>
              <button onClick={() => setAnnouncementModal(true)} className="flex items-center gap-2 rounded-lg bg-primary-600 px-3 py-2 text-sm font-medium text-white hover:bg-primary-700">
                <Plus className="h-4 w-4" /> New Announcement
              </button>
            </div>
            <div className="mt-4 space-y-2">
              {(announcements ?? []).map((a) => (
                <div key={a.id} className="rounded-lg border border-slate-100 bg-slate-50/50 p-4">
                  <p className="font-medium">{a.title}</p>
                  <p className="mt-1 text-sm text-slate-600">{a.content}</p>
                  <p className="mt-2 text-xs text-slate-400">{formatDate((a as any).createdAt?.toString?.() || new Date().toISOString())}</p>
                  {a.id && <button onClick={() => deleteAnnouncement(a.id).then(() => setAnnouncements((p) => p.filter((x) => x.id !== a.id)))} className="mt-2 text-xs text-red-500 hover:underline">Delete</button>}
                </div>
              ))}
            </div>
          </div>

          {/* School Calendar / Terms */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">School Calendar (Terms)</h2>
              <button onClick={() => setTermModal(true)} className="flex items-center gap-2 rounded-lg bg-primary-600 px-3 py-2 text-sm font-medium text-white hover:bg-primary-700">
                <Plus className="h-4 w-4" /> Add Term
              </button>
            </div>
            <div className="mt-4 space-y-2">
              {(terms ?? []).map((t) => (
                <div key={t.id} className="flex items-center justify-between rounded-lg bg-slate-50 px-4 py-3">
                  <span className="font-medium">{t.name}</span>
                  <span className="text-slate-500">
                    {formatDate((t as any).startDate?.toString?.() || "")} – {formatDate((t as any).endDate?.toString?.() || "")}
                  </span>
                  {t.id && <button onClick={() => deleteTerm(t.id).then(() => setTerms((p) => p.filter((x) => x.id !== t.id)))} className="text-red-500 hover:underline text-sm">Delete</button>}
                </div>
              ))}
            </div>
          </div>

          {/* Teacher Assignments */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">Teacher-Class Assignments</h2>
              <button onClick={() => setAssignModal(true)} className="flex items-center gap-2 rounded-lg bg-primary-600 px-3 py-2 text-sm font-medium text-white hover:bg-primary-700">
                <Plus className="h-4 w-4" /> Assign Teacher
              </button>
            </div>
            <div className="mt-4 space-y-2">
              {(teacherAssignments ?? []).map((ta) => (
                <div key={ta.id} className="flex items-center justify-between rounded-lg bg-slate-50 px-4 py-3">
                  <span><strong>{ta.teacherName}</strong> → {ta.className}</span>
                  {ta.id && <button onClick={() => removeTeacherAssignment(ta.id).then(() => setTeacherAssignments((p) => p.filter((x) => x.id !== ta.id)))} className="text-red-500 hover:underline text-sm">Remove</button>}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Class Modal */}
      {classModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-bold">{classModal.edit ? "Edit Class" : "Add Class"}</h3>
            <form onSubmit={classModal.edit ? handleUpdateClass : handleCreateClass} className="mt-4 space-y-4">
              <input placeholder="Name (e.g. Form 1A)" value={classForm.name} onChange={(e) => setClassForm((f) => ({ ...f, name: e.target.value }))} className="w-full rounded-lg border px-4 py-2" required />
              <input placeholder="Form" value={classForm.form} onChange={(e) => setClassForm((f) => ({ ...f, form: e.target.value }))} className="w-full rounded-lg border px-4 py-2" required />
              <input placeholder="Stream (A, B, C)" value={classForm.stream} onChange={(e) => setClassForm((f) => ({ ...f, stream: e.target.value }))} className="w-full rounded-lg border px-4 py-2" required />
              <input type="number" placeholder="Capacity" value={classForm.capacity} onChange={(e) => setClassForm((f) => ({ ...f, capacity: parseInt(e.target.value) || 35 }))} className="w-full rounded-lg border px-4 py-2" />
              <select value={classForm.campusId} onChange={(e) => setClassForm((f) => ({ ...f, campusId: e.target.value }))} className="w-full rounded-lg border px-4 py-2">
                <option value="">No campus</option>
                {campuses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <div className="flex gap-2">
                <button type="button" onClick={() => setClassModal({ open: false })} className="flex-1 rounded-lg border py-2">Cancel</button>
                <button type="submit" className="flex-1 rounded-lg bg-primary-600 py-2 text-white">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Subject Modal */}
      {subjectModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-bold">{subjectModal.edit ? "Edit Subject" : "Add Subject"}</h3>
            <form onSubmit={subjectModal.edit ? handleUpdateSubject : handleCreateSubject} className="mt-4 space-y-4">
              <input placeholder="Name" value={subjectForm.name} onChange={(e) => setSubjectForm((f) => ({ ...f, name: e.target.value }))} className="w-full rounded-lg border px-4 py-2" required />
              <input placeholder="Code (e.g. MATH)" value={subjectForm.code} onChange={(e) => setSubjectForm((f) => ({ ...f, code: e.target.value }))} className="w-full rounded-lg border px-4 py-2" required />
              <div className="flex gap-2">
                <button type="button" onClick={() => setSubjectModal({ open: false })} className="flex-1 rounded-lg border py-2">Cancel</button>
                <button type="submit" className="flex-1 rounded-lg bg-primary-600 py-2 text-white">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Announcement Modal */}
      {announcementModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-bold">New Announcement</h3>
            <form onSubmit={handleCreateAnnouncement} className="mt-4 space-y-4">
              <input placeholder="Title" value={announcementForm.title} onChange={(e) => setAnnouncementForm((f) => ({ ...f, title: e.target.value }))} className="w-full rounded-lg border px-4 py-2" required />
              <textarea placeholder="Content" value={announcementForm.content} onChange={(e) => setAnnouncementForm((f) => ({ ...f, content: e.target.value }))} className="w-full rounded-lg border px-4 py-2" rows={4} required />
              <div className="flex gap-2">
                <button type="button" onClick={() => setAnnouncementModal(false)} className="flex-1 rounded-lg border py-2">Cancel</button>
                <button type="submit" className="flex-1 rounded-lg bg-primary-600 py-2 text-white">Publish</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Term Modal */}
      {termModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-bold">Add Term</h3>
            <form onSubmit={handleCreateTerm} className="mt-4 space-y-4">
              <input placeholder="Name (e.g. Term 1 2024)" value={termForm.name} onChange={(e) => setTermForm((f) => ({ ...f, name: e.target.value }))} className="w-full rounded-lg border px-4 py-2" required />
              <input type="date" value={termForm.startDate} onChange={(e) => setTermForm((f) => ({ ...f, startDate: e.target.value }))} className="w-full rounded-lg border px-4 py-2" required />
              <input type="date" value={termForm.endDate} onChange={(e) => setTermForm((f) => ({ ...f, endDate: e.target.value }))} className="w-full rounded-lg border px-4 py-2" required />
              <div className="flex gap-2">
                <button type="button" onClick={() => setTermModal(false)} className="flex-1 rounded-lg border py-2">Cancel</button>
                <button type="submit" className="flex-1 rounded-lg bg-primary-600 py-2 text-white">Add</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Assign Teacher Modal */}
      {assignModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-bold">Assign Teacher to Class</h3>
            <form onSubmit={handleAssignTeacher} className="mt-4 space-y-4">
              <select value={assignForm.classId} onChange={(e) => setAssignForm((f) => ({ ...f, classId: e.target.value }))} className="w-full rounded-lg border px-4 py-2" required>
                <option value="">Select class</option>
                {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <div className="flex gap-2">
                <input placeholder="Teacher Clerk User ID" value={assignForm.teacherId} onChange={(e) => setAssignForm((f) => ({ ...f, teacherId: e.target.value }))} className="flex-1 rounded-lg border px-4 py-2" title="Required for Teacher Portal - teachers see classes only when this matches their ID" />
                {user && <button type="button" onClick={() => setAssignForm((f) => ({ ...f, teacherId: user.id, teacherName: user.fullName || f.teacherName }))} className="rounded-lg border border-primary-300 bg-primary-50 px-3 py-2 text-sm text-primary-700">Use my ID</button>}
              </div>
              <input placeholder="Teacher name" value={assignForm.teacherName} onChange={(e) => setAssignForm((f) => ({ ...f, teacherName: e.target.value }))} className="w-full rounded-lg border px-4 py-2" required />
              <select value={assignForm.subjectId} onChange={(e) => setAssignForm((f) => ({ ...f, subjectId: e.target.value }))} className="w-full rounded-lg border px-4 py-2">
                <option value="">Select subject (optional)</option>
                {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
              <div className="flex gap-2">
                <button type="button" onClick={() => setAssignModal(false)} className="flex-1 rounded-lg border py-2">Cancel</button>
                <button type="submit" className="flex-1 rounded-lg bg-primary-600 py-2 text-white">Assign</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
