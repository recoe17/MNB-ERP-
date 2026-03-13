function toCSV(data: Record<string, unknown>[], headers: string[]) {
  const rows = data.map((row) =>
    headers.map((h) => {
      const v = row[h];
      const s = String(v ?? "");
      return s.includes(",") || s.includes('"') ? `"${s.replace(/"/g, '""')}"` : s;
    }).join(",")
  );
  return [headers.join(","), ...rows].join("\n");
}

function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportToExcel(data: Record<string, unknown>[], filename: string, headers: string[]) {
  const csv = toCSV(data, headers);
  downloadFile("\uFEFF" + csv, `${filename}.csv`, "text/csv;charset=utf-8");
}

export function exportStudentsToExcel(
  students: Array<{ firstName: string; lastName: string; studentId: string; email: string; major: string; enrollmentStatus: string }>
) {
  const headers = ["First Name", "Last Name", "Student ID", "Email", "Major", "Status"];
  const data = students.map((s) => ({
    "First Name": s.firstName,
    "Last Name": s.lastName,
    "Student ID": s.studentId,
    Email: s.email,
    Major: s.major,
    Status: s.enrollmentStatus,
  }));
  exportToExcel(data, "students-report", headers);
}

export function exportPaymentsToExcel(
  payments: Array<{ receiptNo: string; studentId: string; amount: number; date: string; method: string; term: string }>
) {
  const headers = ["Receipt", "Student ID", "Amount", "Date", "Method", "Term"];
  const data = payments.map((p) => ({
    Receipt: p.receiptNo,
    "Student ID": p.studentId,
    Amount: p.amount,
    Date: p.date,
    Method: p.method,
    Term: p.term,
  }));
  exportToExcel(data, "payments-report", headers);
}

export function exportDailyTransactionsToCSV(
  transactions: Array<{ receiptNo: string; studentName: string; amount: number; method: string; term: string; date: string }>
) {
  const headers = ["Receipt", "Student", "Amount", "Method", "Term", "Date"];
  const data = transactions.map((t) => ({
    Receipt: t.receiptNo,
    Student: t.studentName,
    Amount: t.amount,
    Method: t.method,
    Term: t.term,
    Date: t.date,
  }));
  exportToExcel(data, "daily-transactions", headers);
}

export function exportAttendanceToExcel(
  records: Array<{ studentName: string; date: string; status: string; remarks?: string | null }>
) {
  const headers = ["Student", "Date", "Status", "Remarks"];
  const data = records.map((r) => ({
    Student: r.studentName,
    Date: r.date,
    Status: r.status,
    Remarks: r.remarks ?? "",
  }));
  exportToExcel(data, "attendance-report", headers);
}
