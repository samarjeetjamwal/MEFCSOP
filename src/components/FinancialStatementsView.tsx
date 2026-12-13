import React, { useState } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  SlidersHorizontal,
  RotateCcw,
  Save,
  Info,
  Lock,
} from 'lucide-react';
import { ClosePeriodRecord, FinancialInputs } from '../types';
import {
  computeFinancialStatements,
  DEFAULT_FINANCIAL_INPUTS,
  STATEMENT_EXPLANATIONS,
  StatementLineExplanation,
} from '../utils/financialEngine';
import { formatMoney, formatPct, formatRatio } from '../utils/formatters';

interface FinancialStatementsViewProps {
  period: ClosePeriodRecord;
  isLocked: boolean;
  inputs: FinancialInputs;
  onSaveInputs: (next: FinancialInputs) => Promise<void>;
}

type StatementTab =
  | 'pnl'
  | 'bs'
  | 'fundflow'
  | 'cashflow'
  | 'trialbalance'
  | 'ratios';

const TABS: { id: StatementTab; label: string }[] = [
  { id: 'pnl', label: 'Profit & Loss' },
  { id: 'bs', label: 'Balance Sheet' },
  { id: 'fundflow', label: 'Fund Flow' },
  { id: 'cashflow', label: 'Cash Flow' },
  { id: 'trialbalance', label: 'Trial Balance' },
  { id: 'ratios', label: 'Ratios & Notes' },
];

export const FinancialStatementsView: React.FC<FinancialStatementsViewProps> = ({
  period,
  isLocked,
  inputs,
  onSaveInputs,
}) => {
  const [activeTab, setActiveTab] = useState<StatementTab>('pnl');
  const [draft, setDraft] = useState<FinancialInputs>(inputs);
  const [showEditor, setShowEditor] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [selectedExplanation, setSelectedExplanation] =
    useState<StatementLineExplanation>(STATEMENT_EXPLANATIONS.netProfit);

  // Sync draft when switching periods
  React.useEffect(() => {
    setDraft(inputs);
    setDirty(false);
  }, [inputs]);

  const computed = computeFinancialStatements(draft);
  const cur = period.currency;

  const handleFieldChange = (field: keyof FinancialInputs, rawValue: string) => {
    const parsed = Number(rawValue);
    const safeNum = Number.isFinite(parsed) ? parsed : 0;
    setDraft((prev) => ({ ...prev, [field]: safeNum }));
    setDirty(true);
  };

  const handleSave = async () => {
    if (isLocked) return;
    await onSaveInputs(draft);
    setDirty(false);
  };

  const handleResetSample = () => {
    if (isLocked) return;
    setDraft({ ...DEFAULT_FINANCIAL_INPUTS });
    setDirty(true);
  };

  const inspectLine = (key: keyof typeof STATEMENT_EXPLANATIONS) => {
    if (STATEMENT_EXPLANATIONS[key]) {
      setSelectedExplanation(STATEMENT_EXPLANATIONS[key]);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header + Tabs + Edit Figures Action */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span>{period.entityName}</span>
              <span aria-hidden="true">·</span>
              <span>{period.name}</span>
              <span aria-hidden="true">·</span>
              <span>Linked Three-Statement + Fund Flow Engine</span>
            </div>
            <h1 className="text-xl font-bold text-slate-900 mt-1">
              Interactive Financial Statements Workbook
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {!isLocked && (
              <button
                type="button"
                onClick={() => setShowEditor((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>{showEditor ? 'Hide Figures Editor' : 'Edit Monthly Figures'}</span>
              </button>
            )}
            {dirty && !isLocked && (
              <button
                type="button"
                onClick={() => void handleSave()}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Figures</span>
              </button>
            )}
            {isLocked && (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                <Lock className="w-3.5 h-3.5" />
                <span>Period Finalised (Read-Only)</span>
              </span>
            )}
          </div>
        </div>

        {/* Statement Tabs */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                activeTab === tab.id
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Optional Editable Figures Panel */}
      {showEditor && !isLocked && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Customize Monthly Trial Figures (Live Auto-Sync Across All Statements)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Change any number below to see P&amp;L, Balance Sheet, Fund Flow, Cash Flow, and
                Ratios update together with automatic cash &amp; retained earnings bridging.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleResetSample}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Sample Data</span>
              </button>
              <button
                type="button"
                onClick={() => void handleSave()}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Changes</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
            {/* Group 1: P&L Inputs */}
            <div className="space-y-2.5">
              <div className="font-semibold text-slate-800 pb-1 border-b border-slate-200">
                Profit &amp; Loss Drivers
              </div>
              {(
                [
                  ['grossSales', 'Gross Sales Revenue'],
                  ['salesReturns', 'Sales Returns & Credit Notes'],
                  ['otherIncome', 'Other Operating Income'],
                  ['purchases', 'Inventory Purchases'],
                  ['directFreightAndWages', 'Direct Freight & Factory Labor'],
                  ['closingInventory', 'Closing Inventory (Stock)'],
                  ['salariesExpense', 'Salaries & Payroll'],
                  ['rentExpense', 'Rent & Facility'],
                  ['utilitiesAndAdmin', 'Utilities & Admin'],
                  ['marketingExpense', 'Sales & Marketing'],
                  ['badDebtsProvision', 'Bad Debts Provision'],
                  ['depreciationExpense', 'Monthly Depreciation'],
                  ['interestExpense', 'Loan Interest Expense'],
                  ['incomeTaxRatePct', 'Income Tax Rate (%)'],
                ] as [keyof FinancialInputs, string][]
              ).map(([key, label]) => (
                <div key={key} className="flex items-center justify-between gap-2">
                  <label className="text-slate-600">{label}</label>
                  <input
                    type="number"
                    value={draft[key]}
                    onChange={(e) => handleFieldChange(key, e.target.value)}
                    className="w-28 px-2 py-1 text-right font-mono tabular-nums border border-slate-200 rounded focus:outline-none focus:border-slate-500"
                  />
                </div>
              ))}
            </div>

            {/* Group 2: Working Capital Closing Drivers */}
            <div className="space-y-2.5">
              <div className="font-semibold text-slate-800 pb-1 border-b border-slate-200">
                Closing Working Capital &amp; Capex
              </div>
              {(
                [
                  ['closingReceivables', 'Closing Receivables (Debtors)'],
                  ['closingPrepaid', 'Closing Prepaid Expenses'],
                  ['closingPayables', 'Closing Payables (Creditors)'],
                  ['closingAccruedExpenses', 'Closing Accrued Expenses'],
                  ['closingDeferredRevenue', 'Closing Deferred Revenue'],
                  ['capexAdditions', 'New Fixed Assets Bought (Capex)'],
                  ['taxPaidDuringMonth', 'Cash Income Tax Paid'],
                ] as [keyof FinancialInputs, string][]
              ).map(([key, label]) => (
                <div key={key} className="flex items-center justify-between gap-2">
                  <label className="text-slate-600">{label}</label>
                  <input
                    type="number"
                    value={draft[key]}
                    onChange={(e) => handleFieldChange(key, e.target.value)}
                    className="w-28 px-2 py-1 text-right font-mono tabular-nums border border-slate-200 rounded focus:outline-none focus:border-slate-500"
                  />
                </div>
              ))}
            </div>

            {/* Group 3: Financing & Capital Movements */}
            <div className="space-y-2.5">
              <div className="font-semibold text-slate-800 pb-1 border-b border-slate-200">
                Financing &amp; Opening Baselines
              </div>
              {(
                [
                  ['newLoanProceeds', 'New Long-Term Loan Raised'],
                  ['loanPrincipalRepaid', 'Loan Principal Repaid'],
                  ['newEquityIssued', 'New Share Capital Issued'],
                  ['dividendsPaid', 'Dividends Paid to Owners'],
                  ['openingCash', 'Opening Cash Balance'],
                  ['openingInventory', 'Opening Inventory'],
                  ['openingRetainedEarnings', 'Opening Retained Earnings'],
                ] as [keyof FinancialInputs, string][]
              ).map(([key, label]) => (
                <div key={key} className="flex items-center justify-between gap-2">
                  <label className="text-slate-600">{label}</label>
                  <input
                    type="number"
                    value={draft[key]}
                    onChange={(e) => handleFieldChange(key, e.target.value)}
                    className="w-28 px-2 py-1 text-right font-mono tabular-nums border border-slate-200 rounded focus:outline-none focus:border-slate-500"
                  />
                </div>
              ))}
              {computed.balanceSheet.opening.balanceDiff !== 0 && (
                <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded p-2">
                  Note: Changing Opening baselines individually shifts Opening Assets vs Opening
                  Equity by {formatMoney(computed.balanceSheet.opening.balanceDiff, cur)}. Keep
                  opening Assets = Liabilities + Equity balanced.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Main Statement Grid + Right Beginner Explanation Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden">
          {/* ================= TAB 1: PROFIT & LOSS ================= */}
          {activeTab === 'pnl' && (
            <div>
              <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    Profit &amp; Loss Account (Income Statement)
                  </h2>
                  <p className="text-xs text-slate-500">
                    For the Month Ended {period.name} · Click any highlighted subtotal to see its
                    simple example
                  </p>
                </div>
                <span className="text-xs font-mono text-slate-500">Currency: {cur}</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                      <th className="py-2.5 px-6">Particulars</th>
                      <th className="py-2.5 px-4 text-right">Amount ({cur})</th>
                      <th className="py-2.5 px-6 text-right">% of Net Sales</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    <tr>
                      <td className="py-2.5 px-6 text-slate-700">Gross Sales Revenue</td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums">
                        {formatMoney(computed.pnl.grossSales, cur)}
                      </td>
                      <td className="py-2.5 px-6 text-right font-mono text-xs text-slate-500 tabular-nums">
                        {formatPct((computed.pnl.grossSales / (computed.pnl.netSales || 1)) * 100)}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-6 text-slate-600 pl-10">
                        Less: Sales Returns &amp; Credit Notes
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums text-red-700">
                        {formatMoney(-computed.pnl.salesReturns, cur, { accountingParens: true })}
                      </td>
                      <td className="py-2.5 px-6 text-right font-mono text-xs text-slate-500 tabular-nums">
                        {formatPct((-computed.pnl.salesReturns / (computed.pnl.netSales || 1)) * 100)}
                      </td>
                    </tr>
                    <tr
                      onClick={() => inspectLine('netRevenue')}
                      className="bg-slate-50/80 font-semibold cursor-pointer hover:bg-slate-100/80 transition-colors"
                    >
                      <td className="py-2.5 px-6 text-slate-900">Net Revenue (Net Sales)</td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-900">
                        {formatMoney(computed.pnl.netSales, cur)}
                      </td>
                      <td className="py-2.5 px-6 text-right font-mono text-xs text-slate-700 tabular-nums">
                        100.0%
                      </td>
                    </tr>

                    {/* COGS Breakdown */}
                    <tr>
                      <td className="py-2 px-6 text-xs text-slate-500 pl-10">
                        Opening Inventory ({formatMoney(computed.pnl.openingInventory, cur)}) +
                        Purchases ({formatMoney(computed.pnl.purchases, cur)}) + Direct Freight (
                        {formatMoney(computed.pnl.directFreightAndWages, cur)}) − Closing Stock (
                        {formatMoney(computed.pnl.closingInventory, cur)})
                      </td>
                      <td className="py-2 px-4 text-right font-mono text-xs text-slate-500" />
                      <td className="py-2 px-6 text-right font-mono text-xs text-slate-500" />
                    </tr>
                    <tr
                      onClick={() => inspectLine('cogs')}
                      className="cursor-pointer hover:bg-slate-50 transition-colors"
                    >
                      <td className="py-2.5 px-6 text-slate-800 font-medium">
                        Less: Cost of Goods Sold (COGS)
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-900">
                        {formatMoney(-computed.pnl.cogs, cur, { accountingParens: true })}
                      </td>
                      <td className="py-2.5 px-6 text-right font-mono text-xs text-slate-500 tabular-nums">
                        {formatPct((computed.pnl.cogs / (computed.pnl.netSales || 1)) * 100)}
                      </td>
                    </tr>
                    <tr
                      onClick={() => inspectLine('grossProfit')}
                      className="bg-slate-50/80 font-semibold cursor-pointer hover:bg-slate-100/80 transition-colors"
                    >
                      <td className="py-3 px-6 text-slate-900">Gross Profit</td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-900">
                        {formatMoney(computed.pnl.grossProfit, cur)}
                      </td>
                      <td className="py-3 px-6 text-right font-mono text-xs text-emerald-700 tabular-nums">
                        {formatPct(computed.ratios.grossMarginPct)}
                      </td>
                    </tr>

                    {/* Other Income & OpEx */}
                    <tr>
                      <td className="py-2.5 px-6 text-slate-700">Add: Other Operating Income</td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums">
                        {formatMoney(computed.pnl.otherIncome, cur)}
                      </td>
                      <td className="py-2.5 px-6 text-right font-mono text-xs text-slate-500 tabular-nums">
                        {formatPct((computed.pnl.otherIncome / (computed.pnl.netSales || 1)) * 100)}
                      </td>
                    </tr>
                    {[
                      ['Salaries & Payroll Expense', computed.pnl.salariesExpense],
                      ['Rent & Facility Expense', computed.pnl.rentExpense],
                      ['Utilities & Admin Expense', computed.pnl.utilitiesAndAdmin],
                      ['Sales & Marketing Expense', computed.pnl.marketingExpense],
                      ['Provision for Doubtful Debts', computed.pnl.badDebtsProvision],
                    ].map(([label, val]) => (
                      <tr key={label as string}>
                        <td className="py-2 px-6 text-slate-600 pl-10">Less: {label}</td>
                        <td className="py-2 px-4 text-right font-mono tabular-nums text-slate-800">
                          {formatMoney(-(val as number), cur, { accountingParens: true })}
                        </td>
                        <td className="py-2 px-6 text-right font-mono text-xs text-slate-500 tabular-nums">
                          {formatPct(((val as number) / (computed.pnl.netSales || 1)) * 100)}
                        </td>
                      </tr>
                    ))}

                    <tr
                      onClick={() => inspectLine('ebitda')}
                      className="bg-slate-50/80 font-semibold cursor-pointer hover:bg-slate-100/80 transition-colors"
                    >
                      <td className="py-2.5 px-6 text-slate-900">EBITDA</td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-900">
                        {formatMoney(computed.pnl.ebitda, cur)}
                      </td>
                      <td className="py-2.5 px-6 text-right font-mono text-xs text-slate-700 tabular-nums">
                        {formatPct(computed.ratios.ebitdaMarginPct)}
                      </td>
                    </tr>
                    <tr
                      onClick={() => inspectLine('depreciation')}
                      className="cursor-pointer hover:bg-slate-50 transition-colors"
                    >
                      <td className="py-2.5 px-6 text-slate-700 pl-10">
                        Less: Depreciation &amp; Amortization (Non-Cash)
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-800">
                        {formatMoney(-computed.pnl.depreciationExpense, cur, {
                          accountingParens: true,
                        })}
                      </td>
                      <td className="py-2.5 px-6 text-right font-mono text-xs text-slate-500 tabular-nums">
                        {formatPct(
                          (computed.pnl.depreciationExpense / (computed.pnl.netSales || 1)) * 100
                        )}
                      </td>
                    </tr>
                    <tr className="font-medium">
                      <td className="py-2.5 px-6 text-slate-900">
                        Operating Profit (EBIT)
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-900">
                        {formatMoney(computed.pnl.ebit, cur)}
                      </td>
                      <td className="py-2.5 px-6 text-right font-mono text-xs text-slate-600 tabular-nums">
                        {formatPct((computed.pnl.ebit / (computed.pnl.netSales || 1)) * 100)}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-6 text-slate-600 pl-10">
                        Less: Interest &amp; Finance Costs
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums">
                        {formatMoney(-computed.pnl.interestExpense, cur, {
                          accountingParens: true,
                        })}
                      </td>
                      <td className="py-2.5 px-6 text-right font-mono text-xs text-slate-500 tabular-nums">
                        {formatPct(
                          (computed.pnl.interestExpense / (computed.pnl.netSales || 1)) * 100
                        )}
                      </td>
                    </tr>
                    <tr className="font-medium">
                      <td className="py-2.5 px-6 text-slate-900">Profit Before Tax (PBT)</td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-900">
                        {formatMoney(computed.pnl.pbt, cur)}
                      </td>
                      <td className="py-2.5 px-6 text-right font-mono text-xs text-slate-600 tabular-nums">
                        {formatPct((computed.pnl.pbt / (computed.pnl.netSales || 1)) * 100)}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-6 text-slate-600 pl-10">
                        Less: Income Tax Provision ({draft.incomeTaxRatePct}%)
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums">
                        {formatMoney(-computed.pnl.incomeTaxExpense, cur, {
                          accountingParens: true,
                        })}
                      </td>
                      <td className="py-2.5 px-6 text-right font-mono text-xs text-slate-500 tabular-nums">
                        {formatPct(
                          (computed.pnl.incomeTaxExpense / (computed.pnl.netSales || 1)) * 100
                        )}
                      </td>
                    </tr>
                    <tr
                      onClick={() => inspectLine('netProfit')}
                      className="bg-slate-900 text-white font-bold cursor-pointer"
                    >
                      <td className="py-3.5 px-6">Net Profit After Tax (PAT)</td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums">
                        {formatMoney(computed.pnl.netProfit, cur)}
                      </td>
                      <td className="py-3.5 px-6 text-right font-mono text-xs tabular-nums">
                        {formatPct(computed.ratios.netMarginPct)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ================= TAB 2: BALANCE SHEET ================= */}
          {activeTab === 'bs' && (
            <div>
              <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    Comparative Balance Sheet
                  </h2>
                  <p className="text-xs text-slate-500">
                    As at End of {period.name} vs. Opening Balance · Assets = Liabilities + Equity
                  </p>
                </div>
                {computed.balanceSheet.closing.balanceDiff === 0 ? (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="w-4 h-4" />
                    Balanced ($0 Diff)
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700">
                    <AlertTriangle className="w-4 h-4" />
                    Diff: {formatMoney(computed.balanceSheet.closing.balanceDiff, cur)}
                  </span>
                )}
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                      <th className="py-2.5 px-6">Balance Sheet Line Item</th>
                      <th className="py-2.5 px-4 text-right">Opening</th>
                      <th className="py-2.5 px-4 text-right">Closing</th>
                      <th className="py-2.5 px-6 text-right">Change</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    <tr className="bg-slate-50 text-xs font-semibold text-slate-700">
                      <td className="py-2 px-6" colSpan={4}>
                        ASSETS
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2 px-6 pl-10 text-slate-600">
                        Property, Plant &amp; Equipment (Gross Cost)
                      </td>
                      <td className="py-2 px-4 text-right font-mono tabular-nums">
                        {formatMoney(computed.balanceSheet.opening.fixedAssetsGross, cur)}
                      </td>
                      <td className="py-2 px-4 text-right font-mono tabular-nums">
                        {formatMoney(computed.balanceSheet.closing.fixedAssetsGross, cur)}
                      </td>
                      <td className="py-2 px-6 text-right font-mono text-xs text-slate-600 tabular-nums">
                        {formatMoney(
                          computed.balanceSheet.closing.fixedAssetsGross -
                            computed.balanceSheet.opening.fixedAssetsGross,
                          cur,
                          { showSign: true }
                        )}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2 px-6 pl-10 text-slate-600">
                        Less: Accumulated Depreciation
                      </td>
                      <td className="py-2 px-4 text-right font-mono tabular-nums text-slate-600">
                        {formatMoney(-computed.balanceSheet.opening.accumDepreciation, cur, {
                          accountingParens: true,
                        })}
                      </td>
                      <td className="py-2 px-4 text-right font-mono tabular-nums text-slate-600">
                        {formatMoney(-computed.balanceSheet.closing.accumDepreciation, cur, {
                          accountingParens: true,
                        })}
                      </td>
                      <td className="py-2 px-6 text-right font-mono text-xs text-slate-600 tabular-nums">
                        {formatMoney(-draft.depreciationExpense, cur)}
                      </td>
                    </tr>
                    <tr
                      onClick={() => inspectLine('netFixedAssets')}
                      className="font-semibold bg-slate-50/50 cursor-pointer hover:bg-slate-100/70"
                    >
                      <td className="py-2.5 px-6 text-slate-900">Total Non-Current Assets (Net Block)</td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums">
                        {formatMoney(computed.balanceSheet.opening.netFixedAssets, cur)}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums">
                        {formatMoney(computed.balanceSheet.closing.netFixedAssets, cur)}
                      </td>
                      <td className="py-2.5 px-6 text-right font-mono text-xs tabular-nums">
                        {formatMoney(
                          computed.balanceSheet.closing.netFixedAssets -
                            computed.balanceSheet.opening.netFixedAssets,
                          cur,
                          { showSign: true }
                        )}
                      </td>
                    </tr>

                    {[
                      [
                        'Cash & Bank Balances (Ties to Cash Flow & BRS)',
                        computed.balanceSheet.opening.cash,
                        computed.balanceSheet.closing.cash,
                      ],
                      [
                        'Accounts Receivable (Debtors)',
                        computed.balanceSheet.opening.receivables,
                        computed.balanceSheet.closing.receivables,
                      ],
                      [
                        'Inventory (Closing Stock)',
                        computed.balanceSheet.opening.inventory,
                        computed.balanceSheet.closing.inventory,
                      ],
                      [
                        'Prepaid Expenses',
                        computed.balanceSheet.opening.prepaid,
                        computed.balanceSheet.closing.prepaid,
                      ],
                    ].map(([label, op, cl]) => (
                      <tr key={label as string}>
                        <td className="py-2 px-6 pl-10 text-slate-700">{label}</td>
                        <td className="py-2 px-4 text-right font-mono tabular-nums">
                          {formatMoney(op as number, cur)}
                        </td>
                        <td className="py-2 px-4 text-right font-mono tabular-nums">
                          {formatMoney(cl as number, cur)}
                        </td>
                        <td className="py-2 px-6 text-right font-mono text-xs text-slate-600 tabular-nums">
                          {formatMoney((cl as number) - (op as number), cur, { showSign: true })}
                        </td>
                      </tr>
                    ))}

                    <tr
                      onClick={() => inspectLine('workingCapital')}
                      className="font-semibold bg-slate-50/50 cursor-pointer hover:bg-slate-100/70"
                    >
                      <td className="py-2.5 px-6 text-slate-900">Total Current Assets</td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums">
                        {formatMoney(computed.balanceSheet.opening.currentAssets, cur)}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums">
                        {formatMoney(computed.balanceSheet.closing.currentAssets, cur)}
                      </td>
                      <td className="py-2.5 px-6 text-right font-mono text-xs tabular-nums">
                        {formatMoney(
                          computed.balanceSheet.closing.currentAssets -
                            computed.balanceSheet.opening.currentAssets,
                          cur,
                          { showSign: true }
                        )}
                      </td>
                    </tr>

                    <tr className="bg-slate-900 text-white font-bold">
                      <td className="py-3 px-6">TOTAL ASSETS</td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums">
                        {formatMoney(computed.balanceSheet.opening.totalAssets, cur)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums">
                        {formatMoney(computed.balanceSheet.closing.totalAssets, cur)}
                      </td>
                      <td className="py-3 px-6 text-right font-mono text-xs tabular-nums">
                        {formatMoney(
                          computed.balanceSheet.closing.totalAssets -
                            computed.balanceSheet.opening.totalAssets,
                          cur,
                          { showSign: true }
                        )}
                      </td>
                    </tr>

                    {/* EQUITY & LIABILITIES */}
                    <tr className="bg-slate-50 text-xs font-semibold text-slate-700">
                      <td className="py-2 px-6" colSpan={4}>
                        EQUITY &amp; LIABILITIES
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2 px-6 pl-10 text-slate-700">Share Capital</td>
                      <td className="py-2 px-4 text-right font-mono tabular-nums">
                        {formatMoney(computed.balanceSheet.opening.shareCapital, cur)}
                      </td>
                      <td className="py-2 px-4 text-right font-mono tabular-nums">
                        {formatMoney(computed.balanceSheet.closing.shareCapital, cur)}
                      </td>
                      <td className="py-2 px-6 text-right font-mono text-xs text-slate-600 tabular-nums">
                        {formatMoney(
                          computed.balanceSheet.closing.shareCapital -
                            computed.balanceSheet.opening.shareCapital,
                          cur,
                          { showSign: true }
                        )}
                      </td>
                    </tr>
                    <tr
                      onClick={() => inspectLine('retainedEarnings')}
                      className="cursor-pointer hover:bg-slate-50"
                    >
                      <td className="py-2 px-6 pl-10 text-slate-800 font-medium">
                        Retained Earnings (Opening + Net Profit − Dividends)
                      </td>
                      <td className="py-2 px-4 text-right font-mono tabular-nums">
                        {formatMoney(computed.balanceSheet.opening.retainedEarnings, cur)}
                      </td>
                      <td className="py-2 px-4 text-right font-mono tabular-nums">
                        {formatMoney(computed.balanceSheet.closing.retainedEarnings, cur)}
                      </td>
                      <td className="py-2 px-6 text-right font-mono text-xs text-emerald-700 tabular-nums">
                        {formatMoney(
                          computed.balanceSheet.closing.retainedEarnings -
                            computed.balanceSheet.opening.retainedEarnings,
                          cur,
                          { showSign: true }
                        )}
                      </td>
                    </tr>
                    <tr className="font-semibold bg-slate-50/50">
                      <td className="py-2.5 px-6 text-slate-900">Total Shareholders’ Equity</td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums">
                        {formatMoney(computed.balanceSheet.opening.totalEquity, cur)}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums">
                        {formatMoney(computed.balanceSheet.closing.totalEquity, cur)}
                      </td>
                      <td className="py-2.5 px-6 text-right font-mono text-xs tabular-nums">
                        {formatMoney(
                          computed.balanceSheet.closing.totalEquity -
                            computed.balanceSheet.opening.totalEquity,
                          cur,
                          { showSign: true }
                        )}
                      </td>
                    </tr>

                    <tr>
                      <td className="py-2.5 px-6 text-slate-800 font-medium">
                        Non-Current Liabilities: Long-Term Bank Debt
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums">
                        {formatMoney(computed.balanceSheet.opening.longTermDebt, cur)}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums">
                        {formatMoney(computed.balanceSheet.closing.longTermDebt, cur)}
                      </td>
                      <td className="py-2.5 px-6 text-right font-mono text-xs text-slate-600 tabular-nums">
                        {formatMoney(
                          computed.balanceSheet.closing.longTermDebt -
                            computed.balanceSheet.opening.longTermDebt,
                          cur,
                          { showSign: true }
                        )}
                      </td>
                    </tr>

                    {[
                      [
                        'Accounts Payable (Trade Creditors)',
                        computed.balanceSheet.opening.payables,
                        computed.balanceSheet.closing.payables,
                      ],
                      [
                        'Accrued Expenses Payable',
                        computed.balanceSheet.opening.accruedExpenses,
                        computed.balanceSheet.closing.accruedExpenses,
                      ],
                      [
                        'Deferred / Unearned Revenue',
                        computed.balanceSheet.opening.deferredRevenue,
                        computed.balanceSheet.closing.deferredRevenue,
                      ],
                      [
                        'Income Tax Payable',
                        computed.balanceSheet.opening.taxPayable,
                        computed.balanceSheet.closing.taxPayable,
                      ],
                    ].map(([label, op, cl]) => (
                      <tr key={label as string}>
                        <td className="py-2 px-6 pl-10 text-slate-700">{label}</td>
                        <td className="py-2 px-4 text-right font-mono tabular-nums">
                          {formatMoney(op as number, cur)}
                        </td>
                        <td className="py-2 px-4 text-right font-mono tabular-nums">
                          {formatMoney(cl as number, cur)}
                        </td>
                        <td className="py-2 px-6 text-right font-mono text-xs text-slate-600 tabular-nums">
                          {formatMoney((cl as number) - (op as number), cur, { showSign: true })}
                        </td>
                      </tr>
                    ))}

                    <tr className="font-semibold bg-slate-50/50">
                      <td className="py-2.5 px-6 text-slate-900">Total Current Liabilities</td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums">
                        {formatMoney(computed.balanceSheet.opening.currentLiabilities, cur)}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums">
                        {formatMoney(computed.balanceSheet.closing.currentLiabilities, cur)}
                      </td>
                      <td className="py-2.5 px-6 text-right font-mono text-xs tabular-nums">
                        {formatMoney(
                          computed.balanceSheet.closing.currentLiabilities -
                            computed.balanceSheet.opening.currentLiabilities,
                          cur,
                          { showSign: true }
                        )}
                      </td>
                    </tr>

                    <tr className="bg-slate-900 text-white font-bold">
                      <td className="py-3 px-6">TOTAL EQUITY &amp; LIABILITIES</td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums">
                        {formatMoney(computed.balanceSheet.opening.totalLiabilitiesAndEquity, cur)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums">
                        {formatMoney(computed.balanceSheet.closing.totalLiabilitiesAndEquity, cur)}
                      </td>
                      <td className="py-3 px-6 text-right font-mono text-xs tabular-nums">
                        {formatMoney(
                          computed.balanceSheet.closing.totalLiabilitiesAndEquity -
                            computed.balanceSheet.opening.totalLiabilitiesAndEquity,
                          cur,
                          { showSign: true }
                        )}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ================= TAB 3: FUND FLOW STATEMENT ================= */}
          {activeTab === 'fundflow' && (
            <div className="divide-y divide-slate-200">
              <div className="px-6 py-4 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    Fund Flow Statement (Two-Part Reconciliation)
                  </h2>
                  <p className="text-xs text-slate-500">
                    Part A proves Net Working Capital change · Part B proves Sources of Funds =
                    Applications of Funds
                  </p>
                </div>
                {computed.fundFlow.diff === 0 ? (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="w-4 h-4" />
                    Reconciled
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700">
                    <AlertTriangle className="w-4 h-4" />
                    Diff: {formatMoney(computed.fundFlow.diff, cur)}
                  </span>
                )}
              </div>

              {/* Part A: Schedule of Changes in Working Capital */}
              <div>
                <div
                  onClick={() => inspectLine('workingCapital')}
                  className="px-6 py-3 bg-slate-50 cursor-pointer hover:bg-slate-100/80 flex items-center justify-between"
                >
                  <span className="text-xs font-bold text-slate-800">
                    Part A — Schedule of Changes in Working Capital
                  </span>
                  <span className="text-xs text-slate-500">
                    Rule: CA ↑ increases WC · CL ↑ decreases WC
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500">
                        <th className="py-2.5 px-6 font-medium">Working Capital Component</th>
                        <th className="py-2.5 px-3 text-right font-medium">Opening</th>
                        <th className="py-2.5 px-3 text-right font-medium">Closing</th>
                        <th className="py-2.5 px-6 text-right font-medium">
                          Effect on Working Capital
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {computed.fundFlow.workingCapitalRows.map((row) => (
                        <tr key={row.label}>
                          <td className="py-2 px-6 text-slate-700">
                            <span className="text-slate-400 mr-2">
                              {row.group === 'Current Assets' ? 'CA' : 'CL'}
                            </span>
                            {row.label}
                          </td>
                          <td className="py-2 px-3 text-right font-mono tabular-nums">
                            {formatMoney(row.opening, cur)}
                          </td>
                          <td className="py-2 px-3 text-right font-mono tabular-nums">
                            {formatMoney(row.closing, cur)}
                          </td>
                          <td
                            className={`py-2 px-6 text-right font-mono tabular-nums font-medium ${
                              row.wcEffect > 0
                                ? 'text-emerald-700'
                                : row.wcEffect < 0
                                ? 'text-red-700'
                                : 'text-slate-500'
                            }`}
                          >
                            {formatMoney(row.wcEffect, cur, { showSign: true })}
                          </td>
                        </tr>
                      ))}
                      <tr className="bg-slate-50 font-semibold text-sm border-t border-slate-200">
                        <td className="py-2.5 px-6 text-slate-900">
                          Net Working Capital (Current Assets − Current Liabilities)
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                          {formatMoney(computed.fundFlow.openingWorkingCapital, cur)}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                          {formatMoney(computed.fundFlow.closingWorkingCapital, cur)}
                        </td>
                        <td className="py-2.5 px-6 text-right font-mono tabular-nums text-emerald-700">
                          {formatMoney(computed.fundFlow.netChangeInWorkingCapital, cur, {
                            showSign: true,
                          })}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Part B: Sources & Applications of Funds */}
              <div>
                <div
                  onClick={() => inspectLine('ffo')}
                  className="px-6 py-3 bg-slate-50 cursor-pointer hover:bg-slate-100/80 flex items-center justify-between"
                >
                  <span className="text-xs font-bold text-slate-800">
                    Part B — Statement of Sources &amp; Application of Funds
                  </span>
                  <span className="text-xs font-mono text-slate-600">
                    FFO = Net Profit ({formatMoney(computed.pnl.netProfit, cur)}) + Dep (
                    {formatMoney(draft.depreciationExpense, cur)}) ={' '}
                    {formatMoney(computed.fundFlow.fundsFromOperations, cur)}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-200">
                  {/* Sources */}
                  <div>
                    <div className="px-6 py-2.5 text-xs font-semibold text-slate-700 border-b border-slate-200 bg-slate-50/40">
                      Sources of Funds (Where Long-Term Funds Came From)
                    </div>
                    <div className="divide-y divide-slate-100">
                      {computed.fundFlow.sources.map((src) => (
                        <div key={src.label} className="px-6 py-3 flex items-start justify-between gap-3">
                          <div>
                            <div className="text-sm font-medium text-slate-900">{src.label}</div>
                            <div className="text-xs text-slate-500 mt-0.5">{src.note}</div>
                          </div>
                          <div className="font-mono text-sm font-semibold text-slate-900 tabular-nums shrink-0">
                            {formatMoney(src.amount, cur)}
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="px-6 py-3 bg-slate-900 text-white flex items-center justify-between font-bold text-sm">
                      <span>Total Sources of Funds</span>
                      <span className="font-mono tabular-nums">
                        {formatMoney(computed.fundFlow.totalSources, cur)}
                      </span>
                    </div>
                  </div>

                  {/* Applications */}
                  <div>
                    <div className="px-6 py-2.5 text-xs font-semibold text-slate-700 border-b border-slate-200 bg-slate-50/40">
                      Application of Funds (Where Funds Were Deployed)
                    </div>
                    <div className="divide-y divide-slate-100">
                      {computed.fundFlow.applications.map((app) => (
                        <div key={app.label} className="px-6 py-3 flex items-start justify-between gap-3">
                          <div>
                            <div className="text-sm font-medium text-slate-900">{app.label}</div>
                            <div className="text-xs text-slate-500 mt-0.5">{app.note}</div>
                          </div>
                          <div className="font-mono text-sm font-semibold text-slate-900 tabular-nums shrink-0">
                            {formatMoney(app.amount, cur)}
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="px-6 py-3 bg-slate-900 text-white flex items-center justify-between font-bold text-sm">
                      <span>Total Applications of Funds</span>
                      <span className="font-mono tabular-nums">
                        {formatMoney(computed.fundFlow.totalApplications, cur)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB 4: CASH FLOW STATEMENT ================= */}
          {activeTab === 'cashflow' && (
            <div>
              <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    Cash Flow Statement (Indirect Method)
                  </h2>
                  <p className="text-xs text-slate-500">
                    For the Month Ended {period.name} · Reconciles Opening Bank Cash to Closing
                    Balance Sheet Cash
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 className="w-4 h-4" />
                  Ties to BS Cash
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                      <th className="py-2.5 px-6">Cash Flow Line Item</th>
                      <th className="py-2.5 px-6 text-right">Amount ({cur})</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    <tr
                      onClick={() => inspectLine('operatingCashFlow')}
                      className="bg-slate-50 text-xs font-bold text-slate-800 cursor-pointer"
                    >
                      <td className="py-2.5 px-6" colSpan={2}>
                        A. CASH FLOW FROM OPERATING ACTIVITIES
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2 px-6 pl-10 text-slate-800 font-medium">
                        Net Profit After Tax (from P&amp;L)
                      </td>
                      <td className="py-2 px-6 text-right font-mono tabular-nums">
                        {formatMoney(computed.cashFlow.netProfit, cur)}
                      </td>
                    </tr>
                    <tr onClick={() => inspectLine('depreciation')} className="cursor-pointer hover:bg-slate-50">
                      <td className="py-2 px-6 pl-10 text-slate-700">
                        Add Back: Depreciation &amp; Amortization (Non-Cash)
                      </td>
                      <td className="py-2 px-6 text-right font-mono tabular-nums text-emerald-700">
                        {formatMoney(computed.cashFlow.depreciationAddBack, cur, { showSign: true })}
                      </td>
                    </tr>
                    {[
                      ['(Increase) / Decrease in Accounts Receivable', computed.cashFlow.changeInReceivables],
                      ['(Increase) / Decrease in Inventory', computed.cashFlow.changeInInventory],
                      ['(Increase) / Decrease in Prepaid Expenses', computed.cashFlow.changeInPrepaid],
                      ['Increase / (Decrease) in Accounts Payable', computed.cashFlow.changeInPayables],
                      ['Increase / (Decrease) in Accrued Expenses', computed.cashFlow.changeInAccrued],
                      ['Increase / (Decrease) in Deferred Revenue', computed.cashFlow.changeInDeferredRev],
                      ['Increase / (Decrease) in Income Tax Payable (Net of Cash Tax Paid)', computed.cashFlow.changeInTaxPayable],
                    ].map(([label, amt]) => (
                      <tr key={label as string}>
                        <td className="py-2 px-6 pl-10 text-slate-600">{label}</td>
                        <td
                          className={`py-2 px-6 text-right font-mono tabular-nums ${
                            (amt as number) < 0 ? 'text-red-700' : 'text-slate-800'
                          }`}
                        >
                          {formatMoney(amt as number, cur, { accountingParens: true })}
                        </td>
                      </tr>
                    ))}
                    <tr
                      onClick={() => inspectLine('operatingCashFlow')}
                      className="bg-slate-50/80 font-semibold cursor-pointer hover:bg-slate-100/80"
                    >
                      <td className="py-2.5 px-6 text-slate-900">
                        Net Cash Generated from Operating Activities (A)
                      </td>
                      <td className="py-2.5 px-6 text-right font-mono tabular-nums text-slate-900">
                        {formatMoney(computed.cashFlow.operatingCashFlow, cur)}
                      </td>
                    </tr>

                    {/* Investing */}
                    <tr
                      onClick={() => inspectLine('investingCashFlow')}
                      className="bg-slate-50 text-xs font-bold text-slate-800 cursor-pointer"
                    >
                      <td className="py-2.5 px-6" colSpan={2}>
                        B. CASH FLOW FROM INVESTING ACTIVITIES
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2 px-6 pl-10 text-slate-600">
                        Purchase of Fixed Assets (Capital Expenditure)
                      </td>
                      <td className="py-2 px-6 text-right font-mono tabular-nums text-red-700">
                        {formatMoney(computed.cashFlow.capexOutflow, cur, { accountingParens: true })}
                      </td>
                    </tr>
                    <tr className="bg-slate-50/80 font-semibold">
                      <td className="py-2.5 px-6 text-slate-900">
                        Net Cash Used in Investing Activities (B)
                      </td>
                      <td className="py-2.5 px-6 text-right font-mono tabular-nums">
                        {formatMoney(computed.cashFlow.investingCashFlow, cur, {
                          accountingParens: true,
                        })}
                      </td>
                    </tr>

                    {/* Financing */}
                    <tr
                      onClick={() => inspectLine('financingCashFlow')}
                      className="bg-slate-50 text-xs font-bold text-slate-800 cursor-pointer"
                    >
                      <td className="py-2.5 px-6" colSpan={2}>
                        C. CASH FLOW FROM FINANCING ACTIVITIES
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2 px-6 pl-10 text-slate-600">
                        Proceeds from New Long-Term Borrowings
                      </td>
                      <td className="py-2 px-6 text-right font-mono tabular-nums text-emerald-700">
                        {formatMoney(computed.cashFlow.newLoanProceeds, cur)}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2 px-6 pl-10 text-slate-600">
                        Repayment of Long-Term Loan Principal
                      </td>
                      <td className="py-2 px-6 text-right font-mono tabular-nums text-red-700">
                        {formatMoney(computed.cashFlow.loanPrincipalRepaid, cur, {
                          accountingParens: true,
                        })}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2 px-6 pl-10 text-slate-600">
                        Proceeds from Issue of Share Capital
                      </td>
                      <td className="py-2 px-6 text-right font-mono tabular-nums">
                        {formatMoney(computed.cashFlow.newEquityIssued, cur)}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2 px-6 pl-10 text-slate-600">
                        Dividends Paid to Shareholders
                      </td>
                      <td className="py-2 px-6 text-right font-mono tabular-nums text-red-700">
                        {formatMoney(computed.cashFlow.dividendsPaid, cur, {
                          accountingParens: true,
                        })}
                      </td>
                    </tr>
                    <tr className="bg-slate-50/80 font-semibold">
                      <td className="py-2.5 px-6 text-slate-900">
                        Net Cash from Financing Activities (C)
                      </td>
                      <td className="py-2.5 px-6 text-right font-mono tabular-nums">
                        {formatMoney(computed.cashFlow.financingCashFlow, cur, {
                          accountingParens: true,
                        })}
                      </td>
                    </tr>

                    {/* Final Cash Bridge */}
                    <tr className="font-semibold">
                      <td className="py-2.5 px-6 text-slate-900">
                        Net Increase / (Decrease) in Cash (A + B + C)
                      </td>
                      <td className="py-2.5 px-6 text-right font-mono tabular-nums text-emerald-700">
                        {formatMoney(computed.cashFlow.netChangeInCash, cur, { showSign: true })}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-6 text-slate-700">
                        Add: Opening Cash &amp; Bank Balance
                      </td>
                      <td className="py-2.5 px-6 text-right font-mono tabular-nums">
                        {formatMoney(computed.cashFlow.openingCash, cur)}
                      </td>
                    </tr>
                    <tr className="bg-slate-900 text-white font-bold">
                      <td className="py-3.5 px-6">
                        Closing Cash &amp; Bank Balance (Matches Balance Sheet)
                      </td>
                      <td className="py-3.5 px-6 text-right font-mono tabular-nums">
                        {formatMoney(computed.cashFlow.closingCash, cur)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ================= TAB 5: ADJUSTED TRIAL BALANCE ================= */}
          {activeTab === 'trialbalance' && (
            <div>
              <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    Adjusted Trial Balance (Pre-Closing)
                  </h2>
                  <p className="text-xs text-slate-500">
                    Master GL list proving Total Debits = Total Credits before drawing up P&amp;L and
                    Balance Sheet
                  </p>
                </div>
                {computed.trialBalance.diff === 0 ? (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="w-4 h-4" />
                    Dr = Cr Balanced
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700">
                    <AlertTriangle className="w-4 h-4" />
                    Diff: {formatMoney(computed.trialBalance.diff, cur)}
                  </span>
                )}
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/70 text-slate-500 font-medium">
                      <th className="py-2.5 px-4">GL Code</th>
                      <th className="py-2.5 px-4">Account Name</th>
                      <th className="py-2.5 px-3">Class</th>
                      <th className="py-2.5 px-4 text-right">Debit (Dr)</th>
                      <th className="py-2.5 px-6 text-right">Credit (Cr)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {computed.trialBalance.rows.map((row) => (
                      <tr key={row.code} className="hover:bg-slate-50/60">
                        <td className="py-2 px-4 font-mono text-slate-500">{row.code}</td>
                        <td className="py-2 px-4 font-medium text-slate-800">{row.account}</td>
                        <td className="py-2 px-3 text-slate-500">{row.category}</td>
                        <td className="py-2 px-4 text-right font-mono tabular-nums text-slate-900">
                          {row.debit > 0 ? formatMoney(row.debit, cur) : '—'}
                        </td>
                        <td className="py-2 px-6 text-right font-mono tabular-nums text-slate-900">
                          {row.credit > 0 ? formatMoney(row.credit, cur) : '—'}
                        </td>
                      </tr>
                    ))}
                    <tr className="bg-slate-900 text-white font-bold text-sm">
                      <td className="py-3 px-4" colSpan={3}>
                        TOTAL ADJUSTED TRIAL BALANCE
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums">
                        {formatMoney(computed.trialBalance.totalDebit, cur)}
                      </td>
                      <td className="py-3 px-6 text-right font-mono tabular-nums">
                        {formatMoney(computed.trialBalance.totalCredit, cur)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ================= TAB 6: OTHER REPORTS, RATIOS & NOTES ================= */}
          {activeTab === 'ratios' && (
            <div className="divide-y divide-slate-200">
              <div className="px-6 py-4">
                <h2 className="text-base font-bold text-slate-900">
                  Other Financial Reports: Equity Statement, Ratios &amp; Disclosure Notes
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Executive liquidity, working capital speed, Statement of Changes in Equity, and
                  statutory footnotes required for complete month-end reporting.
                </p>
              </div>

              {/* Statement of Changes in Equity */}
              <div className="p-6 space-y-3">
                <h3 className="text-sm font-semibold text-slate-900">
                  1. Statement of Changes in Equity
                </h3>
                <div className="overflow-x-auto border border-slate-200 rounded-lg">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-slate-500">
                        <th className="py-2 px-4">Movement</th>
                        <th className="py-2 px-4 text-right">Share Capital</th>
                        <th className="py-2 px-4 text-right">Retained Earnings</th>
                        <th className="py-2 px-4 text-right">Total Equity</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      <tr>
                        <td className="py-2 px-4 text-slate-700">Opening Balance</td>
                        <td className="py-2 px-4 text-right font-mono tabular-nums">
                          {formatMoney(computed.balanceSheet.opening.shareCapital, cur)}
                        </td>
                        <td className="py-2 px-4 text-right font-mono tabular-nums">
                          {formatMoney(computed.balanceSheet.opening.retainedEarnings, cur)}
                        </td>
                        <td className="py-2 px-4 text-right font-mono tabular-nums font-medium">
                          {formatMoney(computed.balanceSheet.opening.totalEquity, cur)}
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2 px-4 text-slate-700">Add: Current Month Net Profit</td>
                        <td className="py-2 px-4 text-right font-mono tabular-nums">—</td>
                        <td className="py-2 px-4 text-right font-mono tabular-nums text-emerald-700">
                          {formatMoney(computed.pnl.netProfit, cur, { showSign: true })}
                        </td>
                        <td className="py-2 px-4 text-right font-mono tabular-nums text-emerald-700">
                          {formatMoney(computed.pnl.netProfit, cur, { showSign: true })}
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2 px-4 text-slate-700">Add: New Equity Issued</td>
                        <td className="py-2 px-4 text-right font-mono tabular-nums">
                          {formatMoney(draft.newEquityIssued, cur)}
                        </td>
                        <td className="py-2 px-4 text-right font-mono tabular-nums">—</td>
                        <td className="py-2 px-4 text-right font-mono tabular-nums">
                          {formatMoney(draft.newEquityIssued, cur)}
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2 px-4 text-slate-700">Less: Dividends Distributed</td>
                        <td className="py-2 px-4 text-right font-mono tabular-nums">—</td>
                        <td className="py-2 px-4 text-right font-mono tabular-nums text-red-700">
                          {formatMoney(-draft.dividendsPaid, cur, { accountingParens: true })}
                        </td>
                        <td className="py-2 px-4 text-right font-mono tabular-nums text-red-700">
                          {formatMoney(-draft.dividendsPaid, cur, { accountingParens: true })}
                        </td>
                      </tr>
                      <tr className="bg-slate-50 font-semibold">
                        <td className="py-2.5 px-4 text-slate-900">Closing Equity Balance</td>
                        <td className="py-2.5 px-4 text-right font-mono tabular-nums">
                          {formatMoney(computed.balanceSheet.closing.shareCapital, cur)}
                        </td>
                        <td className="py-2.5 px-4 text-right font-mono tabular-nums">
                          {formatMoney(computed.balanceSheet.closing.retainedEarnings, cur)}
                        </td>
                        <td className="py-2.5 px-4 text-right font-mono tabular-nums">
                          {formatMoney(computed.balanceSheet.closing.totalEquity, cur)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Key Financial Ratios Grid */}
              <div className="p-6 space-y-3">
                <h3 className="text-sm font-semibold text-slate-900">
                  2. Key Financial Health &amp; Working Capital Ratios
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {[
                    {
                      name: 'Current Ratio',
                      val: formatRatio(computed.ratios.currentRatio),
                      benchmark: 'Healthy > 1.50x',
                      explain: 'Current Assets ÷ Current Liabilities. Tests short-term bill paying ability.',
                    },
                    {
                      name: 'Quick Ratio (Acid Test)',
                      val: formatRatio(computed.ratios.quickRatio),
                      benchmark: 'Healthy > 1.00x',
                      explain: '(Cash + Receivables) ÷ Current Liabilities. Excludes slow-selling stock.',
                    },
                    {
                      name: 'Debt-to-Equity Ratio',
                      val: formatRatio(computed.ratios.debtToEquity),
                      benchmark: 'Conservative < 1.00x',
                      explain: 'Long-Term Debt ÷ Total Equity. Measures financial leverage risk.',
                    },
                    {
                      name: 'DSO (Receivable Days)',
                      val: `${computed.ratios.dsoDays.toFixed(1)} days`,
                      benchmark: 'Lower = Faster Cash',
                      explain: 'Average days customers take to pay invoices after delivery.',
                    },
                    {
                      name: 'DIO (Inventory Days)',
                      val: `${computed.ratios.dioDays.toFixed(1)} days`,
                      benchmark: 'Lower = Leaner Stock',
                      explain: 'Average days stock sits in your warehouse before selling.',
                    },
                    {
                      name: 'Cash Conversion Cycle',
                      val: `${computed.ratios.cashConversionCycle.toFixed(1)} days`,
                      benchmark: 'DIO + DSO − DPO',
                      explain: 'Total days cash stays locked in inventory & debtors before returning.',
                    },
                  ].map((r) => (
                    <div
                      key={r.name}
                      className="border border-slate-200 rounded-lg p-3.5 space-y-1"
                    >
                      <div className="text-xs font-medium text-slate-500">{r.name}</div>
                      <div className="text-lg font-mono font-bold text-slate-900 tabular-nums">
                        {r.val}
                      </div>
                      <div className="text-[11px] font-medium text-emerald-700">{r.benchmark}</div>
                      <p className="text-xs text-slate-600 leading-relaxed pt-1">{r.explain}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Notes to Accounts Checklist */}
              <div className="p-6 space-y-3">
                <h3 className="text-sm font-semibold text-slate-900">
                  3. Mandatory Notes to Accounts &amp; Disclosures (Never Leave Out)
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  {[
                    [
                      'Basis of Preparation & Accounting Policies',
                      'Confirm accrual basis, FIFO/Weighted Average stock method, and SLM/WDV depreciation policy remained consistent.',
                    ],
                    [
                      'Contingent Liabilities & Litigations',
                      'Disclose pending tax disputes, court claims, and active Bank Guarantees / Letters of Credit even if $0 is booked.',
                    ],
                    [
                      'Capital Commitments',
                      'Disclose signed Capex purchase orders (e.g., $40k machine ordered for next month) not yet received or billed.',
                    ],
                    [
                      'Related Party Transactions',
                      'List director salaries, shareholder loans, rent paid to family-owned property, and sister-company sales transparently.',
                    ],
                  ].map(([title, desc]) => (
                    <div key={title} className="bg-slate-50 border border-slate-200 rounded-lg p-3.5">
                      <div className="font-semibold text-slate-900">{title}</div>
                      <p className="text-slate-600 mt-1 leading-relaxed">{desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Sticky Column: Beginner Line-Item Explainer & Worked Example */}
        <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 space-y-4 lg:sticky lg:top-20">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <Info className="w-4 h-4 text-slate-700" />
            <span>Plain-English Line Item Guide</span>
          </div>

          <div className="space-y-2">
            <h3 className="text-base font-bold text-slate-900">
              {selectedExplanation.label}
            </h3>
            <div className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs font-mono text-slate-800">
              {selectedExplanation.formula}
            </div>
          </div>

          <div className="space-y-1">
            <div className="text-xs font-semibold text-slate-900">What It Means Simply</div>
            <p className="text-xs text-slate-600 leading-relaxed">
              {selectedExplanation.simpleExplanation}
            </p>
          </div>

          <div className="space-y-1 bg-slate-50 border border-slate-200 rounded-lg p-3.5">
            <div className="text-xs font-semibold text-slate-900">Simple Business Example</div>
            <p className="text-xs text-slate-700 leading-relaxed">
              {selectedExplanation.businessExample}
            </p>
          </div>

          <div className="space-y-1">
            <div className="text-xs font-semibold text-slate-900">Cross-Statement Link</div>
            <p className="text-xs text-slate-600 leading-relaxed">
              {selectedExplanation.linkedTo}
            </p>
          </div>

          {/* Quick Jump Explanations */}
          <div className="pt-3 border-t border-slate-200 space-y-2">
            <div className="text-[11px] font-semibold text-slate-500">
              Explore Key Concepts
            </div>
            <div className="flex flex-wrap gap-1.5">
              {Object.values(STATEMENT_EXPLANATIONS).map((exp) => (
                <button
                  key={exp.key}
                  type="button"
                  onClick={() => setSelectedExplanation(exp)}
                  className={`px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors ${
                    selectedExplanation.key === exp.key
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {exp.label.split(' (')[0]}
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
