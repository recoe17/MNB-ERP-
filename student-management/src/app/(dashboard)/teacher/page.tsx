"use client";

import { useState, useEffect } from "react";
import { useApp } from "@/context/AppContext";
import { useStudents } from "@/context/StudentContext";
import {
  BookOpen,
  Users,
  ClipboardList,
  BarChart3,
  Upload,
  Award,
  AlertTriangle,
  Plus,
  X,
  ChevronRight,
  FileText,
  Download,
} from "lucide-react";
import { getTerms } from "@/app/actions/admin";
import { exportAttendanceToExcel } from "@/lib/export";
import {
  getTeacherClasses,
  getClassStudents,
  getTeachingMaterials,
  createTeachingMaterial,
  deleteTeachingMaterial,
  getLessonPlans,
  createLessonPlan,
  deleteLessonPlan,
  getAttendance,
  recordBulkAttendance,
  getAttendanceHistory,
  getMarksByClass,
  recordMark,
  getPerformanceAnalytics,
  getHomeworkAssignments,
  createHomeworkAssignment,
  getHomeworkSubmissions,
  recordHomeworkSubmission,
  getDisciplinaryRecords,
  createDisciplinaryRecord,
  getRecommendations,
  createRecommendation,
} from "@/app/actions/teacher";

type Tab = "classes" | "attendance" | "marks" | "analytics" | "homework" | "disciplinary" | "recommendations";

export default function TeacherPage() {
  const { classes: allClasses, subjects } = useApp();
  const { students: allStudents } = useStudents();
  const [activeTab, setActiveTab] = useState<Tab>("classes");
  const [teacherClasses, setTeacherClasses] = useState<Array<{ id: string; classId: string; className: string; subjectName: string | null }>>([]);
  const [selectedClassId, setSelectedClassId] = useState<string>("");
  const [classStudents, setClassStudents] = useState<Array<{ id: string; studentId: string; firstName: string; lastName: string; email: string }>>([]);
  const [materials, setMaterials] = useState<any[]>([]);
  const [lessonPlans, setLessonPlans] = useState<any[]>([]);
  const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().split("T")[0]);
  const [attendanceRecords, setAttendanceRecords] = useState<any[]>([]);
  const [attendanceHistory, setAttendanceHistory] = useState<any[]>([]);
  const [terms, setTerms] = useState<string[]>(["Term 1 2024", "Term 2 2024", "Term 3 2024"]);
  const [marks, setMarks] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [homework, setHomework] = useState<any[]>([]);
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [disciplinary, setDisciplinary] = useState<any[]>([]);
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [materialModal, setMaterialModal] = useState(false);
  const [lessonModal, setLessonModal] = useState(false);
  const [markModal, setMarkModal] = useState(false);
  const [homeworkModal, setHomeworkModal] = useState(false);
  const [disciplinaryModal, setDisciplinaryModal] = useState(false);
  const [recommendModal, setRecommendModal] = useState(false);
  const [submissionsModal, setSubmissionsModal] = useState<string | null>(null);
  const [materialForm, setMaterialForm] = useState({ classId: "", subjectId: "", title: "", description: "", url: "" });
  const [lessonForm, setLessonForm] = useState({ classId: "", subjectId: "", title: "", content: "", planDate: new Date().toISOString().split("T")[0] });
  const [markForm, setMarkForm] = useState({ studentId: "", subjectId: "", type: "exam", mark: 0, maxMark: 100, term: "Term 1 2024" });
  const [homeworkForm, setHomeworkForm] = useState({ classId: "", subjectId: "", title: "", description: "", dueDate: "" });
  const [disciplinaryForm, setDisciplinaryForm] = useState({ studentId: "", type: "verbal_warning", description: "", date: new Date().toISOString().split("T")[0] });
  const [recommendForm, setRecommendForm] = useState({ studentId: "", type: "award", description: "" });

  const loadTeacherData = () => {
    getTeacherClasses().then(setTeacherClasses);
  };

  useEffect(() => {
    loadTeacherData();
    getTerms().then((t) => setTerms(t.map((x: { name: string }) => x.name)));
  }, []);

  useEffect(() => {
    if (selectedClassId) {
      getClassStudents(selectedClassId).then(setClassStudents);
      getTeachingMaterials(selectedClassId).then(setMaterials);
      getLessonPlans(selectedClassId).then(setLessonPlans);
      getAttendance(selectedClassId, attendanceDate).then(setAttendanceRecords);
      getAttendanceHistory(selectedClassId).then(setAttendanceHistory);
      getMarksByClass(selectedClassId).then(setMarks);
      getPerformanceAnalytics(selectedClassId).then(setAnalytics);
      getHomeworkAssignments(selectedClassId).then(setHomework);
    } else {
      getTeachingMaterials().then(setMaterials);
      getLessonPlans().then(setLessonPlans);
      getHomeworkAssignments().then(setHomework);
    }
    getDisciplinaryRecords().then(setDisciplinary);
    getRecommendations().then(setRecommendations);
  }, [selectedClassId, attendanceDate, activeTab, materialModal, lessonModal, markModal, homeworkModal, disciplinaryModal, recommendModal, submissionsModal]);

  const tabs: { id: Tab; label: string; icon: typeof BookOpen }[] = [
    { id: "classes", label: "Classes", icon: BookOpen },
    { id: "attendance", label: "Attendance", icon: ClipboardList },
    { id: "marks", label: "Marks", icon: FileText },
    { id: "analytics", label: "Analytics", icon: BarChart3 },
    { id: "homework", label: "Homework", icon: Upload },
    { id: "disciplinary", label: "Disciplinary", icon: AlertTriangle },
    { id: "recommendations", label: "Recommendations", icon: Award },
  ];

  const handleSaveAttendance = async () => {
    if (!selectedClassId) return;
    await recordBulkAttendance(
      attendanceRecords.map((r) => ({ studentId: r.id, status: r.status, remarks: r.remarks })),
      attendanceDate
    );
    getAttendance(selectedClassId, attendanceDate).then(setAttendanceRecords);
  };

  const handleRecordMark = async (e: React.FormEvent) => {
    e.preventDefault();
    await recordMark(markForm);
    setMarkModal(false);
    if (selectedClassId) getMarksByClass(selectedClassId).then(setMarks);
  };

  const handleCreateMaterial = async (e: React.FormEvent) => {
    e.preventDefault();
    await createTeachingMaterial({
      classId: materialForm.classId,
      subjectId: materialForm.subjectId || undefined,
      title: materialForm.title,
      description: materialForm.description || undefined,
      url: materialForm.url || undefined,
    });
    setMaterialModal(false);
    setMaterialForm({ classId: "", subjectId: "", title: "", description: "", url: "" });
  };

  const handleCreateLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    await createLessonPlan(lessonForm);
    setLessonModal(false);
    setLessonForm({ classId: "", subjectId: "", title: "", content: "", planDate: new Date().toISOString().split("T")[0] });
  };

  const handleCreateHomework = async (e: React.FormEvent) => {
    e.preventDefault();
    await createHomeworkAssignment(homeworkForm);
    setHomeworkModal(false);
    setHomeworkForm({ classId: "", subjectId: "", title: "", description: "", dueDate: "" });
  };

  const handleCreateDisciplinary = async (e: React.FormEvent) => {
    e.preventDefault();
    await createDisciplinaryRecord(disciplinaryForm);
    setDisciplinaryModal(false);
    setDisciplinaryForm({ studentId: "", type: "verbal_warning", description: "", date: new Date().toISOString().split("T")[0] });
  };

  const handleCreateRecommendation = async (e: React.FormEvent) => {
    e.preventDefault();
    await createRecommendation(recommendForm);
    setRecommendModal(false);
    setRecommendForm({ studentId: "", type: "award", description: "" });
  };

  const classesForSelect = teacherClasses.length ? teacherClasses : allClasses.map((c) => ({ id: c.id, classId: c.id, className: c.name }));
  const studentsForSelect = classStudents.length ? classStudents : allStudents.map((s) => ({ id: s.id, studentId: s.studentId, firstName: s.firstName, lastName: s.lastName, email: s.email }));

  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <h1 className="text-2xl font-bold text-slate-900">Teacher Portal</h1>
          <p className="mt-1 text-slate-600">Manage classes, attendance, marks and more</p>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* Class selector */}
        <div className="mb-6 flex flex-wrap items-center gap-4">
          <select
            value={selectedClassId}
            onChange={(e) => setSelectedClassId(e.target.value)}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm"
          >
            <option value="">All classes / Select a class</option>
            {(teacherClasses.length ? teacherClasses : allClasses).map((c) => (
              <option key={c.id} value={teacherClasses.length ? (c as any).classId : c.id}>{teacherClasses.length ? (c as any).className : c.name}</option>
            ))}
          </select>
        </div>

        {/* Tabs */}
        <div className="mb-6 flex flex-wrap gap-2 border-b border-slate-200">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 rounded-t-lg px-4 py-2 text-sm font-medium transition ${
                  activeTab === tab.id ? "border-b-2 border-primary-600 bg-primary-50 text-primary-700" : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab content */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft">
          {activeTab === "classes" && (
            <div className="space-y-8">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">Assigned Classes</h2>
                {teacherClasses.length === 0 ? (
                  <p className="mt-2 text-slate-500">No classes assigned yet. Ask admin to assign you to classes (use your Clerk User ID).</p>
                ) : (
                  <div className="mt-3 flex flex-wrap gap-3">
                    {teacherClasses.map((tc) => (
                      <button
                        key={tc.id}
                        onClick={() => setSelectedClassId(tc.classId)}
                        className={`flex items-center gap-2 rounded-xl border px-4 py-3 transition ${
                          selectedClassId === tc.classId ? "border-primary-500 bg-primary-50" : "border-slate-200 hover:bg-slate-50"
                        }`}
                      >
                        <Users className="h-4 w-4" />
                        <span className="font-medium">{tc.className}</span>
                        {tc.subjectName && <span className="text-slate-500">({tc.subjectName})</span>}
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {selectedClassId && (
                <>
                  <div>
                    <div className="flex items-center justify-between">
                      <h2 className="text-lg font-semibold text-slate-900">Class Student List</h2>
                    </div>
                    <div className="mt-3 overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-slate-200 text-left">
                            <th className="pb-2 font-medium">Student ID</th>
                            <th className="pb-2 font-medium">Name</th>
                            <th className="pb-2 font-medium">Email</th>
                          </tr>
                        </thead>
                        <tbody>
                          {classStudents.map((s) => (
                            <tr key={s.id} className="border-b border-slate-100">
                              <td className="py-2">{s.studentId}</td>
                              <td className="py-2">{s.firstName} {s.lastName}</td>
                              <td className="py-2 text-slate-600">{s.email}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between">
                      <h2 className="text-lg font-semibold text-slate-900">Teaching Materials & Notes</h2>
                      <button onClick={() => setMaterialModal(true)} className="flex items-center gap-1 rounded-lg bg-primary-600 px-3 py-2 text-sm text-white">
                        <Plus className="h-4 w-4" /> Add Material
                      </button>
                    </div>
                    <div className="mt-3 space-y-2">
                      {materials.length === 0 ? <p className="text-slate-500">No materials yet.</p> : materials.map((m) => (
                        <div key={m.id} className="flex items-center justify-between rounded-lg bg-slate-50 px-4 py-3">
                          <div>
                            <p className="font-medium">{m.title}</p>
                            {m.url && <a href={m.url} target="_blank" rel="noopener noreferrer" className="text-sm text-primary-600 hover:underline">{m.url}</a>}
                          </div>
                          <button onClick={() => deleteTeachingMaterial(m.id)} className="text-red-500 hover:underline text-sm">Remove</button>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between">
                      <h2 className="text-lg font-semibold text-slate-900">Lesson Plans</h2>
                      <button onClick={() => setLessonModal(true)} className="flex items-center gap-1 rounded-lg bg-primary-600 px-3 py-2 text-sm text-white">
                        <Plus className="h-4 w-4" /> Add Lesson Plan
                      </button>
                    </div>
                    <div className="mt-3 space-y-2">
                      {lessonPlans.length === 0 ? <p className="text-slate-500">No lesson plans yet.</p> : lessonPlans.map((l) => (
                        <div key={l.id} className="rounded-lg border border-slate-200 p-4">
                          <p className="font-medium">{l.title}</p>
                          <p className="text-slate-500 text-sm">{l.planDate}</p>
                          <p className="mt-2 whitespace-pre-wrap text-sm">{l.content?.slice(0, 200)}...</p>
                          <button onClick={() => deleteLessonPlan(l.id)} className="mt-2 text-sm text-red-500 hover:underline">Remove</button>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {activeTab === "attendance" && selectedClassId && (
            <div>
              <div className="mb-4 flex flex-wrap items-center gap-4">
                <label className="text-sm font-medium">Date:</label>
                <input type="date" value={attendanceDate} onChange={(e) => setAttendanceDate(e.target.value)} className="rounded-lg border px-3 py-2" />
                <button onClick={handleSaveAttendance} className="rounded-lg bg-primary-600 px-4 py-2 text-white">Save Attendance</button>
                <button onClick={() => exportAttendanceToExcel(attendanceHistory)} className="flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-sm hover:bg-slate-50">
                  <Download className="h-4 w-4" /> Export Report
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-200">
                      <th className="pb-2 text-left">Student</th>
                      <th className="pb-2 text-left">Status</th>
                      <th className="pb-2 text-left">Remarks</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attendanceRecords.map((r) => (
                      <tr key={r.id} className="border-b border-slate-100">
                        <td className="py-2">{r.firstName} {r.lastName}</td>
                        <td className="py-2">
                          <select
                            value={r.status}
                            onChange={(e) => setAttendanceRecords((prev) => prev.map((x) => (x.id === r.id ? { ...x, status: e.target.value } : x)))}
                            className="rounded border px-2 py-1"
                          >
                            <option value="present">Present</option>
                            <option value="absent">Absent</option>
                            <option value="late">Late</option>
                          </select>
                        </td>
                        <td className="py-2">
                          <input
                            type="text"
                            value={r.remarks ?? ""}
                            onChange={(e) => setAttendanceRecords((prev) => prev.map((x) => (x.id === r.id ? { ...x, remarks: e.target.value } : x)))}
                            placeholder="Remarks"
                            className="w-40 rounded border px-2 py-1"
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="mt-6">
                <h3 className="font-semibold text-slate-900">Attendance History</h3>
                <div className="mt-2 max-h-60 overflow-y-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-slate-200">
                        <th className="pb-2 text-left">Student</th>
                        <th className="pb-2 text-left">Date</th>
                        <th className="pb-2 text-left">Status</th>
                        <th className="pb-2 text-left">Remarks</th>
                      </tr>
                    </thead>
                    <tbody>
                      {attendanceHistory.slice(0, 50).map((r) => (
                        <tr key={r.id} className="border-b border-slate-100">
                          <td className="py-2">{r.studentName}</td>
                          <td className="py-2">{r.date}</td>
                          <td className="py-2 capitalize">{r.status}</td>
                          <td className="py-2 text-slate-500">{r.remarks ?? ""}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === "marks" && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold">Record Marks</h2>
                <button onClick={() => setMarkModal(true)} className="flex items-center gap-1 rounded-lg bg-primary-600 px-3 py-2 text-sm text-white">
                  <Plus className="h-4 w-4" /> Record Mark
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-200">
                      <th className="pb-2 text-left">Student</th>
                      <th className="pb-2 text-left">Subject</th>
                      <th className="pb-2 text-left">Type</th>
                      <th className="pb-2 text-left">Mark</th>
                      <th className="pb-2 text-left">Term</th>
                    </tr>
                  </thead>
                  <tbody>
                    {marks.slice(0, 30).map((m) => (
                      <tr key={m.id} className="border-b border-slate-100">
                        <td className="py-2">{m.studentName}</td>
                        <td className="py-2">{m.subjectName}</td>
                        <td className="py-2 capitalize">{m.type}</td>
                        <td className="py-2">{m.mark}/{m.maxMark}</td>
                        <td className="py-2">{m.term}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "analytics" && selectedClassId && analytics && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-sm text-slate-500">Class Average</p>
                  <p className="text-2xl font-bold text-primary-600">{analytics.classAverage?.toFixed(1) ?? 0}%</p>
                </div>
              </div>
              <div>
                <h3 className="font-semibold text-slate-900">Top Performers</h3>
                <div className="mt-2 space-y-2">
                  {analytics.topPerformers?.slice(0, 10).map((s: any, i: number) => (
                    <div key={s.id} className="flex items-center justify-between rounded-lg bg-emerald-50 px-4 py-2">
                      <span className="font-medium">{i + 1}. {s.name}</span>
                      <span className="font-semibold text-emerald-600">{s.avg?.toFixed(1) ?? 0}%</span>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <h3 className="font-semibold text-slate-900">At-Risk Students</h3>
                {(!analytics.atRisk || analytics.atRisk.length === 0) ? (
                  <p className="mt-2 text-slate-500">No at-risk students.</p>
                ) : (
                  <div className="mt-2 space-y-2">
                    {analytics.atRisk.map((s: any) => (
                      <div key={s.id} className="flex items-center justify-between rounded-lg bg-amber-50 px-4 py-2">
                        <span className="font-medium">{s.name}</span>
                        <span className="font-semibold text-amber-600">At risk</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === "homework" && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold">Homework Assignments</h2>
                <button onClick={() => setHomeworkModal(true)} className="flex items-center gap-1 rounded-lg bg-primary-600 px-3 py-2 text-sm text-white">
                  <Plus className="h-4 w-4" /> Create Assignment
                </button>
              </div>
              <div className="space-y-2">
                {homework.map((h) => (
                  <div key={h.id} className="flex items-center justify-between rounded-lg bg-slate-50 px-4 py-3">
                    <div>
                      <p className="font-medium">{h.title}</p>
                      <p className="text-sm text-slate-500">{h.className} · Due {h.dueDate}</p>
                    </div>
                    <button
                      onClick={() => { setSubmissionsModal(h.id); getHomeworkSubmissions(h.id).then(setSubmissions); }}
                      className="text-primary-600 hover:underline text-sm"
                    >
                      {h.submitted}/{h.totalSubmissions} submitted
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "disciplinary" && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold">Disciplinary Records</h2>
                <button onClick={() => setDisciplinaryModal(true)} className="flex items-center gap-1 rounded-lg bg-primary-600 px-3 py-2 text-sm text-white">
                  <Plus className="h-4 w-4" /> Record Case
                </button>
              </div>
              <div className="space-y-2">
                {disciplinary.map((d) => (
                  <div key={d.id} className="rounded-lg border border-slate-200 p-4">
                    <p className="font-medium">{d.studentName}</p>
                    <p className="text-sm text-slate-500">{d.type} · {d.date}</p>
                    <p className="mt-1 text-sm">{d.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "recommendations" && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold">Student Recommendations</h2>
                <button onClick={() => setRecommendModal(true)} className="flex items-center gap-1 rounded-lg bg-primary-600 px-3 py-2 text-sm text-white">
                  <Plus className="h-4 w-4" /> Add Recommendation
                </button>
              </div>
              <div className="space-y-2">
                {recommendations.map((r) => (
                  <div key={r.id} className={`rounded-lg border p-4 ${r.type === "award" ? "border-emerald-200 bg-emerald-50" : "border-amber-200 bg-amber-50"}`}>
                    <p className="font-medium">{r.studentName}</p>
                    <span className={`text-xs font-medium ${r.type === "award" ? "text-emerald-600" : "text-amber-600"}`}>{r.type}</span>
                    <p className="mt-1 text-sm">{r.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "attendance" && !selectedClassId && <p className="text-slate-500">Select a class to record attendance.</p>}
          {activeTab === "analytics" && !selectedClassId && <p className="text-slate-500">Select a class to view analytics.</p>}
        </div>
      </div>

      {/* Modals */}
      {materialModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-bold">Add Teaching Material</h3>
            <form onSubmit={handleCreateMaterial} className="mt-4 space-y-4">
              <select value={materialForm.classId} onChange={(e) => setMaterialForm((f) => ({ ...f, classId: e.target.value }))} className="w-full rounded-lg border px-4 py-2" required>
                <option value="">Select class</option>
                {(selectedClassId ? [{ id: selectedClassId, name: "Selected class" }] : classesForSelect).map((c: any) => (
                  <option key={c.id} value={c.id}>{c.name || c.className}</option>
                ))}
              </select>
              <select value={materialForm.subjectId} onChange={(e) => setMaterialForm((f) => ({ ...f, subjectId: e.target.value }))} className="w-full rounded-lg border px-4 py-2">
                <option value="">Subject (optional)</option>
                {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
              <input placeholder="Title" value={materialForm.title} onChange={(e) => setMaterialForm((f) => ({ ...f, title: e.target.value }))} className="w-full rounded-lg border px-4 py-2" required />
              <input placeholder="URL (link to Drive, etc.)" value={materialForm.url} onChange={(e) => setMaterialForm((f) => ({ ...f, url: e.target.value }))} className="w-full rounded-lg border px-4 py-2" />
              <textarea placeholder="Description" value={materialForm.description} onChange={(e) => setMaterialForm((f) => ({ ...f, description: e.target.value }))} className="w-full rounded-lg border px-4 py-2" />
              <div className="flex gap-2">
                <button type="button" onClick={() => setMaterialModal(false)} className="flex-1 rounded-lg border py-2">Cancel</button>
                <button type="submit" className="flex-1 rounded-lg bg-primary-600 py-2 text-white">Add</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {lessonModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-bold">Add Lesson Plan</h3>
            <form onSubmit={handleCreateLesson} className="mt-4 space-y-4">
              <select value={lessonForm.classId} onChange={(e) => setLessonForm((f) => ({ ...f, classId: e.target.value }))} className="w-full rounded-lg border px-4 py-2" required>
                <option value="">Select class</option>
                {(selectedClassId ? [{ id: selectedClassId, name: "Selected class" }] : classesForSelect).map((c: any) => (
                  <option key={c.id} value={c.id}>{c.name || c.className}</option>
                ))}
              </select>
              <select value={lessonForm.subjectId} onChange={(e) => setLessonForm((f) => ({ ...f, subjectId: e.target.value }))} className="w-full rounded-lg border px-4 py-2">
                <option value="">Subject (optional)</option>
                {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
              <input placeholder="Title" value={lessonForm.title} onChange={(e) => setLessonForm((f) => ({ ...f, title: e.target.value }))} className="w-full rounded-lg border px-4 py-2" required />
              <input type="date" value={lessonForm.planDate} onChange={(e) => setLessonForm((f) => ({ ...f, planDate: e.target.value }))} className="w-full rounded-lg border px-4 py-2" />
              <textarea placeholder="Content" value={lessonForm.content} onChange={(e) => setLessonForm((f) => ({ ...f, content: e.target.value }))} className="w-full rounded-lg border px-4 py-2 min-h-[100px]" required />
              <div className="flex gap-2">
                <button type="button" onClick={() => setLessonModal(false)} className="flex-1 rounded-lg border py-2">Cancel</button>
                <button type="submit" className="flex-1 rounded-lg bg-primary-600 py-2 text-white">Add</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {markModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-bold">Record Mark</h3>
            <form onSubmit={handleRecordMark} className="mt-4 space-y-4">
              <select value={markForm.studentId} onChange={(e) => setMarkForm((f) => ({ ...f, studentId: e.target.value }))} className="w-full rounded-lg border px-4 py-2" required>
                <option value="">Select student</option>
                {studentsForSelect.map((s) => (
                  <option key={s.id} value={s.id}>{s.firstName} {s.lastName}</option>
                ))}
              </select>
              <select value={markForm.subjectId} onChange={(e) => setMarkForm((f) => ({ ...f, subjectId: e.target.value }))} className="w-full rounded-lg border px-4 py-2" required>
                <option value="">Subject</option>
                {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
              <select value={markForm.type} onChange={(e) => setMarkForm((f) => ({ ...f, type: e.target.value }))} className="w-full rounded-lg border px-4 py-2">
                <option value="exercise">Exercise</option>
                <option value="assignment">Assignment</option>
                <option value="test">Test</option>
                <option value="exam">Exam</option>
              </select>
              <div className="flex gap-2">
                <input type="number" placeholder="Mark" value={markForm.mark || ""} onChange={(e) => setMarkForm((f) => ({ ...f, mark: +e.target.value }))} className="flex-1 rounded-lg border px-4 py-2" required />
                <input type="number" placeholder="Max" value={markForm.maxMark || ""} onChange={(e) => setMarkForm((f) => ({ ...f, maxMark: +e.target.value }))} className="flex-1 rounded-lg border px-4 py-2" required />
              </div>
              <select value={markForm.term} onChange={(e) => setMarkForm((f) => ({ ...f, term: e.target.value }))} className="w-full rounded-lg border px-4 py-2">
                {terms.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
              <div className="flex gap-2">
                <button type="button" onClick={() => setMarkModal(false)} className="flex-1 rounded-lg border py-2">Cancel</button>
                <button type="submit" className="flex-1 rounded-lg bg-primary-600 py-2 text-white">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {homeworkModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-bold">Create Homework Assignment</h3>
            <form onSubmit={handleCreateHomework} className="mt-4 space-y-4">
              <select value={homeworkForm.classId} onChange={(e) => setHomeworkForm((f) => ({ ...f, classId: e.target.value }))} className="w-full rounded-lg border px-4 py-2" required>
                <option value="">Select class</option>
                {classesForSelect.map((c: any) => (
                  <option key={c.classId || c.id} value={c.classId || c.id}>{c.className || c.name}</option>
                ))}
              </select>
              <select value={homeworkForm.subjectId} onChange={(e) => setHomeworkForm((f) => ({ ...f, subjectId: e.target.value }))} className="w-full rounded-lg border px-4 py-2">
                <option value="">Subject (optional)</option>
                {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
              <input placeholder="Title" value={homeworkForm.title} onChange={(e) => setHomeworkForm((f) => ({ ...f, title: e.target.value }))} className="w-full rounded-lg border px-4 py-2" required />
              <input type="date" placeholder="Due date" value={homeworkForm.dueDate} onChange={(e) => setHomeworkForm((f) => ({ ...f, dueDate: e.target.value }))} className="w-full rounded-lg border px-4 py-2" required />
              <textarea placeholder="Description" value={homeworkForm.description} onChange={(e) => setHomeworkForm((f) => ({ ...f, description: e.target.value }))} className="w-full rounded-lg border px-4 py-2" />
              <div className="flex gap-2">
                <button type="button" onClick={() => setHomeworkModal(false)} className="flex-1 rounded-lg border py-2">Cancel</button>
                <button type="submit" className="flex-1 rounded-lg bg-primary-600 py-2 text-white">Create</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {disciplinaryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-bold">Record Disciplinary Case</h3>
            <form onSubmit={handleCreateDisciplinary} className="mt-4 space-y-4">
              <select value={disciplinaryForm.studentId} onChange={(e) => setDisciplinaryForm((f) => ({ ...f, studentId: e.target.value }))} className="w-full rounded-lg border px-4 py-2" required>
                <option value="">Select student</option>
                {studentsForSelect.map((s) => (
                  <option key={s.id} value={s.id}>{s.firstName} {s.lastName}</option>
                ))}
              </select>
              <select value={disciplinaryForm.type} onChange={(e) => setDisciplinaryForm((f) => ({ ...f, type: e.target.value }))} className="w-full rounded-lg border px-4 py-2">
                <option value="verbal_warning">Verbal Warning</option>
                <option value="written_warning">Written Warning</option>
                <option value="suspension">Suspension</option>
                <option value="other">Other</option>
              </select>
              <input type="date" value={disciplinaryForm.date} onChange={(e) => setDisciplinaryForm((f) => ({ ...f, date: e.target.value }))} className="w-full rounded-lg border px-4 py-2" />
              <textarea placeholder="Description" value={disciplinaryForm.description} onChange={(e) => setDisciplinaryForm((f) => ({ ...f, description: e.target.value }))} className="w-full rounded-lg border px-4 py-2" required />
              <div className="flex gap-2">
                <button type="button" onClick={() => setDisciplinaryModal(false)} className="flex-1 rounded-lg border py-2">Cancel</button>
                <button type="submit" className="flex-1 rounded-lg bg-primary-600 py-2 text-white">Record</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {recommendModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-bold">Add Recommendation</h3>
            <form onSubmit={handleCreateRecommendation} className="mt-4 space-y-4">
              <select value={recommendForm.studentId} onChange={(e) => setRecommendForm((f) => ({ ...f, studentId: e.target.value }))} className="w-full rounded-lg border px-4 py-2" required>
                <option value="">Select student</option>
                {studentsForSelect.map((s) => (
                  <option key={s.id} value={s.id}>{s.firstName} {s.lastName}</option>
                ))}
              </select>
              <select value={recommendForm.type} onChange={(e) => setRecommendForm((f) => ({ ...f, type: e.target.value }))} className="w-full rounded-lg border px-4 py-2">
                <option value="award">Award</option>
                <option value="remedial">Remedial</option>
              </select>
              <textarea placeholder="Description" value={recommendForm.description} onChange={(e) => setRecommendForm((f) => ({ ...f, description: e.target.value }))} className="w-full rounded-lg border px-4 py-2" required />
              <div className="flex gap-2">
                <button type="button" onClick={() => setRecommendModal(false)} className="flex-1 rounded-lg border py-2">Cancel</button>
                <button type="submit" className="flex-1 rounded-lg bg-primary-600 py-2 text-white">Add</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {submissionsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">Submissions</h3>
              <button onClick={() => setSubmissionsModal(null)}><X className="h-5 w-5" /></button>
            </div>
            <div className="mt-4 space-y-2 max-h-80 overflow-y-auto">
              {submissions.map((s) => (
                <div key={s.id} className="flex items-center justify-between rounded-lg border px-4 py-2">
                  <span>{s.studentName}</span>
                  <select
                    value={s.status}
                    onChange={(e) => recordHomeworkSubmission(submissionsModal!, s.studentId, e.target.value).then(() => getHomeworkSubmissions(submissionsModal!).then(setSubmissions))}
                    className="rounded border px-2 py-1 text-sm"
                  >
                    <option value="pending">Pending</option>
                    <option value="submitted">Submitted</option>
                    <option value="graded">Graded</option>
                  </select>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
