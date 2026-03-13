"use client";

import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import { Campus, SchoolClass, Subject, Payment, FeeStructure } from "@/types";
import { getCampuses, getClasses, getSubjects, getPayments, getFeeStructures, addPayment as addPaymentAction } from "@/app/actions/app";

interface AppContextType {
  campuses: Campus[];
  classes: SchoolClass[];
  subjects: Subject[];
  payments: Payment[];
  feeStructures: FeeStructure[];
  loading: boolean;
  addPayment: (payment: Omit<Payment, "id">) => Promise<void>;
  refresh: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [campuses, setCampuses] = useState<Campus[]>([]);
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [feeStructures, setFeeStructures] = useState<FeeStructure[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const [campusesData, c, s, p, f] = await Promise.all([
        getCampuses(),
        getClasses(),
        getSubjects(),
        getPayments(),
        getFeeStructures(),
      ]);
      setCampuses(campusesData.map((x) => ({ id: x.id, name: x.name })));
      setClasses(c.map((x) => ({ id: x.id, name: x.name, form: x.form, stream: x.stream, capacity: x.capacity, campusId: x.campusId, campus: x.campus })));
      setSubjects(s.map((x) => ({ id: x.id, name: x.name, code: x.code })));
      setPayments(p);
      setFeeStructures(f);
    } catch {
      setCampuses([]);
      setClasses([]);
      setSubjects([]);
      setPayments([]);
      setFeeStructures([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addPayment = useCallback(async (payment: Omit<Payment, "id">) => {
    await addPaymentAction({
      studentId: payment.studentId,
      amount: payment.amount,
      method: payment.method,
      term: payment.term,
      receiptNo: payment.receiptNo,
    });
    await refresh();
  }, [refresh]);

  const value = React.useMemo(
    () => ({
      campuses,
      classes,
      subjects,
      payments,
      feeStructures,
      loading,
      addPayment,
      refresh,
    }),
    [campuses, classes, subjects, payments, feeStructures, loading, addPayment, refresh]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
