import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  collection,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
  signInWithGoogle,
  signOutUser,
} from '../firebase';
import {
  BrsWorkbookData,
  ClosePeriodRecord,
  CurrencyCode,
  CustomJournalEntry,
  FinancialInputs,
  PeriodStatus,
  TaskProgressRecord,
  TaskStatus,
} from '../types';
import {
  DEFAULT_BRS_DATA,
  DEFAULT_CUSTOM_JOURNALS,
  DEFAULT_FINANCIAL_INPUTS,
} from '../utils/financialEngine';
import { createSafeId } from '../utils/formatters';

const LOCAL_STORAGE_KEY = 'closeledger_local_workspace_v1';

interface LocalWorkspaceSnapshot {
  periods: ClosePeriodRecord[];
  activePeriodId: string;
  progressByPeriod: Record<string, Record<string, TaskProgressRecord>>;
  statementsByPeriod: Record<string, FinancialInputs>;
  brsByPeriod: Record<string, BrsWorkbookData>;
  journalsByPeriod: Record<string, CustomJournalEntry[]>;
}

function createInitialLocalSnapshot(): LocalWorkspaceSnapshot {
  const defaultPeriodId = 'period_dec_2026';
  return {
    periods: [
      {
        id: defaultPeriodId,
        ownerId: 'local_guest',
        name: 'December 2026',
        entityName: 'Apex Trading Co.',
        currency: 'USD',
        status: 'open',
        preparerName: '',
        reviewerName: '',
        signOffNotes: '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ],
    activePeriodId: defaultPeriodId,
    progressByPeriod: {
      [defaultPeriodId]: {
        p1_1: {
          taskId: 'p1_1',
          status: 'finalized',
          notes: 'Close calendar sent to Sales, Warehouse, and HR on Dec 28.',
          checkedMicroSteps: ['0', '1', '2', '3'],
        },
        p1_2: {
          taskId: 'p1_2',
          status: 'in_progress',
          notes: 'Checking final Dec 31 dispatch notes against invoice batch.',
          checkedMicroSteps: ['0', '1'],
        },
      },
    },
    statementsByPeriod: {
      [defaultPeriodId]: { ...DEFAULT_FINANCIAL_INPUTS },
    },
    brsByPeriod: {
      [defaultPeriodId]: { ...DEFAULT_BRS_DATA },
    },
    journalsByPeriod: {
      [defaultPeriodId]: [...DEFAULT_CUSTOM_JOURNALS],
    },
  };
}

function loadLocalSnapshot(): LocalWorkspaceSnapshot {
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return createInitialLocalSnapshot();
    const parsed = JSON.parse(raw) as LocalWorkspaceSnapshot;
    if (!parsed.periods || parsed.periods.length === 0) {
      return createInitialLocalSnapshot();
    }
    return parsed;
  } catch {
    return createInitialLocalSnapshot();
  }
}

function persistLocalSnapshot(snapshot: LocalWorkspaceSnapshot) {
  try {
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(snapshot));
  } catch {
    // Ignore storage quota issues in restricted browsers
  }
}

export function useCloseWorkspace() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [loadingCloud, setLoadingCloud] = useState(false);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);

  const [localStore, setLocalStore] = useState<LocalWorkspaceSnapshot>(() =>
    loadLocalSnapshot()
  );

  // Active state exposed to UI
  const [periods, setPeriods] = useState<ClosePeriodRecord[]>(localStore.periods);
  const [activePeriodId, setActivePeriodId] = useState<string>(localStore.activePeriodId);
  const [taskProgress, setTaskProgress] = useState<Record<string, TaskProgressRecord>>(
    localStore.progressByPeriod[localStore.activePeriodId] || {}
  );
  const [financialInputs, setFinancialInputs] = useState<FinancialInputs>(
    localStore.statementsByPeriod[localStore.activePeriodId] || { ...DEFAULT_FINANCIAL_INPUTS }
  );
  const [brsData, setBrsData] = useState<BrsWorkbookData>(
    localStore.brsByPeriod[localStore.activePeriodId] || { ...DEFAULT_BRS_DATA }
  );
  const [customJournals, setCustomJournals] = useState<CustomJournalEntry[]>(
    localStore.journalsByPeriod[localStore.activePeriodId] || [...DEFAULT_CUSTOM_JOURNALS]
  );

  const activePeriod =
    periods.find((p) => p.id === activePeriodId) || periods[0];

  const isLocked = activePeriod?.status === 'finalized';

  const flashNotice = useCallback((msg: string) => {
    setSyncNotice(msg);
    window.setTimeout(() => {
      setSyncNotice((prev) => (prev === msg ? null : prev));
    }, 3000);
  }, []);

  // Watch Firebase Auth
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  // Load subcollections for a specific cloud period
  const loadCloudPeriodDetails = useCallback(
    async (uid: string, periodId: string) => {
      setLoadingCloud(true);
      try {
        const progressPath = `closePeriods/${periodId}/taskProgress`;
        const progressQuery = query(
          collection(db, progressPath),
          where('ownerId', '==', uid),
          limit(60)
        );
        const progressSnap = await getDocs(progressQuery);
        const progressMap: Record<string, TaskProgressRecord> = {};
        progressSnap.forEach((docSnap) => {
          const d = docSnap.data();
          progressMap[docSnap.id] = {
            taskId: String(d.taskId || docSnap.id),
            status: (d.status as TaskStatus) || 'not_started',
            notes: String(d.notes || ''),
            checkedMicroSteps: Array.isArray(d.checkedMicroSteps)
              ? d.checkedMicroSteps.map(String)
              : [],
          };
        });
        setTaskProgress(progressMap);

        const wbPath = `closePeriods/${periodId}/workbooks`;
        const wbQuery = query(
          collection(db, wbPath),
          where('ownerId', '==', uid),
          limit(10)
        );
        const wbSnap = await getDocs(wbQuery);
        let loadedStatements: FinancialInputs = { ...DEFAULT_FINANCIAL_INPUTS };
        let loadedBrs: BrsWorkbookData = { ...DEFAULT_BRS_DATA };
        let loadedJournals: CustomJournalEntry[] = [...DEFAULT_CUSTOM_JOURNALS];

        wbSnap.forEach((docSnap) => {
          const d = docSnap.data();
          if (docSnap.id === 'statements' && d.data && typeof d.data === 'object') {
            loadedStatements = { ...DEFAULT_FINANCIAL_INPUTS, ...(d.data as Partial<FinancialInputs>) };
          } else if (docSnap.id === 'brs' && d.data && typeof d.data === 'object') {
            loadedBrs = { ...DEFAULT_BRS_DATA, ...(d.data as Partial<BrsWorkbookData>) };
          } else if (docSnap.id === 'journals' && d.data && Array.isArray(d.data.entries)) {
            loadedJournals = d.data.entries as CustomJournalEntry[];
          }
        });

        setFinancialInputs(loadedStatements);
        setBrsData(loadedBrs);
        setCustomJournals(loadedJournals);
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, `closePeriods/${periodId}`);
      } finally {
        setLoadingCloud(false);
      }
    },
    []
  );

  // Load cloud periods on sign-in, or revert to local store on sign-out
  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      const snap = loadLocalSnapshot();
      setLocalStore(snap);
      setPeriods(snap.periods);
      setActivePeriodId(snap.activePeriodId);
      setTaskProgress(snap.progressByPeriod[snap.activePeriodId] || {});
      setFinancialInputs(
        snap.statementsByPeriod[snap.activePeriodId] || { ...DEFAULT_FINANCIAL_INPUTS }
      );
      setBrsData(snap.brsByPeriod[snap.activePeriodId] || { ...DEFAULT_BRS_DATA });
      setCustomJournals(
        snap.journalsByPeriod[snap.activePeriodId] || [...DEFAULT_CUSTOM_JOURNALS]
      );
      return;
    }

    let cancelled = false;
    const initCloud = async () => {
      setLoadingCloud(true);
      const path = 'closePeriods';
      try {
        const q = query(
          collection(db, path),
          where('ownerId', '==', user.uid),
          limit(25)
        );
        const snap = await getDocs(q);
        if (cancelled) return;

        if (snap.empty) {
          // Create initial period for first-time cloud user
          const newId = createSafeId('period');
          const initialPayload = {
            ownerId: user.uid,
            name: 'December 2026',
            entityName: 'Apex Trading Co.',
            currency: 'USD' as CurrencyCode,
            status: 'open' as PeriodStatus,
            preparerName: (user.displayName || '').slice(0, 80),
            reviewerName: '',
            signOffNotes: '',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          await setDoc(doc(db, path, newId), initialPayload);
          const createdRecord: ClosePeriodRecord = {
            id: newId,
            ownerId: user.uid,
            name: initialPayload.name,
            entityName: initialPayload.entityName,
            currency: initialPayload.currency,
            status: 'open',
            preparerName: initialPayload.preparerName,
            reviewerName: '',
            signOffNotes: '',
          };
          if (!cancelled) {
            setPeriods([createdRecord]);
            setActivePeriodId(newId);
            setTaskProgress({});
            setFinancialInputs({ ...DEFAULT_FINANCIAL_INPUTS });
            setBrsData({ ...DEFAULT_BRS_DATA });
            setCustomJournals([...DEFAULT_CUSTOM_JOURNALS]);
            flashNotice('Cloud workspace initialized for December 2026');
          }
        } else {
          const loaded: ClosePeriodRecord[] = snap.docs.map((d) => {
            const raw = d.data();
            return {
              id: d.id,
              ownerId: String(raw.ownerId || user.uid),
              name: String(raw.name || 'Untitled Period'),
              entityName: String(raw.entityName || 'Company'),
              currency: (raw.currency as CurrencyCode) || 'USD',
              status: (raw.status as PeriodStatus) || 'open',
              preparerName: String(raw.preparerName || ''),
              reviewerName: String(raw.reviewerName || ''),
              signOffNotes: String(raw.signOffNotes || ''),
            };
          });
          setPeriods(loaded);
          const firstId = loaded[0].id;
          setActivePeriodId(firstId);
          await loadCloudPeriodDetails(user.uid, firstId);
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, path);
      } finally {
        if (!cancelled) setLoadingCloud(false);
      }
    };

    void initCloud();
    return () => {
      cancelled = true;
    };
  }, [authReady, user, loadCloudPeriodDetails, flashNotice]);

  // Switch reporting period
  const selectPeriod = useCallback(
    async (periodId: string) => {
      setActivePeriodId(periodId);
      if (user) {
        await loadCloudPeriodDetails(user.uid, periodId);
      } else {
        setTaskProgress(localStore.progressByPeriod[periodId] || {});
        setFinancialInputs(
          localStore.statementsByPeriod[periodId] || { ...DEFAULT_FINANCIAL_INPUTS }
        );
        setBrsData(localStore.brsByPeriod[periodId] || { ...DEFAULT_BRS_DATA });
        setCustomJournals(
          localStore.journalsByPeriod[periodId] || [...DEFAULT_CUSTOM_JOURNALS]
        );
        const updated: LocalWorkspaceSnapshot = {
          ...localStore,
          activePeriodId: periodId,
        };
        setLocalStore(updated);
        persistLocalSnapshot(updated);
      }
    },
    [user, loadCloudPeriodDetails, localStore]
  );

  // Create new monthly reporting period
  const createPeriod = useCallback(
    async (name: string, entityName: string, currency: CurrencyCode) => {
      const cleanName = name.trim().slice(0, 60) || 'January 2027';
      const cleanEntity = entityName.trim().slice(0, 80) || 'Apex Trading Co.';
      const newId = createSafeId('period');

      if (user) {
        const path = `closePeriods/${newId}`;
        try {
          await setDoc(doc(db, 'closePeriods', newId), {
            ownerId: user.uid,
            name: cleanName,
            entityName: cleanEntity,
            currency,
            status: 'open',
            preparerName: (user.displayName || '').slice(0, 80),
            reviewerName: '',
            signOffNotes: '',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          const record: ClosePeriodRecord = {
            id: newId,
            ownerId: user.uid,
            name: cleanName,
            entityName: cleanEntity,
            currency,
            status: 'open',
            preparerName: (user.displayName || '').slice(0, 80),
            reviewerName: '',
            signOffNotes: '',
          };
          setPeriods((prev) => [record, ...prev]);
          setActivePeriodId(newId);
          setTaskProgress({});
          setFinancialInputs({ ...DEFAULT_FINANCIAL_INPUTS });
          setBrsData({ ...DEFAULT_BRS_DATA });
          setCustomJournals([...DEFAULT_CUSTOM_JOURNALS]);
          flashNotice(`Created period ${cleanName}`);
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, path);
        }
      } else {
        const record: ClosePeriodRecord = {
          id: newId,
          ownerId: 'local_guest',
          name: cleanName,
          entityName: cleanEntity,
          currency,
          status: 'open',
          preparerName: '',
          reviewerName: '',
          signOffNotes: '',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        const updated: LocalWorkspaceSnapshot = {
          ...localStore,
          periods: [record, ...localStore.periods],
          activePeriodId: newId,
          progressByPeriod: { ...localStore.progressByPeriod, [newId]: {} },
          statementsByPeriod: {
            ...localStore.statementsByPeriod,
            [newId]: { ...DEFAULT_FINANCIAL_INPUTS },
          },
          brsByPeriod: {
            ...localStore.brsByPeriod,
            [newId]: { ...DEFAULT_BRS_DATA },
          },
          journalsByPeriod: {
            ...localStore.journalsByPeriod,
            [newId]: [...DEFAULT_CUSTOM_JOURNALS],
          },
        };
        setLocalStore(updated);
        persistLocalSnapshot(updated);
        setPeriods(updated.periods);
        setActivePeriodId(newId);
        setTaskProgress({});
        setFinancialInputs({ ...DEFAULT_FINANCIAL_INPUTS });
        setBrsData({ ...DEFAULT_BRS_DATA });
        setCustomJournals([...DEFAULT_CUSTOM_JOURNALS]);
        flashNotice(`Created period ${cleanName}`);
      }
    },
    [user, localStore, flashNotice]
  );

  // Update task progress (status, micro-steps, or notes)
  const saveTaskProgress = useCallback(
    async (
      taskId: string,
      patch: Partial<Pick<TaskProgressRecord, 'status' | 'notes' | 'checkedMicroSteps'>>
    ) => {
      if (!activePeriod || activePeriod.status === 'finalized') return;
      const existingRec = taskProgress[taskId] || {
        taskId,
        status: 'not_started' as TaskStatus,
        notes: '',
        checkedMicroSteps: [],
      };
      const nextRec: TaskProgressRecord = {
        taskId,
        status: patch.status ?? existingRec.status,
        notes: (patch.notes ?? existingRec.notes).slice(0, 2000),
        checkedMicroSteps: (patch.checkedMicroSteps ?? existingRec.checkedMicroSteps).slice(0, 20),
      };

      setTaskProgress((prev) => ({ ...prev, [taskId]: nextRec }));

      if (user) {
        const path = `closePeriods/${activePeriod.id}/taskProgress/${taskId}`;
        try {
          await setDoc(doc(db, 'closePeriods', activePeriod.id, 'taskProgress', taskId), {
            ownerId: user.uid,
            periodId: activePeriod.id,
            taskId,
            status: nextRec.status,
            notes: nextRec.notes,
            checkedMicroSteps: nextRec.checkedMicroSteps,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, path);
        }
      } else {
        const nextProgressMap = {
          ...(localStore.progressByPeriod[activePeriod.id] || {}),
          [taskId]: nextRec,
        };
        const updated: LocalWorkspaceSnapshot = {
          ...localStore,
          progressByPeriod: {
            ...localStore.progressByPeriod,
            [activePeriod.id]: nextProgressMap,
          },
        };
        setLocalStore(updated);
        persistLocalSnapshot(updated);
      }
    },
    [activePeriod, taskProgress, user, localStore]
  );

  // Save financial statement inputs workbook
  const saveFinancialInputs = useCallback(
    async (nextInputs: FinancialInputs) => {
      if (!activePeriod || activePeriod.status === 'finalized') return;
      setFinancialInputs(nextInputs);

      if (user) {
        const path = `closePeriods/${activePeriod.id}/workbooks/statements`;
        try {
          await setDoc(doc(db, 'closePeriods', activePeriod.id, 'workbooks', 'statements'), {
            ownerId: user.uid,
            periodId: activePeriod.id,
            workbookType: 'statements',
            data: nextInputs,
            updatedAt: serverTimestamp(),
          });
          flashNotice('Financial statements saved to cloud');
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, path);
        }
      } else {
        const updated: LocalWorkspaceSnapshot = {
          ...localStore,
          statementsByPeriod: {
            ...localStore.statementsByPeriod,
            [activePeriod.id]: nextInputs,
          },
        };
        setLocalStore(updated);
        persistLocalSnapshot(updated);
        flashNotice('Financial statements saved locally');
      }
    },
    [activePeriod, user, localStore, flashNotice]
  );

  // Save BRS workbook
  const saveBrsData = useCallback(
    async (nextBrs: BrsWorkbookData) => {
      if (!activePeriod || activePeriod.status === 'finalized') return;
      setBrsData(nextBrs);

      if (user) {
        const path = `closePeriods/${activePeriod.id}/workbooks/brs`;
        try {
          await setDoc(doc(db, 'closePeriods', activePeriod.id, 'workbooks', 'brs'), {
            ownerId: user.uid,
            periodId: activePeriod.id,
            workbookType: 'brs',
            data: {
              bankName: nextBrs.bankName.slice(0, 120),
              statementDate: nextBrs.statementDate.slice(0, 40),
              balanceAsPerCashBook: nextBrs.balanceAsPerCashBook,
              balanceAsPerBankStatement: nextBrs.balanceAsPerBankStatement,
              items: nextBrs.items.slice(0, 50),
            },
            updatedAt: serverTimestamp(),
          });
          flashNotice('BRS working paper saved');
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, path);
        }
      } else {
        const updated: LocalWorkspaceSnapshot = {
          ...localStore,
          brsByPeriod: {
            ...localStore.brsByPeriod,
            [activePeriod.id]: nextBrs,
          },
        };
        setLocalStore(updated);
        persistLocalSnapshot(updated);
        flashNotice('BRS working paper saved');
      }
    },
    [activePeriod, user, localStore, flashNotice]
  );

  // Save Custom Journal Entries workbook
  const saveCustomJournals = useCallback(
    async (nextEntries: CustomJournalEntry[]) => {
      if (!activePeriod || activePeriod.status === 'finalized') return;
      const bounded = nextEntries.slice(0, 60);
      setCustomJournals(bounded);

      if (user) {
        const path = `closePeriods/${activePeriod.id}/workbooks/journals`;
        try {
          await setDoc(doc(db, 'closePeriods', activePeriod.id, 'workbooks', 'journals'), {
            ownerId: user.uid,
            periodId: activePeriod.id,
            workbookType: 'journals',
            data: { entries: bounded },
            updatedAt: serverTimestamp(),
          });
          flashNotice('Journal entries saved');
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, path);
        }
      } else {
        const updated: LocalWorkspaceSnapshot = {
          ...localStore,
          journalsByPeriod: {
            ...localStore.journalsByPeriod,
            [activePeriod.id]: bounded,
          },
        };
        setLocalStore(updated);
        persistLocalSnapshot(updated);
        flashNotice('Journal entries saved');
      }
    },
    [activePeriod, user, localStore, flashNotice]
  );

  // Update period metadata or transition status (open -> in_review -> finalized)
  const updatePeriodDetails = useCallback(
    async (
      patch: Partial<
        Pick<
          ClosePeriodRecord,
          'name' | 'entityName' | 'currency' | 'status' | 'preparerName' | 'reviewerName' | 'signOffNotes'
        >
      >
    ) => {
      if (!activePeriod || activePeriod.status === 'finalized') return;

      const nextPeriod: ClosePeriodRecord = {
        ...activePeriod,
        name: (patch.name ?? activePeriod.name).slice(0, 60),
        entityName: (patch.entityName ?? activePeriod.entityName).slice(0, 80),
        currency: patch.currency ?? activePeriod.currency,
        status: patch.status ?? activePeriod.status,
        preparerName: (patch.preparerName ?? activePeriod.preparerName).slice(0, 80),
        reviewerName: (patch.reviewerName ?? activePeriod.reviewerName).slice(0, 80),
        signOffNotes: (patch.signOffNotes ?? activePeriod.signOffNotes).slice(0, 1000),
      };

      setPeriods((prev) =>
        prev.map((p) => (p.id === activePeriod.id ? nextPeriod : p))
      );

      if (user) {
        const path = `closePeriods/${activePeriod.id}`;
        try {
          const isStatusChange = nextPeriod.status !== activePeriod.status;
          if (isStatusChange && nextPeriod.status === 'open') {
            await updateDoc(doc(db, 'closePeriods', activePeriod.id), {
              status: 'open',
              signOffNotes: nextPeriod.signOffNotes,
              updatedAt: serverTimestamp(),
            });
          } else if (isStatusChange) {
            await updateDoc(doc(db, 'closePeriods', activePeriod.id), {
              status: nextPeriod.status,
              preparerName: nextPeriod.preparerName,
              reviewerName: nextPeriod.reviewerName,
              signOffNotes: nextPeriod.signOffNotes,
              updatedAt: serverTimestamp(),
            });
          } else {
            await updateDoc(doc(db, 'closePeriods', activePeriod.id), {
              name: nextPeriod.name,
              entityName: nextPeriod.entityName,
              currency: nextPeriod.currency,
              preparerName: nextPeriod.preparerName,
              reviewerName: nextPeriod.reviewerName,
              signOffNotes: nextPeriod.signOffNotes,
              updatedAt: serverTimestamp(),
            });
          }
          flashNotice(
            nextPeriod.status === 'finalized'
              ? `${nextPeriod.name} finalized and locked`
              : 'Period details updated'
          );
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, path);
        }
      } else {
        const updated: LocalWorkspaceSnapshot = {
          ...localStore,
          periods: localStore.periods.map((p) =>
            p.id === activePeriod.id ? nextPeriod : p
          ),
        };
        setLocalStore(updated);
        persistLocalSnapshot(updated);
        flashNotice(
          nextPeriod.status === 'finalized'
            ? `${nextPeriod.name} finalized and locked`
            : 'Period details updated'
        );
      }
    },
    [activePeriod, user, localStore, flashNotice]
  );

  const handleGoogleSignIn = useCallback(async () => {
    try {
      await signInWithGoogle();
    } catch (err) {
      console.error('Google Sign-In cancelled or failed:', err);
      flashNotice('Sign-in was cancelled. Continuing in local mode.');
    }
  }, [flashNotice]);

  const handleSignOut = useCallback(async () => {
    await signOutUser();
    flashNotice('Signed out. Switched to local workspace.');
  }, [flashNotice]);

  return {
    user,
    authReady,
    loadingCloud,
    syncNotice,
    periods,
    activePeriod,
    isLocked,
    taskProgress,
    financialInputs,
    brsData,
    customJournals,
    selectPeriod,
    createPeriod,
    saveTaskProgress,
    saveFinancialInputs,
    saveBrsData,
    saveCustomJournals,
    updatePeriodDetails,
    handleGoogleSignIn,
    handleSignOut,
  };
}
