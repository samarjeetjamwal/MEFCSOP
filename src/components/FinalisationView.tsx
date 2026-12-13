import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  Lock,
  Download,
  Printer,
  ShieldCheck,
  FileJson,
} from 'lucide-react';
import { CLOSE_TASKS } from '../data/closeProgrammeData';
import {
  ClosePeriodRecord,
  FinancialInputs,
  PeriodStatus,
  TaskProgressRecord,
} from '../types';
import { computeFinancialStatements } from '../utils/financialEngine';
import { downloadTextFile, formatMoney } from '../utils/formatters';

interface FinalisationViewProps {
  period: ClosePeriodRecord;
  taskProgress: Record<string, TaskProgressRecord>;
  financialInputs: FinancialInputs;
  onUpdatePeriod: (
    patch: Partial<
      Pick<
        ClosePeriodRecord,
        'name' | 'entityName' | 'currency' | 'status' | 'preparerName' | 'reviewerName' | 'signOffNotes'
      >
    >
  ) => Promise<void>;
}

export const FinalisationView: React.FC<FinalisationViewProps> = ({
  period,
  taskProgress,
  financialInputs,
  onUpdatePeriod,
}) => {
  const [preparerName, setPreparerName] = useState(period.preparerName);
  const [reviewerName, setReviewerName] = useState(period.reviewerName);
  const [signOffNotes, setSignOffNotes] = useState(period.signOffNotes);
  const [confirmLockOpen, setConfirmLockOpen] = useState(false);

  useEffect(() => {
    setPreparerName(period.preparerName);
    setReviewerName(period.reviewerName);
    setSignOffNotes(period.signOffNotes);
    setConfirmLockOpen(false);
  }, [period]);

  const isLocked = period.status === 'finalized';
  const computed = computeFinancialStatements(financialInputs);
  const cur = period.currency;

  const completedCount = CLOSE_TASKS.filter((t) => {
    const st = taskProgress[t.id]?.status;
    return st === 'reviewed' || st === 'finalized';
  }).length;

  const criticalPending = CLOSE_TASKS.filter((t) => {
    const st = taskProgress[t.id]?.status;
    return t.priority === 'Critical' && st !== 'reviewed' && st !== 'finalized';
  });

  const gates = [
    {
      title: 'Adjusted Trial Balance Equilibrium',
      detail: `Total Debits (${formatMoney(computed.trialBalance.totalDebit, cur)}) == Total Credits (${formatMoney(computed.trialBalance.totalCredit, cur)})`,
      passed: computed.trialBalance.diff === 0,
    },
    {
      title: 'Balance Sheet Equation Proof',
      detail: `Closing Assets (${formatMoney(computed.balanceSheet.closing.totalAssets, cur)}) == Liabilities + Equity (${formatMoney(computed.balanceSheet.closing.totalLiabilitiesAndEquity, cur)})`,
      passed: computed.balanceSheet.closing.balanceDiff === 0,
    },
    {
      title: 'Fund Flow Reconciliation (Part A ↔ Part B)',
      detail: `Total Sources (${formatMoney(computed.fundFlow.totalSources, cur)}) == Total Applications (${formatMoney(computed.fundFlow.totalApplications, cur)})`,
      passed: computed.fundFlow.diff === 0,
    },
    {
      title: 'Cash Flow to Balance Sheet Tie-Out',
      detail: `Cash Flow Closing Cash (${formatMoney(computed.cashFlow.closingCash, cur)}) == Balance Sheet Cash (${formatMoney(computed.balanceSheet.closing.cash, cur)})`,
      passed:
        computed.cashFlow.closingCash === computed.balanceSheet.closing.cash &&
        computed.balanceSheet.closing.balanceDiff === 0,
    },
    {
      title: 'Close Programme Checklist Completion',
      detail: `${completedCount} of ${CLOSE_TASKS.length} tasks reviewed or finalised (${criticalPending.length} critical tasks remaining)`,
      passed: criticalPending.length === 0,
    },
  ];

  const handleSaveSignOff = async (nextStatus?: PeriodStatus) => {
    if (isLocked) return;
    await onUpdatePeriod({
      preparerName: preparerName.trim(),
      reviewerName: reviewerName.trim(),
      signOffNotes: signOffNotes.trim(),
      status: nextStatus ?? period.status,
    });
    if (nextStatus === 'finalized') {
      setConfirmLockOpen(false);
    }
  };

  const handleExportCsv = () => {
    const lines: string[] = [
      `CloseLedger Month-End Financial Pack,${period.entityName},${period.name},Currency: ${cur}`,
      '',
      'PROFIT & LOSS ACCOUNT,Amount',
      `Gross Sales,${computed.pnl.grossSales}`,
      `Less: Sales Returns,-${computed.pnl.salesReturns}`,
      `Net Revenue,${computed.pnl.netSales}`,
      `Less: Cost of Goods Sold (COGS),-${computed.pnl.cogs}`,
      `Gross Profit,${computed.pnl.grossProfit}`,
      `Add: Other Income,${computed.pnl.otherIncome}`,
      `Less: Operating Expenses (excl. Depreciation),-${computed.pnl.totalOpExExclDep}`,
      `EBITDA,${computed.pnl.ebitda}`,
      `Less: Depreciation,-${computed.pnl.depreciationExpense}`,
      `EBIT,${computed.pnl.ebit}`,
      `Less: Interest Expense,-${computed.pnl.interestExpense}`,
      `Profit Before Tax,${computed.pnl.pbt}`,
      `Less: Income Tax Provision,-${computed.pnl.incomeTaxExpense}`,
      `Net Profit After Tax (PAT),${computed.pnl.netProfit}`,
      '',
      'BALANCE SHEET,Opening,Closing',
      `Net Fixed Assets,${computed.balanceSheet.opening.netFixedAssets},${computed.balanceSheet.closing.netFixedAssets}`,
      `Cash & Bank,${computed.balanceSheet.opening.cash},${computed.balanceSheet.closing.cash}`,
      `Accounts Receivable,${computed.balanceSheet.opening.receivables},${computed.balanceSheet.closing.receivables}`,
      `Inventory,${computed.balanceSheet.opening.inventory},${computed.balanceSheet.closing.inventory}`,
      `Prepaid Expenses,${computed.balanceSheet.opening.prepaid},${computed.balanceSheet.closing.prepaid}`,
      `Total Assets,${computed.balanceSheet.opening.totalAssets},${computed.balanceSheet.closing.totalAssets}`,
      `Total Equity,${computed.balanceSheet.opening.totalEquity},${computed.balanceSheet.closing.totalEquity}`,
      `Long-Term Debt,${computed.balanceSheet.opening.longTermDebt},${computed.balanceSheet.closing.longTermDebt}`,
      `Total Current Liabilities,${computed.balanceSheet.opening.currentLiabilities},${computed.balanceSheet.closing.currentLiabilities}`,
      `Total Equity & Liabilities,${computed.balanceSheet.opening.totalLiabilitiesAndEquity},${computed.balanceSheet.closing.totalLiabilitiesAndEquity}`,
      '',
      'FUND FLOW STATEMENT,Amount',
      `Opening Working Capital,${computed.fundFlow.openingWorkingCapital}`,
      `Closing Working Capital,${computed.fundFlow.closingWorkingCapital}`,
      `Net Change in Working Capital,${computed.fundFlow.netChangeInWorkingCapital}`,
      `Funds From Operations (FFO),${computed.fundFlow.fundsFromOperations}`,
      `Total Sources of Funds,${computed.fundFlow.totalSources}`,
      `Total Applications of Funds,${computed.fundFlow.totalApplications}`,
      '',
      'CASH FLOW STATEMENT (INDIRECT),Amount',
      `Operating Cash Flow,${computed.cashFlow.operatingCashFlow}`,
      `Investing Cash Flow,${computed.cashFlow.investingCashFlow}`,
      `Financing Cash Flow,${computed.cashFlow.financingCashFlow}`,
      `Net Change in Cash,${computed.cashFlow.netChangeInCash}`,
      `Opening Cash,${computed.cashFlow.openingCash}`,
      `Closing Cash,${computed.cashFlow.closingCash}`,
    ];
    const safeName = period.name.toLowerCase().replace(/[^a-z0-9]+/g, '_');
    downloadTextFile(`closeledger_${safeName}_financial_pack.csv`, lines.join('\n'), 'text/csv');
  };

  const handleExportJson = () => {
    const archive = {
      exportedAt: new Date().toISOString(),
      period,
      checklistCompleted: `${completedCount}/${CLOSE_TASKS.length}`,
      statements: computed,
      taskProgress,
    };
    const safeName = period.name.toLowerCase().replace(/[^a-z0-9]+/g, '_');
    downloadTextFile(
      `closeledger_${safeName}_audit_archive.json`,
      JSON.stringify(archive, null, 2),
      'application/json'
    );
  };

  return (
    <div className="space-y-6">
      {/* Header & Export Actions */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Finalisation Gatekeeper, Sign-Off &amp; Close Pack Export
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Verify all mathematical tie-outs, record four-eyes Controller sign-off, export your
            Management Reporting Pack, and lock the period permanently.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0 no-print">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV Pack</span>
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            <FileJson className="w-3.5 h-3.5" />
            <span>Audit Archive JSON</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print MIS Summary</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Pre-Finalisation Verification Gates */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">
              Pre-Finalisation Automated Quality Gates
            </h2>
            <span className="text-xs font-mono text-slate-500">
              {gates.filter((g) => g.passed).length} / {gates.length} Passed
            </span>
          </div>

          <div className="divide-y divide-slate-200">
            {gates.map((g) => (
              <div key={g.title} className="px-6 py-4 flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-sm font-semibold text-slate-900">{g.title}</div>
                  <div className="text-xs text-slate-600 font-mono tabular-nums">{g.detail}</div>
                </div>
                {g.passed ? (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 shrink-0">
                    <CheckCircle2 className="w-4 h-4" />
                    Passed
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 shrink-0">
                    <AlertTriangle className="w-4 h-4" />
                    Attention
                  </span>
                )}
              </div>
            ))}
          </div>

          {/* Executive Headline Snapshot for Print/MIS */}
          <div className="p-6 bg-slate-50 border-t border-slate-200 space-y-3">
            <h3 className="text-xs font-bold text-slate-700">
              Executive Management Summary — {period.entityName} ({period.name})
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
              <div>
                <div className="text-slate-500">Net Sales</div>
                <div className="font-mono font-bold text-slate-900 text-sm tabular-nums mt-0.5">
                  {formatMoney(computed.pnl.netSales, cur)}
                </div>
              </div>
              <div>
                <div className="text-slate-500">Net Profit (PAT)</div>
                <div className="font-mono font-bold text-slate-900 text-sm tabular-nums mt-0.5">
                  {formatMoney(computed.pnl.netProfit, cur)}
                </div>
              </div>
              <div>
                <div className="text-slate-500">Total Assets</div>
                <div className="font-mono font-bold text-slate-900 text-sm tabular-nums mt-0.5">
                  {formatMoney(computed.balanceSheet.closing.totalAssets, cur)}
                </div>
              </div>
              <div>
                <div className="text-slate-500">Closing Cash</div>
                <div className="font-mono font-bold text-slate-900 text-sm tabular-nums mt-0.5">
                  {formatMoney(computed.cashFlow.closingCash, cur)}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Four-Eyes Sign-Off & Period Lock Control */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-slate-800" />
              <h2 className="text-sm font-bold text-slate-900">
                Controller Sign-Off &amp; Period Lock
              </h2>
            </div>
            <span
              className={`text-xs font-semibold ${
                isLocked
                  ? 'text-emerald-700'
                  : period.status === 'in_review'
                  ? 'text-amber-700'
                  : 'text-slate-600'
              }`}
            >
              {isLocked ? 'Finalised & Locked' : period.status === 'in_review' ? 'In Review' : 'Open'}
            </span>
          </div>

          <div className="space-y-3 text-xs">
            <div className="space-y-1">
              <label className="font-medium text-slate-700">Prepared By (Accountant Name)</label>
              <input
                type="text"
                disabled={isLocked}
                value={preparerName}
                onChange={(e) => setPreparerName(e.target.value)}
                placeholder="e.g. Priya Sharma, Senior Accountant"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-slate-500 disabled:bg-slate-50"
              />
            </div>

            <div className="space-y-1">
              <label className="font-medium text-slate-700">Reviewed &amp; Approved By (Controller / CFO)</label>
              <input
                type="text"
                disabled={isLocked}
                value={reviewerName}
                onChange={(e) => setReviewerName(e.target.value)}
                placeholder="e.g. Rajesh Verma, Financial Controller"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-slate-500 disabled:bg-slate-50"
              />
            </div>

            <div className="space-y-1">
              <label className="font-medium text-slate-700">
                Finalisation Commentary &amp; Management Action Points
              </label>
              <textarea
                rows={4}
                disabled={isLocked}
                value={signOffNotes}
                onChange={(e) => setSignOffNotes(e.target.value)}
                placeholder="Document key variance explanations, audit binder location, and next-month follow-ups..."
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-slate-500 disabled:bg-slate-50"
              />
            </div>
          </div>

          {isLocked ? (
            <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800">
                <Lock className="w-4 h-4" />
                <span>{period.name} Is Finalised &amp; Permanently Locked</span>
              </div>
              <p className="text-xs text-emerald-700 leading-relaxed">
                No further checklist, journal, or financial statement edits can overwrite these
                approved figures. Start a new period from the sidebar when opening next month’s close.
              </p>
            </div>
          ) : (
            <div className="space-y-3 pt-2 no-print">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => void handleSaveSignOff()}
                  className="px-3.5 py-2 text-xs font-medium text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
                >
                  Save Remarks
                </button>
                {period.status === 'open' ? (
                  <button
                    type="button"
                    onClick={() => void handleSaveSignOff('in_review')}
                    className="px-3.5 py-2 text-xs font-semibold text-amber-900 bg-amber-100 hover:bg-amber-200/80 rounded-lg transition-colors"
                  >
                    Submit for Controller Review
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => void handleSaveSignOff('open')}
                    className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                  >
                    Return to Open
                  </button>
                )}
              </div>

              {!confirmLockOpen ? (
                <button
                  type="button"
                  onClick={() => setConfirmLockOpen(true)}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Finalise &amp; Lock {period.name} Books</span>
                </button>
              ) : (
                <div className="border border-slate-300 bg-slate-50 rounded-lg p-4 space-y-3">
                  <p className="text-xs text-slate-700 leading-relaxed">
                    <strong>Confirm Period Lock:</strong> Finalising{' '}
                    <strong>{period.name}</strong> permanently freezes all checklist statuses,
                    journal vouchers, BRS, and financial figures to preserve audit integrity.
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void handleSaveSignOff('finalized')}
                      className="px-3.5 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors"
                    >
                      Confirm &amp; Lock Period
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmLockOpen(false)}
                      className="px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
