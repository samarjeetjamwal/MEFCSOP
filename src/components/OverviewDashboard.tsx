import React from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Lock,
  BookOpen,
  FileSpreadsheet,
} from 'lucide-react';
import { CLOSE_PHASES, CLOSE_TASKS } from '../data/closeProgrammeData';
import {
  ClosePeriodRecord,
  FinancialInputs,
  TaskProgressRecord,
  WorkspaceSection,
} from '../types';
import { computeFinancialStatements } from '../utils/financialEngine';
import { formatMoney, formatPct } from '../utils/formatters';

interface OverviewDashboardProps {
  period: ClosePeriodRecord;
  taskProgress: Record<string, TaskProgressRecord>;
  financialInputs: FinancialInputs;
  onNavigate: (section: WorkspaceSection, phaseId?: number, taskId?: string) => void;
}

export const OverviewDashboard: React.FC<OverviewDashboardProps> = ({
  period,
  taskProgress,
  financialInputs,
  onNavigate,
}) => {
  const computed = computeFinancialStatements(financialInputs);

  const totalTasks = CLOSE_TASKS.length;
  const completedTasks = CLOSE_TASKS.filter((t) => {
    const st = taskProgress[t.id]?.status;
    return st === 'reviewed' || st === 'finalized';
  }).length;
  const inProgressTasks = CLOSE_TASKS.filter(
    (t) => taskProgress[t.id]?.status === 'in_progress'
  ).length;
  const completionPct = Math.round((completedTasks / totalTasks) * 100);

  // Next recommended task to work on
  const nextTask =
    CLOSE_TASKS.find((t) => {
      const st = taskProgress[t.id]?.status;
      return st !== 'reviewed' && st !== 'finalized';
    }) || CLOSE_TASKS[CLOSE_TASKS.length - 1];

  const tieOuts = [
    {
      label: 'Trial Balance',
      equation: 'Total Debits = Total Credits',
      value: formatMoney(computed.trialBalance.totalDebit, period.currency),
      balanced: computed.trialBalance.diff === 0,
      diff: computed.trialBalance.diff,
    },
    {
      label: 'Balance Sheet',
      equation: 'Assets = Liabilities + Equity',
      value: formatMoney(computed.balanceSheet.closing.totalAssets, period.currency),
      balanced: computed.balanceSheet.closing.balanceDiff === 0,
      diff: computed.balanceSheet.closing.balanceDiff,
    },
    {
      label: 'Fund Flow Statement',
      equation: 'Sources = Applications',
      value: formatMoney(computed.fundFlow.totalSources, period.currency),
      balanced: computed.fundFlow.diff === 0,
      diff: computed.fundFlow.diff,
    },
    {
      label: 'Cash Flow Tie-Out',
      equation: 'Closing Cash = BS Cash',
      value: formatMoney(computed.cashFlow.closingCash, period.currency),
      balanced:
        computed.cashFlow.closingCash === computed.balanceSheet.closing.cash &&
        computed.balanceSheet.closing.balanceDiff === 0,
      diff: computed.cashFlow.closingCash - computed.balanceSheet.closing.cash,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Top Executive Summary Strip */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 lg:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <span>{period.entityName}</span>
              <span aria-hidden="true">·</span>
              <span>{period.name}</span>
              <span aria-hidden="true">·</span>
              <span
                className={
                  period.status === 'finalized'
                    ? 'text-emerald-700 font-semibold'
                    : period.status === 'in_review'
                    ? 'text-amber-700 font-semibold'
                    : 'text-slate-700 font-semibold'
                }
              >
                {period.status === 'finalized'
                  ? 'Finalised & Locked'
                  : period.status === 'in_review'
                  ? 'Controller Review'
                  : 'Close In Progress'}
              </span>
            </div>
            <h1 className="text-2xl lg:text-3xl font-bold tracking-tight text-slate-900">
              Month-End Financial Close Programme
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Follow the 7-phase close workflow from pre-close cutoffs and reconciliations through
              Profit &amp; Loss, Balance Sheet, Fund Flow, Cash Flow, and finalisation. Every step
              includes a plain-English guide, simple worked example, journal entry, and watch-outs.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('wizard', nextTask.phaseId, nextTask.id)}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              <span>
                {completedTasks === 0
                  ? 'Start Close Wizard'
                  : completedTasks === totalTasks
                  ? 'Review Close Wizard'
                  : `Continue Step ${nextTask.code}`}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('statements')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              <FileSpreadsheet className="w-4 h-4 text-slate-500" />
              <span>Open Financial Statements</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('glossary')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              <BookOpen className="w-4 h-4 text-slate-500" />
              <span>Beginner Glossary</span>
            </button>
          </div>
        </div>

        {/* Overall Progress Bar + 4 Headline Financial KPIs */}
        <div className="mt-8 pt-6 border-t border-slate-200 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <div className="flex items-baseline justify-between">
              <span className="text-xs font-medium text-slate-500">Close Checklist Progress</span>
              <span className="text-sm font-mono font-semibold text-slate-900 tabular-nums">
                {completedTasks}/{totalTasks} ({completionPct}%)
              </span>
            </div>
            <div className="mt-2 h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-slate-900 transition-all duration-300"
                style={{ width: `${completionPct}%` }}
              />
            </div>
            <p className="mt-1.5 text-xs text-slate-500">
              {inProgressTasks} in progress · {totalTasks - completedTasks - inProgressTasks} pending
            </p>
          </div>

          <div>
            <span className="text-xs font-medium text-slate-500">Net Sales / Gross Margin</span>
            <div className="mt-1 text-xl font-mono font-semibold text-slate-900 tabular-nums">
              {formatMoney(computed.pnl.netSales, period.currency)}
            </div>
            <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
              Gross Profit {formatMoney(computed.pnl.grossProfit, period.currency)} ·{' '}
              {formatPct(computed.ratios.grossMarginPct)} margin
            </p>
          </div>

          <div>
            <span className="text-xs font-medium text-slate-500">Net Profit After Tax (PAT)</span>
            <div className="mt-1 text-xl font-mono font-semibold text-slate-900 tabular-nums">
              {formatMoney(computed.pnl.netProfit, period.currency)}
            </div>
            <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
              EBITDA {formatMoney(computed.pnl.ebitda, period.currency)} ·{' '}
              {formatPct(computed.ratios.netMarginPct)} net margin
            </p>
          </div>

          <div>
            <span className="text-xs font-medium text-slate-500">Closing Cash / Working Capital</span>
            <div className="mt-1 text-xl font-mono font-semibold text-slate-900 tabular-nums">
              {formatMoney(computed.cashFlow.closingCash, period.currency)}
            </div>
            <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
              Working Capital {formatMoney(computed.fundFlow.closingWorkingCapital, period.currency)} (
              {formatMoney(computed.fundFlow.netChangeInWorkingCapital, period.currency, {
                showSign: true,
              })}
              )
            </p>
          </div>
        </div>
      </section>

      {/* 4-Statement Mathematical Tie-Out Verification Row */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">
            Four-Statement Integrity Check
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('statements')}
            className="text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors"
          >
            Inspect live workbook →
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {tieOuts.map((gate) => (
            <div
              key={gate.label}
              className="bg-white border border-slate-200 rounded-xl p-4 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-slate-900">{gate.label}</span>
                {gate.balanced ? (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Balanced
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-red-700">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Off by {formatMoney(gate.diff, period.currency)}
                  </span>
                )}
              </div>
              <div className="text-lg font-mono font-semibold text-slate-900 tabular-nums">
                {gate.value}
              </div>
              <div className="text-xs text-slate-500">{gate.equation}</div>
            </div>
          ))}
        </div>
      </section>

      {/* 7-Phase End-to-End Close Roadmap Table */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              End-to-End 7-Phase Close Roadmap (Day -3 to Day +7)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Click any phase to launch its guided wizard checklist, worked examples, and journal entries.
            </p>
          </div>
          {period.status === 'finalized' && (
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
              <Lock className="w-3.5 h-3.5" />
              <span>Period Locked</span>
            </div>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                <th className="py-3 px-6">Phase</th>
                <th className="py-3 px-4 whitespace-nowrap">Schedule</th>
                <th className="py-3 px-4">Key Deliverable</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Tasks Done</th>
                <th className="py-3 px-6 text-right whitespace-nowrap">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {CLOSE_PHASES.map((phase) => {
                const phaseTasks = CLOSE_TASKS.filter((t) => t.phaseId === phase.id);
                const doneCount = phaseTasks.filter((t) => {
                  const st = taskProgress[t.id]?.status;
                  return st === 'reviewed' || st === 'finalized';
                }).length;
                const activeCount = phaseTasks.filter(
                  (t) => taskProgress[t.id]?.status === 'in_progress'
                ).length;
                const allDone = doneCount === phaseTasks.length;

                return (
                  <tr
                    key={phase.id}
                    className="hover:bg-slate-50/80 transition-colors cursor-pointer"
                    onClick={() => onNavigate('wizard', phase.id, phaseTasks[0]?.id)}
                  >
                    <td className="py-3.5 px-6">
                      <div className="font-semibold text-slate-900">
                        0{phase.id}. {phase.shortTitle}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5 line-clamp-1">
                        {phase.goal}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-xs font-mono text-slate-600 whitespace-nowrap">
                      {phase.dayWindow}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600 max-w-xs">
                      {phase.deliverable}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5 font-mono text-xs tabular-nums">
                        {allDone ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                        ) : activeCount > 0 ? (
                          <Clock className="w-3.5 h-3.5 text-amber-600" />
                        ) : null}
                        <span className={allDone ? 'text-emerald-700 font-semibold' : 'text-slate-700'}>
                          {doneCount} / {phaseTasks.length}
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-6 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onNavigate('wizard', phase.id, phaseTasks[0]?.id);
                        }}
                        className="text-xs font-semibold text-slate-900 hover:underline whitespace-nowrap"
                      >
                        Open Phase →
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
