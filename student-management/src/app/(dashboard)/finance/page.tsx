"use client";

import { useState, useEffect } from "react";
import {
  Plus,
  Download,
  TrendingUp,
  TrendingDown,
  Wallet,
  Printer,
  LayoutGrid,
  FileText,
  BarChart3,
  Settings,
  ChevronDown,
  Moon,
  Calendar,
  Star,
  X,
  Shield,
  DollarSign,
  Users,
} from "lucide-react";
import { useUser } from "@clerk/nextjs";
import { useApp } from "@/context/AppContext";
import { useStudents } from "@/context/StudentContext";
import { getPaymentsByDate, getFinancialSummary } from "@/app/actions/app";
import { exportDailyTransactionsToCSV, exportPaymentsToExcel } from "@/lib/export";
import { formatDate } from "@/lib/utils";
import { useRole } from "@/hooks/useRole";

const PAYMENT_METHODS = [
  { value: "cash", label: "Cash" },
  { value: "transfer", label: "Bank Transfer" },
  { value: "mobile_money", label: "Mobile Money" },
];

type PaymentMethod = "cash" | "transfer" | "mobile_money";

type PaymentFormState = {
  studentId: string;
  amount: number;
  method: PaymentMethod;
  term: string;
  receiptNo: string;
  transactionDate: string;
  category: string;
  transactionDescription: string;
  account: string;
};

export default function FinancePage() {
  const { payments, feeStructures, classes, addPayment, refresh } = useApp();
  const { students } = useStudents();
  const role = useRole();
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentForm, setPaymentForm] = useState<PaymentFormState>({
    studentId: "",
    amount: 0,
    method: "cash",
    term: "Term 1 2024",
    receiptNo: `RCP-${Date.now().toString().slice(-6)}`,
    transactionDate: new Date().toISOString().split("T")[0],
    category: "fee_payment",
    transactionDescription: "fee",
    account: "",
  });
  const [studentSearch, setStudentSearch] = useState("");
  const [dailyDate, setDailyDate] = useState(new Date().toISOString().split("T")[0]);
  const [dailyTransactions, setDailyTransactions] = useState<Array<{ receiptNo: string; studentName: string; amount: number; method: string; term: string; date: string }>>([]);
  const [financialSummary, setFinancialSummary] = useState<{ totalReceivable: number; totalPaid: number; amountOwed: number } | null>(null);
  const [receiptData, setReceiptData] = useState<{ receiptNo: string; studentName: string; amount: number; method: string; term: string; date: string } | null>(null);

  const { user } = useUser();
  const isCashier = ["admin", "finance", "cashier"].includes(role);
  const isBursar = ["admin", "finance", "bursar"].includes(role);
  const [activeTab, setActiveTab] = useState<"overview" | "payments" | "reports" | "management">("overview");

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 17) return "Good afternoon";
    return "Good evening";
  };
  const userName = user?.firstName ?? user?.emailAddresses?.[0]?.emailAddress?.split("@")[0] ?? "User";
  const formattedDate = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const filteredStudents = studentSearch
    ? students.filter(
        (s) =>
          `${s.firstName} ${s.lastName}`.toLowerCase().includes(studentSearch.toLowerCase()) ||
          s.studentId.toLowerCase().includes(studentSearch.toLowerCase())
      )
    : students;

  useEffect(() => {
    if (isCashier) {
      getPaymentsByDate(dailyDate).then(setDailyTransactions);
    }
    if (isBursar) {
      getFinancialSummary().then(setFinancialSummary);
    }
  }, [isCashier, isBursar, dailyDate, payments, showPaymentModal]);

  const totalCollected = payments.reduce((sum, p) => sum + p.amount, 0);

  const handleAddPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    const student = students.find((s) => s.id === paymentForm.studentId);
    await addPayment({
      studentId: paymentForm.studentId,
      amount: paymentForm.amount,
      method: paymentForm.method,
      term: paymentForm.term,
      receiptNo: paymentForm.receiptNo,
      date: paymentForm.transactionDate,
    });
    await refresh();
    setShowPaymentModal(false);
    setReceiptData({
      receiptNo: paymentForm.receiptNo,
      studentName: student ? `${student.firstName} ${student.lastName}` : "—",
      amount: paymentForm.amount,
      method: paymentForm.method,
      term: paymentForm.term,
      date: paymentForm.transactionDate,
    });
    setPaymentForm({
      studentId: "",
      amount: 0,
      method: "cash",
      term: "Term 1 2024",
      receiptNo: `RCP-${Date.now().toString().slice(-6)}`,
      transactionDate: new Date().toISOString().split("T")[0],
      category: "fee_payment",
      transactionDescription: "fee",
      account: "",
    });
    setStudentSearch("");
    if (isCashier) getPaymentsByDate(dailyDate).then(setDailyTransactions);
    if (isBursar) getFinancialSummary().then(setFinancialSummary);
  };

  const printReceipt = () => {
    if (!receiptData) return;
    const w = window.open("", "_blank");
    if (!w) return;
    w.document.write(`
      <!DOCTYPE html>
      <html>
        <head><title>Receipt ${receiptData.receiptNo}</title></head>
        <body style="font-family: Arial, sans-serif; padding: 40px; max-width: 320px;">
          <div style="text-align: center; border: 1px solid #333; padding: 24px;">
            <img src="${typeof window !== 'undefined' ? window.location.origin : ''}/mnb-logo.jpeg" alt="MNB College" style="height: 48px; margin-bottom: 12px; object-fit: contain;" onerror="this.style.display='none'" />
            <h2 style="margin: 0 0 8px;">MNB College</h2>
            <p style="margin: 0 0 24px; color: #666;">Fee Payment Receipt</p>
            <hr style="border: none; border-top: 1px dashed #999; margin: 16px 0;" />
            <table style="width: 100%; text-align: left;">
              <tr><td style="padding: 4px 0;">Receipt No:</td><td><strong>${receiptData.receiptNo}</strong></td></tr>
              <tr><td style="padding: 4px 0;">Date:</td><td>${receiptData.date}</td></tr>
              <tr><td style="padding: 4px 0;">Student:</td><td>${receiptData.studentName}</td></tr>
              <tr><td style="padding: 4px 0;">Term:</td><td>${receiptData.term}</td></tr>
              <tr><td style="padding: 4px 0;">Method:</td><td>${receiptData.method.replace("_", " ")}</td></tr>
              <tr><td style="padding: 8px 0;">Amount:</td><td style="font-size: 1.2em;"><strong>$${receiptData.amount.toLocaleString()}</strong></td></tr>
            </table>
            <hr style="border: none; border-top: 1px dashed #999; margin: 16px 0;" />
            <p style="margin: 24px 0 0; font-size: 12px; color: #666;">Thank you for your payment.</p>
          </div>
        </body>
      </html>
    `);
    w.document.close();
    w.focus();
    setTimeout(() => { w.print(); w.close(); }, 250);
  };

  const TABS = [
    { id: "overview" as const, label: "Overview", icon: LayoutGrid },
    { id: "payments" as const, label: "Payments", icon: FileText },
    { id: "reports" as const, label: "Reports", icon: BarChart3 },
    { id: "management" as const, label: "Management", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Top nav bar - white */}
      <nav className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-1">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors ${
                    isActive ? "bg-violet-600 text-white" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-100 text-sm font-semibold text-violet-700">
            {userName.charAt(0).toUpperCase()}
          </div>
        </div>
      </nav>

      {/* Header - dark blue/purple gradient */}
      <header className="bg-gradient-to-br from-slate-800 via-indigo-900 to-violet-900 px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h1 className="flex items-center gap-2 text-2xl font-bold text-white">
                <Moon className="h-6 w-6 text-slate-300" />
                {greeting()}, {userName} <Star className="h-5 w-5 text-amber-400" />
              </h1>
              <p className="mt-2 flex items-center gap-2 text-slate-300">
                <Calendar className="h-4 w-4" />
                {formattedDate}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button className="flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-2 text-sm font-medium text-white backdrop-blur-sm">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                Financial Dashboard
              </button>
              {isCashier && (
                <button
                  onClick={() => setShowPaymentModal(true)}
                  className="flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 font-semibold text-indigo-900 transition hover:bg-slate-100"
                >
                  <Plus className="h-4 w-4" />
                  Record Payment
                </button>
              )}
            </div>
          </div>

          {/* Filter bar */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button className="flex items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-4 py-2 text-sm text-white backdrop-blur-sm">
              All accounts
              <ChevronDown className="h-4 w-4" />
            </button>
            <button className="flex items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-4 py-2 text-sm text-white backdrop-blur-sm">
              {dailyDate}
              <ChevronDown className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Finance Dashboard card - gradient */}
        <div className="mb-10 overflow-hidden rounded-2xl bg-gradient-to-br from-slate-800 via-indigo-900 to-violet-900 p-6 shadow-xl sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h2 className="flex items-center gap-2 text-xl font-bold text-white sm:text-2xl">
                <TrendingUp className="h-6 w-6 text-slate-300" />
                Finance Dashboard <Star className="h-5 w-5 text-amber-400" />
              </h2>
              <p className="mt-2 text-slate-300">
                Real-time income, expense, and liquidity insights
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">
                CONFIDENCE Automated checks
              </span>
              <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">
                COVERAGE Multi-ledger
              </span>
            </div>
          </div>
        </div>
        {/* Overview: Bursar stats */}
        {activeTab === "overview" && isBursar && financialSummary && (
          <div className="mb-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                  <Wallet className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-900">${financialSummary.totalReceivable.toLocaleString()}</p>
                  <p className="text-sm text-slate-500">Total Receivable</p>
                </div>
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
                  <TrendingUp className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-emerald-600">${financialSummary.totalPaid.toLocaleString()}</p>
                  <p className="text-sm text-slate-500">Total Paid</p>
                </div>
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
                  <TrendingDown className="h-6 w-6" />
                </div>
                <div>
                  <p className={`text-2xl font-bold ${financialSummary.amountOwed > 0 ? "text-amber-600" : "text-slate-900"}`}>
                    ${financialSummary.amountOwed.toLocaleString()}
                  </p>
                  <p className="text-sm text-slate-500">Amount Owed</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Payments: Daily Transaction Report */}
        {activeTab === "payments" && isCashier && (
          <div className="mb-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-soft">
            <h2 className="text-lg font-semibold text-slate-900">Daily Transaction Report</h2>
            <p className="text-sm text-slate-500">View and export transactions for a specific date</p>
            <div className="mt-4 flex flex-wrap items-center gap-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Date</label>
                <input
                  type="date"
                  value={dailyDate}
                  onChange={(e) => {
                    setDailyDate(e.target.value);
                    getPaymentsByDate(e.target.value).then(setDailyTransactions);
                  }}
                  className="rounded-lg border border-slate-300 px-4 py-2"
                />
              </div>
              <button
                onClick={() => exportDailyTransactionsToCSV(dailyTransactions)}
                className="mt-6 flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-sm hover:bg-slate-50"
              >
                <Download className="h-4 w-4" />
                Export Report
              </button>
            </div>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-left">
                    <th className="pb-2 font-medium">Receipt</th>
                    <th className="pb-2 font-medium">Student</th>
                    <th className="pb-2 font-medium">Amount</th>
                    <th className="pb-2 font-medium">Method</th>
                    <th className="pb-2 font-medium">Term</th>
                  </tr>
                </thead>
                <tbody>
                  {dailyTransactions.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-500">
                        No transactions for this date
                      </td>
                    </tr>
                  ) : (
                    dailyTransactions.map((t) => (
                      <tr key={t.receiptNo + t.studentName} className="border-b border-slate-100">
                        <td className="py-2 font-mono">{t.receiptNo}</td>
                        <td className="py-2">{t.studentName}</td>
                        <td className="py-2 font-semibold text-emerald-600">${t.amount}</td>
                        <td className="py-2">{t.method.replace("_", " ")}</td>
                        <td className="py-2">{t.term}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
              {dailyTransactions.length > 0 && (
                <p className="mt-2 text-sm text-slate-500">
                  Day total: ${dailyTransactions.reduce((s, t) => s + t.amount, 0).toLocaleString()}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Payments: Payment history & fee structure */}
        {activeTab === "payments" && (
        <div className="mb-10 grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white shadow-soft">
            <div className="border-b border-slate-200 px-6 py-4">
              <h2 className="text-lg font-semibold text-slate-900">Payment History</h2>
              <p className="text-sm text-slate-500">All fees collected</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50">
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500">Receipt</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500">Student</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500">Amount</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500">Method</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500">Date</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500">Term</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((p) => {
                    const student = students.find((s) => s.id === p.studentId);
                    return (
                      <tr key={p.id} className="border-b border-slate-100 hover:bg-slate-50">
                        <td className="px-6 py-4 font-mono text-sm">{p.receiptNo}</td>
                        <td className="px-6 py-4">
                          {student ? `${student.firstName} ${student.lastName}` : p.studentId}
                        </td>
                        <td className="px-6 py-4 font-semibold text-emerald-600">${p.amount}</td>
                        <td className="px-6 py-4">
                          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs">
                            {p.method.replace("_", " ")}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-slate-600">{formatDate(p.date)}</td>
                        <td className="px-6 py-4 text-slate-600">{p.term}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft">
            <h2 className="text-lg font-semibold text-slate-900">Fee Structure by Class</h2>
            <div className="mt-4 space-y-2">
              {feeStructures.map((f) => {
                const cls = classes.find((c) => c.id === f.classId);
                return (
                  <div key={f.id} className="flex items-center justify-between rounded-lg bg-slate-50 px-4 py-3">
                    <span className="font-medium">{cls?.name || f.classId}</span>
                    <span className="text-slate-600">{f.term}: ${f.amount}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        )}

        {/* Reports: Export options */}
        {activeTab === "reports" && (
          <div className="mb-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">Export Reports</h2>
            <p className="mt-1 text-sm text-slate-500">Download financial data</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <button
                onClick={() => exportDailyTransactionsToCSV(dailyTransactions)}
                className="flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium hover:bg-slate-50"
              >
                <Download className="h-4 w-4" />
                Daily Transactions (CSV)
              </button>
              <button
                onClick={() => exportPaymentsToExcel(payments)}
                className="flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium hover:bg-slate-50"
              >
                <Download className="h-4 w-4" />
                All Payments (CSV)
              </button>
            </div>
          </div>
        )}

        {/* Management: Fee structure */}
        {activeTab === "management" && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">Fee Structure by Class</h2>
            <div className="mt-4 space-y-2">
              {feeStructures.map((f) => {
                const cls = classes.find((c) => c.id === f.classId);
                return (
                  <div key={f.id} className="flex items-center justify-between rounded-lg bg-slate-50 px-4 py-3">
                    <span className="font-medium">{cls?.name || f.classId}</span>
                    <span className="text-slate-600">{f.term}: ${f.amount}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {showPaymentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/60 p-4">
          <div className="w-full max-w-2xl rounded-2xl border border-slate-200 bg-white shadow-2xl">
            {/* Header */}
            <div className="flex items-start justify-between border-b border-slate-200 px-6 pt-6 pb-4">
              <div>
                <h3 className="text-xl font-bold text-slate-900">New Transaction</h3>
                <p className="mt-1 text-sm text-slate-500">Create a new transaction to organize your transactions.</p>
              </div>
              <button
                onClick={() => setShowPaymentModal(false)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* CASHIER • TRANSACTION DESK Banner */}
            <div className="mx-6 mt-4 flex items-center gap-3 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-4">
              <Shield className="h-6 w-6 text-white" />
              <span className="text-lg font-bold text-white">CASHIER • TRANSACTION DESK</span>
            </div>

            <form onSubmit={handleAddPayment} className="space-y-6 p-6">
              {/* SCHEDULE & LEDGER - Date & Allocation */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Schedule & Ledger</p>
                <h4 className="mt-2 flex items-center gap-2 text-base font-bold text-slate-900">
                  <Calendar className="h-4 w-4 text-slate-500" />
                  Date & Allocation
                </h4>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">Transaction Date</label>
                    <input
                      type="date"
                      value={paymentForm.transactionDate}
                      onChange={(e) => setPaymentForm((f) => ({ ...f, transactionDate: e.target.value }))}
                      className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">Account / Term</label>
                    <select
                      value={paymentForm.term}
                      onChange={(e) => setPaymentForm((f) => ({ ...f, term: e.target.value }))}
                      className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-slate-700"
                    >
                      <option value="Term 1 2024">Term 1 2024</option>
                      <option value="Term 2 2024">Term 2 2024</option>
                      <option value="Term 3 2024">Term 3 2024</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* CATEGORIZATION - Category & Reference */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Categorization</p>
                <h4 className="mt-2 flex items-center gap-2 text-base font-bold text-slate-900">
                  <FileText className="h-4 w-4 text-slate-500" />
                  Category & Reference
                </h4>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">Category</label>
                    <select
                      value={paymentForm.category}
                      onChange={(e) => setPaymentForm((f) => ({ ...f, category: e.target.value }))}
                      className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-slate-700"
                    >
                      <option value="fee_payment">Fee Payment</option>
                      <option value="tuition">Tuition</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">Transaction Description</label>
                    <select
                      value={paymentForm.method}
                      onChange={(e) => setPaymentForm((f) => ({ ...f, method: e.target.value as PaymentMethod }))}
                      className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-slate-700"
                    >
                      {PAYMENT_METHODS.map((m) => (
                        <option key={m.value} value={m.value}>{m.label}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* AMOUNT & CONTROLS - Payment Details */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Amount & Controls</p>
                <h4 className="mt-2 flex items-center gap-2 text-base font-bold text-slate-900">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-pink-100">
                    <DollarSign className="h-4 w-4 text-pink-600" />
                  </div>
                  Payment Details
                </h4>
                <div className="mt-4">
                  <label className="mb-1 block text-sm font-medium text-slate-700">Amount</label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="0.01"
                    placeholder="0.00"
                    value={paymentForm.amount || ""}
                    onChange={(e) => setPaymentForm((f) => ({ ...f, amount: parseFloat(e.target.value) || 0 }))}
                    className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5"
                  />
                </div>
              </div>

              {/* RECIPIENT - Payee & Student Mapping */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Recipient</p>
                <h4 className="mt-2 flex items-center gap-2 text-base font-bold text-slate-900">
                  <Users className="h-4 w-4 text-slate-500" />
                  Payee & Student Mapping
                </h4>
                <div className="mt-4 space-y-4">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">Search student</label>
                    <input
                      type="text"
                      placeholder="Type student name or ID..."
                      value={studentSearch}
                      onChange={(e) => setStudentSearch(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">Payee (Student)</label>
                    <select
                      required
                      value={paymentForm.studentId}
                      onChange={(e) => setPaymentForm((f) => ({ ...f, studentId: e.target.value }))}
                      className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-slate-700"
                    >
                      <option value="">Select payee (student)</option>
                      {filteredStudents.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.firstName} {s.lastName} ({s.studentId})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="rounded-xl bg-slate-900 px-6 py-3 font-semibold text-white transition hover:bg-slate-800"
                >
                  Create transaction
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {receiptData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60">
          <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-slate-900">Payment Receipt</h3>
            <div className="mt-4 rounded-lg border border-slate-200 p-4">
              <p className="text-sm text-slate-500">Receipt No.</p>
              <p className="font-mono font-semibold">{receiptData.receiptNo}</p>
              <p className="mt-3 text-sm text-slate-500">Student</p>
              <p className="font-medium">{receiptData.studentName}</p>
              <p className="mt-2 text-sm text-slate-500">Amount</p>
              <p className="text-xl font-bold text-emerald-600">${receiptData.amount.toLocaleString()}</p>
              <p className="mt-2 text-sm text-slate-500">{receiptData.term} · {receiptData.method.replace("_", " ")} · {receiptData.date}</p>
            </div>
            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setReceiptData(null)}
                className="flex-1 rounded-lg border border-slate-300 py-2.5 font-medium"
              >
                Done
              </button>
              <button
                onClick={printReceipt}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary-600 py-2.5 font-medium text-white hover:bg-primary-700"
              >
                <Printer className="h-4 w-4" />
                Print Receipt
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
