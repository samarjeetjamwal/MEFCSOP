import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Circle,
  Search,
  AlertCircle,
  FileCheck2,
  BookOpen,
  Lock,
} from 'lucide-react';
import { CLOSE_PHASES, CLOSE_TASKS } from '../data/closeProgrammeData';
import {
  CurrencyCode,
  TaskProgressRecord,
  TaskStatus,
} from '../types';
import { formatMoney } from '../utils/formatters';

interface CloseWizardViewProps {
  currency: CurrencyCode;
  isLocked: boolean;
  taskProgress: Record<string, TaskProgressRecord>;
  initialPhaseId?: number;
  initialTaskId?: string;
  onSaveTaskProgress: (
    taskId: string,
    patch: Partial<Pick<TaskProgressRecord, 'status' | 'notes' | 'checkedMicroSteps'>>
  ) => Promise<void>;
}

const STATUS_OPTIONS: { value: TaskStatus; label: string }[] = [
  { value: 'not_started', label: 'Not Started' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'reviewed', label: 'Reviewed' },
  { value: 'finalized', label: 'Finalised' },
];

export const CloseWizardView: React.FC<CloseWizardViewProps> = ({
  currency,
  isLocked,
  taskProgress,
  initialPhaseId = 1,
  initialTaskId,
  onSaveTaskProgress,
}) => {
  const [viewMode, setViewMode] = useState<'wizard' | 'all'>('wizard');
  const [activePhaseId, setActivePhaseId] = useState<number>(initialPhaseId);
  const [selectedTaskId, setSelectedTaskId] = useState<string>(
    initialTaskId || CLOSE_TASKS[0].id
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | TaskStatus>('all');
  const [draftNotes, setDraftNotes] = useState('');
  const [notesDirty, setNotesDirty] = useState(false);

  // Sync when navigated externally with phase/task
  useEffect(() => {
    if (initialPhaseId) {
      setActivePhaseId(initialPhaseId);
    }
    if (initialTaskId) {
      setSelectedTaskId(initialTaskId);
    }
  }, [initialPhaseId, initialTaskId]);

  const activePhase =
    CLOSE_PHASES.find((p) => p.id === activePhaseId) || CLOSE_PHASES[0];

  const visibleTasks = useMemo(() => {
    const base =
      viewMode === 'wizard'
        ? CLOSE_TASKS.filter((t) => t.phaseId === activePhaseId)
        : CLOSE_TASKS;

    return base.filter((t) => {
      const st = taskProgress[t.id]?.status || 'not_started';
      if (statusFilter !== 'all' && st !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          t.title.toLowerCase().includes(q) ||
          t.code.toLowerCase().includes(q) ||
          t.plainEnglish.toLowerCase().includes(q) ||
          t.example.title.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [viewMode, activePhaseId, statusFilter, searchQuery, taskProgress]);

  const selectedTask =
    CLOSE_TASKS.find((t) => t.id === selectedTaskId) ||
    visibleTasks[0] ||
    CLOSE_TASKS[0];

  const selectedProgress: TaskProgressRecord = taskProgress[selectedTask.id] || {
    taskId: selectedTask.id,
    status: 'not_started',
    notes: '',
    checkedMicroSteps: [],
  };

  // Sync notes draft when switching selected task
  useEffect(() => {
    setDraftNotes(taskProgress[selectedTask.id]?.notes || '');
    setNotesDirty(false);
  }, [selectedTask.id, taskProgress]);

  const handleSelectPhase = (phaseId: number) => {
    setActivePhaseId(phaseId);
    const firstInPhase = CLOSE_TASKS.find((t) => t.phaseId === phaseId);
    if (firstInPhase) {
      setSelectedTaskId(firstInPhase.id);
    }
  };

  const handleToggleMicroStep = async (stepIndex: number) => {
    if (isLocked) return;
    const key = String(stepIndex);
    const current = selectedProgress.checkedMicroSteps || [];
    const exists = current.includes(key);
    const nextSteps = exists
      ? current.filter((item) => item !== key)
      : [...current, key];

    let nextStatus = selectedProgress.status;
    if (nextSteps.length === selectedTask.procedureSteps.length && nextStatus === 'not_started') {
      nextStatus = 'reviewed';
    } else if (nextSteps.length > 0 && nextStatus === 'not_started') {
      nextStatus = 'in_progress';
    }

    await onSaveTaskProgress(selectedTask.id, {
      checkedMicroSteps: nextSteps,
      status: nextStatus,
    });
  };

  const handleStatusChange = async (nextStatus: TaskStatus) => {
    if (isLocked) return;
    const patch: Partial<TaskProgressRecord> = { status: nextStatus };
    if (nextStatus === 'finalized' || nextStatus === 'reviewed') {
      patch.checkedMicroSteps = selectedTask.procedureSteps.map((_, idx) => String(idx));
    }
    await onSaveTaskProgress(selectedTask.id, patch);
  };

  const handleSaveNotes = async () => {
    if (isLocked) return;
    await onSaveTaskProgress(selectedTask.id, { notes: draftNotes });
    setNotesDirty(false);
  };

  const totalCompletedAll = CLOSE_TASKS.filter((t) => {
    const s = taskProgress[t.id]?.status;
    return s === 'reviewed' || s === 'finalized';
  }).length;

  const selectedTaskIndexInPhase = visibleTasks.findIndex((t) => t.id === selectedTask.id);

  const goToNextTaskOrPhase = () => {
    if (selectedTaskIndexInPhase >= 0 && selectedTaskIndexInPhase < visibleTasks.length - 1) {
      setSelectedTaskId(visibleTasks[selectedTaskIndexInPhase + 1].id);
    } else if (viewMode === 'wizard' && activePhaseId < CLOSE_PHASES.length) {
      handleSelectPhase(activePhaseId + 1);
    }
  };

  const goToPrevTaskOrPhase = () => {
    if (selectedTaskIndexInPhase > 0) {
      setSelectedTaskId(visibleTasks[selectedTaskIndexInPhase - 1].id);
    } else if (viewMode === 'wizard' && activePhaseId > 1) {
      const prevPhaseTasks = CLOSE_TASKS.filter((t) => t.phaseId === activePhaseId - 1);
      setActivePhaseId(activePhaseId - 1);
      if (prevPhaseTasks.length > 0) {
        setSelectedTaskId(prevPhaseTasks[prevPhaseTasks.length - 1].id);
      }
    }
  };

  const journalDebitTotal = selectedTask.example.journalEntry.lines.reduce(
    (s, l) => s + l.debit,
    0
  );
  const journalCreditTotal = selectedTask.example.journalEntry.lines.reduce(
    (s, l) => s + l.credit,
    0
  );

  return (
    <div className="space-y-6">
      {/* Header Controls: Mode Switch + Search + Progress Summary */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              Interactive Month-End Close Wizard &amp; Dynamic Checklist
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              {totalCompletedAll} of {CLOSE_TASKS.length} tasks reviewed or finalised · Step
              through every phase sequentially or search across all 27 close procedures.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Mode Segmented Control */}
            <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => setViewMode('wizard')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  viewMode === 'wizard'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Step-by-Step Wizard
              </button>
              <button
                type="button"
                onClick={() => setViewMode('all')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  viewMode === 'all'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                All 27 Tasks
              </button>
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search step, BRS, GRNI, P&L..."
                className="pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-400 w-56"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | TaskStatus)}
              className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:border-slate-400"
              aria-label="Filter by task status"
            >
              <option value="all">All Statuses</option>
              <option value="not_started">Not Started</option>
              <option value="in_progress">In Progress</option>
              <option value="reviewed">Reviewed</option>
              <option value="finalized">Finalised</option>
            </select>
          </div>
        </div>

        {/* 7-Phase Horizontal Wizard Stepper */}
        {viewMode === 'wizard' && (
          <div className="pt-4 border-t border-slate-200">
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
              {CLOSE_PHASES.map((phase) => {
                const pTasks = CLOSE_TASKS.filter((t) => t.phaseId === phase.id);
                const pDone = pTasks.filter((t) => {
                  const s = taskProgress[t.id]?.status;
                  return s === 'reviewed' || s === 'finalized';
                }).length;
                const isActive = phase.id === activePhaseId;
                const isComplete = pDone === pTasks.length;

                return (
                  <button
                    key={phase.id}
                    type="button"
                    onClick={() => handleSelectPhase(phase.id)}
                    className={`text-left p-2.5 rounded-lg border transition-colors ${
                      isActive
                        ? 'bg-slate-900 text-white border-slate-900'
                        : isComplete
                        ? 'bg-emerald-50/60 text-slate-900 border-emerald-200 hover:bg-emerald-50'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className={isActive ? 'text-slate-300' : 'text-slate-500'}>
                        Step {phase.id}
                      </span>
                      <span
                        className={
                          isActive
                            ? 'text-white'
                            : isComplete
                            ? 'text-emerald-700 font-semibold'
                            : 'text-slate-500'
                        }
                      >
                        {pDone}/{pTasks.length}
                      </span>
                    </div>
                    <div className="mt-1 text-xs font-semibold truncate">
                      {phase.shortTitle}
                    </div>
                    <div
                      className={`text-[11px] truncate ${
                        isActive ? 'text-slate-300' : 'text-slate-500'
                      }`}
                    >
                      {phase.dayWindow}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active Phase Brief */}
            <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-slate-600 bg-slate-50 border border-slate-200/80 rounded-lg px-4 py-3">
              <div>
                <span className="font-semibold text-slate-900">{activePhase.title}:</span>{' '}
                {activePhase.goal}
              </div>
              <div className="shrink-0 font-mono text-slate-500">
                {activePhase.dayWindow}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Main Split Workspace: Left Task List (380px) + Right Deep-Dive Guide & Example */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Dynamic Checklist */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-700">
              {viewMode === 'wizard'
                ? `Phase ${activePhase.id} Checklist (${visibleTasks.length})`
                : `Matching Tasks (${visibleTasks.length})`}
            </span>
            {isLocked && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                <Lock className="w-3 h-3" />
                Locked
              </span>
            )}
          </div>

          {visibleTasks.length === 0 ? (
            <div className="p-6 text-center space-y-2">
              <p className="text-sm font-medium text-slate-700">No tasks match your filter</p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('all');
                }}
                className="text-xs font-semibold text-slate-900 hover:underline"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-200 max-h-[760px] overflow-y-auto">
              {visibleTasks.map((task) => {
                const prog = taskProgress[task.id];
                const st: TaskStatus = prog?.status || 'not_started';
                const checkedCount = prog?.checkedMicroSteps?.length || 0;
                const isSelected = task.id === selectedTask.id;

                return (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() => setSelectedTaskId(task.id)}
                    className={`w-full text-left px-4 py-3.5 transition-colors flex items-start gap-3 ${
                      isSelected ? 'bg-slate-100/90' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="pt-0.5 shrink-0">
                      {st === 'finalized' || st === 'reviewed' ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                      ) : st === 'in_progress' ? (
                        <Clock className="w-4 h-4 text-amber-600" />
                      ) : (
                        <Circle className="w-4 h-4 text-slate-300" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
                        <span className="font-mono font-medium text-slate-600">
                          {task.code} · {task.targetDay}
                        </span>
                        <span
                          className={
                            st === 'finalized'
                              ? 'text-emerald-700 font-medium'
                              : st === 'reviewed'
                              ? 'text-emerald-700'
                              : st === 'in_progress'
                              ? 'text-amber-700 font-medium'
                              : 'text-slate-400'
                          }
                        >
                          {st === 'not_started'
                            ? 'Pending'
                            : st === 'in_progress'
                            ? 'In Progress'
                            : st === 'reviewed'
                            ? 'Reviewed'
                            : 'Finalised'}
                        </span>
                      </div>
                      <div className="mt-0.5 text-sm font-semibold text-slate-900 leading-snug">
                        {task.title}
                      </div>
                      <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-500">
                        <span>{task.ownerRole}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {checkedCount}/{task.procedureSteps.length} checks
                        </span>
                        {task.priority === 'Critical' && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-red-700 font-medium">Critical</span>
                          </>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column: Detailed Task Guide, Simple Worked Example, Journal Entry & Notes */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
          {/* Task Header & Status Control */}
          <div className="p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono font-semibold text-slate-700">
                    Step {selectedTask.code}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{selectedTask.targetDay}</span>
                  <span aria-hidden="true">·</span>
                  <span>Owner: {selectedTask.ownerRole}</span>
                  <span aria-hidden="true">·</span>
                  <span
                    className={
                      selectedTask.priority === 'Critical'
                        ? 'text-red-700 font-medium'
                        : 'text-slate-600'
                    }
                  >
                    {selectedTask.priority} Priority
                  </span>
                </div>
                <h2 className="text-xl font-bold text-slate-900">{selectedTask.title}</h2>
              </div>

              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg shrink-0">
                {STATUS_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    disabled={isLocked}
                    onClick={() => void handleStatusChange(opt.value)}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap disabled:opacity-50 ${
                      selectedProgress.status === opt.value
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Plain-English Guide + Why It Matters */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
              <div className="bg-slate-50 rounded-lg p-4 space-y-1">
                <div className="text-xs font-semibold text-slate-900">
                  What This Step Does (Plain English)
                </div>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {selectedTask.plainEnglish}
                </p>
              </div>
              <div className="bg-slate-50 rounded-lg p-4 space-y-1">
                <div className="text-xs font-semibold text-slate-900">
                  Why It Matters Before Finalising
                </div>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {selectedTask.whyItMatters}
                </p>
              </div>
            </div>
          </div>

          {/* Interactive Step-by-Step Procedure Micro-Checklist */}
          <div className="p-6 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900">
                Step-by-Step Execution Checklist
              </h3>
              <span className="text-xs font-mono text-slate-500 tabular-nums">
                {selectedProgress.checkedMicroSteps.length} / {selectedTask.procedureSteps.length}{' '}
                completed
              </span>
            </div>
            <div className="space-y-2">
              {selectedTask.procedureSteps.map((stepText, idx) => {
                const checked = selectedProgress.checkedMicroSteps.includes(String(idx));
                return (
                  <label
                    key={idx}
                    className={`flex items-start gap-3 p-3 rounded-lg border transition-colors ${
                      isLocked
                        ? 'cursor-not-allowed opacity-75 border-slate-200'
                        : 'cursor-pointer border-slate-200 hover:bg-slate-50'
                    } ${checked ? 'bg-emerald-50/40 border-emerald-200/80' : 'bg-white'}`}
                  >
                    <button
                      type="button"
                      disabled={isLocked}
                      onClick={() => void handleToggleMicroStep(idx)}
                      className={`mt-0.5 w-4 h-4 rounded flex items-center justify-center border shrink-0 transition-colors ${
                        checked
                          ? 'bg-emerald-700 border-emerald-700 text-white'
                          : 'bg-white border-slate-300'
                      }`}
                      aria-label={`Mark step ${idx + 1} complete`}
                    >
                      {checked && <Check className="w-3 h-3" />}
                    </button>
                    <span
                      className={`text-sm leading-relaxed ${
                        checked ? 'text-slate-500 line-through' : 'text-slate-800'
                      }`}
                    >
                      <span className="font-mono text-xs text-slate-400 mr-1.5">
                        {idx + 1}.
                      </span>
                      {stepText}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Simple Worked Example + Journal Entry + 4-Statement Impact */}
          <div className="p-6 space-y-5 bg-slate-50/50">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-slate-700" />
              <h3 className="text-sm font-semibold text-slate-900">
                Simple Worked Example: {selectedTask.example.title}
              </h3>
            </div>

            <p className="text-sm text-slate-700 leading-relaxed">
              {selectedTask.example.scenario}
            </p>

            {/* Step-by-Step Math */}
            <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-2">
              <div className="text-xs font-semibold text-slate-700">How the Numbers Work</div>
              <ul className="space-y-1.5 text-sm text-slate-700">
                {selectedTask.example.calculationSteps.map((calc, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="font-mono text-xs text-slate-400 mt-0.5">
                      0{i + 1}.
                    </span>
                    <span>{calc}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Journal Entry Table */}
            <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
              <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-800">
                  Journal Entry ({selectedTask.example.journalEntry.dateLabel})
                </span>
                {selectedTask.example.journalEntry.lines.length > 0 && (
                  <span className="font-mono text-emerald-700 font-medium tabular-nums">
                    Dr = Cr ({formatMoney(journalDebitTotal, currency)})
                  </span>
                )}
              </div>

              {selectedTask.example.journalEntry.lines.length === 0 ? (
                <div className="px-4 py-3 text-xs text-slate-600">
                  {selectedTask.example.journalEntry.narration}
                </div>
              ) : (
                <>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-500">
                          <th className="py-2 px-4 font-medium">Account Head</th>
                          <th className="py-2 px-3 font-medium">Type</th>
                          <th className="py-2 px-4 font-medium text-right">Debit (Dr)</th>
                          <th className="py-2 px-4 font-medium text-right">Credit (Cr)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {selectedTask.example.journalEntry.lines.map((line, i) => (
                          <tr key={i}>
                            <td
                              className={`py-2 px-4 font-medium text-slate-800 ${
                                line.credit > 0 ? 'pl-8' : ''
                              }`}
                            >
                              {line.credit > 0 ? `To ${line.account}` : line.account}
                            </td>
                            <td className="py-2 px-3 text-slate-500">{line.type}</td>
                            <td className="py-2 px-4 text-right font-mono tabular-nums text-slate-900">
                              {line.debit > 0 ? formatMoney(line.debit, currency) : '—'}
                            </td>
                            <td className="py-2 px-4 text-right font-mono tabular-nums text-slate-900">
                              {line.credit > 0 ? formatMoney(line.credit, currency) : '—'}
                            </td>
                          </tr>
                        ))}
                        <tr className="bg-slate-50/80 font-semibold border-t border-slate-200">
                          <td className="py-2 px-4 text-slate-700" colSpan={2}>
                            Total
                          </td>
                          <td className="py-2 px-4 text-right font-mono tabular-nums text-slate-900">
                            {formatMoney(journalDebitTotal, currency)}
                          </td>
                          <td className="py-2 px-4 text-right font-mono tabular-nums text-slate-900">
                            {formatMoney(journalCreditTotal, currency)}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <div className="px-4 py-2 bg-slate-50/50 border-t border-slate-200 text-xs text-slate-500">
                    Narration: {selectedTask.example.journalEntry.narration}
                  </div>
                </>
              )}
            </div>

            {/* 4-Statement Impact Matrix */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="bg-white border border-slate-200 rounded-lg p-3">
                <div className="font-semibold text-slate-900">Profit &amp; Loss Impact</div>
                <p className="text-slate-600 mt-1 leading-relaxed">
                  {selectedTask.example.statementImpact.pnl}
                </p>
              </div>
              <div className="bg-white border border-slate-200 rounded-lg p-3">
                <div className="font-semibold text-slate-900">Balance Sheet Impact</div>
                <p className="text-slate-600 mt-1 leading-relaxed">
                  {selectedTask.example.statementImpact.balanceSheet}
                </p>
              </div>
              <div className="bg-white border border-slate-200 rounded-lg p-3">
                <div className="font-semibold text-slate-900">Cash Flow Impact</div>
                <p className="text-slate-600 mt-1 leading-relaxed">
                  {selectedTask.example.statementImpact.cashFlow}
                </p>
              </div>
              <div className="bg-white border border-slate-200 rounded-lg p-3">
                <div className="font-semibold text-slate-900">Fund Flow Impact</div>
                <p className="text-slate-600 mt-1 leading-relaxed">
                  {selectedTask.example.statementImpact.fundFlow}
                </p>
              </div>
            </div>
          </div>

          {/* Small Things Not To Miss & Audit Evidence */}
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2.5">
              <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                <AlertCircle className="w-4 h-4 text-amber-600" />
                <span>Small Things People Often Miss</span>
              </div>
              <ul className="space-y-2 text-xs text-slate-700 leading-relaxed">
                {selectedTask.smallThingsNotToMiss.map((item, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-amber-600 font-semibold mt-0.5">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                <FileCheck2 className="w-4 h-4 text-slate-700" />
                <span>Required Audit Evidence / Working Paper</span>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed bg-slate-50 border border-slate-200 rounded-lg p-3.5">
                {selectedTask.auditEvidence}
              </p>
            </div>
          </div>

          {/* User Working Notes & Wizard Footer Navigation */}
          <div className="p-6 space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="task-working-notes"
                  className="text-xs font-semibold text-slate-800"
                >
                  Your Working Notes, Voucher References &amp; Sign-Off Remarks
                </label>
                {notesDirty && !isLocked && (
                  <button
                    type="button"
                    onClick={() => void handleSaveNotes()}
                    className="px-3 py-1 text-xs font-semibold bg-slate-900 text-white rounded-md hover:bg-slate-800 transition-colors"
                  >
                    Save Notes
                  </button>
                )}
              </div>
              <textarea
                id="task-working-notes"
                rows={3}
                disabled={isLocked}
                value={draftNotes}
                onChange={(e) => {
                  setDraftNotes(e.target.value);
                  setNotesDirty(true);
                }}
                onBlur={() => {
                  if (notesDirty && !isLocked) {
                    void handleSaveNotes();
                  }
                }}
                placeholder="Record voucher numbers, reconciliation differences resolved, or preparer comments..."
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400 disabled:bg-slate-50 disabled:text-slate-500"
              />
            </div>

            <div className="pt-2 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={goToPrevTaskOrPhase}
                disabled={
                  selectedTaskIndexInPhase <= 0 &&
                  (viewMode === 'all' || activePhaseId <= 1)
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-40 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous Step</span>
              </button>

              <button
                type="button"
                onClick={goToNextTaskOrPhase}
                disabled={
                  selectedTaskIndexInPhase >= visibleTasks.length - 1 &&
                  (viewMode === 'all' || activePhaseId >= CLOSE_PHASES.length)
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 disabled:opacity-40 transition-colors"
              >
                <span>Next Step</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
