import React, { useMemo, useState } from 'react';
import { Plus, Trash2, Search, Lock } from 'lucide-react';
import { CLOSE_TASKS } from '../data/closeProgrammeData';
import { CurrencyCode, CustomJournalEntry } from '../types';
import { createSafeId, formatMoney } from '../utils/formatters';

interface JournalEntriesLabViewProps {
  currency: CurrencyCode;
  isLocked: boolean;
  customJournals: CustomJournalEntry[];
  onSaveCustomJournals: (next: CustomJournalEntry[]) => Promise<void>;
}

const CATEGORIES = [
  'Accrued Expense',
  'Prepaid Amortization',
  'Depreciation',
  'GRNI Cut-off',
  'Unbilled Revenue',
  'Bad Debts Provision',
  'Payroll Accrual',
  'Tax Provision',
  'Reclassification',
];

export const JournalEntriesLabView: React.FC<JournalEntriesLabViewProps> = ({
  currency,
  isLocked,
  customJournals,
  onSaveCustomJournals,
}) => {
  const [tab, setTab] = useState<'library' | 'register'>('library');
  const [search, setSearch] = useState('');

  // New JV form state
  const [voucherNo, setVoucherNo] = useState(`JV-2026-120${customJournals.length + 1}`);
  const [date, setDate] = useState('2026-12-31');
  const [category, setCategory] = useState('Accrued Expense');
  const [debitAccount, setDebitAccount] = useState('');
  const [creditAccount, setCreditAccount] = useState('');
  const [amount, setAmount] = useState('');
  const [narration, setNarration] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const libraryEntries = useMemo(() => {
    const withLines = CLOSE_TASKS.filter((t) => t.example.journalEntry.lines.length > 0);
    if (!search.trim()) return withLines;
    const q = search.toLowerCase();
    return withLines.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.example.title.toLowerCase().includes(q) ||
        t.example.journalEntry.narration.toLowerCase().includes(q) ||
        t.example.journalEntry.lines.some((l) => l.account.toLowerCase().includes(q))
    );
  }, [search]);

  const handleAddJournal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLocked) return;
    const numAmount = Number(amount);
    if (!debitAccount.trim() || !creditAccount.trim() || !Number.isFinite(numAmount) || numAmount <= 0) {
      setFormError('Enter both Debit Account, Credit Account, and a positive amount.');
      return;
    }
    setFormError(null);
    const nextEntry: CustomJournalEntry = {
      id: createSafeId('jv'),
      voucherNo: voucherNo.trim().slice(0, 32) || `JV-${Date.now()}`,
      date: date.trim() || '2026-12-31',
      category,
      debitAccount: debitAccount.trim().slice(0, 80),
      creditAccount: creditAccount.trim().slice(0, 80),
      amount: Math.round(numAmount),
      narration: narration.trim().slice(0, 240) || `${category} month-end adjustment`,
    };
    const nextList = [nextEntry, ...customJournals];
    await onSaveCustomJournals(nextList);
    setDebitAccount('');
    setCreditAccount('');
    setAmount('');
    setNarration('');
    setVoucherNo(`JV-2026-12${String(nextList.length + 1).padStart(2, '0')}`);
  };

  const handleDeleteJournal = async (id: string) => {
    if (isLocked) return;
    await onSaveCustomJournals(customJournals.filter((j) => j.id !== id));
  };

  const registerTotal = customJournals.reduce((s, j) => s + j.amount, 0);

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Month-End Adjusting Journal Entries &amp; Voucher Register
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Browse every standard month-end Debit/Credit entry with simple examples, or log your own
            adjusting journal vouchers for this period.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setTab('library')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                tab === 'library'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Worked Entry Library ({CLOSE_TASKS.filter((t) => t.example.journalEntry.lines.length > 0).length})
            </button>
            <button
              type="button"
              onClick={() => setTab('register')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                tab === 'register'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              My Period JV Register ({customJournals.length})
            </button>
          </div>
        </div>
      </div>

      {tab === 'library' ? (
        <div className="space-y-4">
          <div className="relative max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search depreciation, GRNI, payroll, prepaid, forex, GST..."
              className="w-full pl-10 pr-4 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-slate-400"
            />
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
            {libraryEntries.map((task) => {
              const totalDr = task.example.journalEntry.lines.reduce((s, l) => s + l.debit, 0);
              return (
                <div
                  key={task.id}
                  className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col"
                >
                  <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50/70">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span className="font-mono font-semibold text-slate-700">
                        Step {task.code} · {task.example.journalEntry.dateLabel}
                      </span>
                      <span className="font-mono text-emerald-700 font-medium tabular-nums">
                        Balanced: {formatMoney(totalDr, currency)}
                      </span>
                    </div>
                    <h2 className="text-sm font-bold text-slate-900 mt-1">
                      {task.example.title}
                    </h2>
                  </div>

                  <div className="p-5 space-y-4 flex-1 flex flex-col justify-between">
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {task.example.scenario}
                    </p>

                    <div className="border border-slate-200 rounded-lg overflow-hidden">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-200 text-slate-500">
                            <th className="py-2 px-3">Account</th>
                            <th className="py-2 px-3 text-right">Dr</th>
                            <th className="py-2 px-3 text-right">Cr</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {task.example.journalEntry.lines.map((line, i) => (
                            <tr key={i}>
                              <td className={`py-2 px-3 text-slate-800 ${line.credit > 0 ? 'pl-7' : 'font-medium'}`}>
                                {line.credit > 0 ? `To ${line.account}` : line.account}
                              </td>
                              <td className="py-2 px-3 text-right font-mono tabular-nums">
                                {line.debit > 0 ? formatMoney(line.debit, currency) : '—'}
                              </td>
                              <td className="py-2 px-3 text-right font-mono tabular-nums">
                                {line.credit > 0 ? formatMoney(line.credit, currency) : '—'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div className="text-[11px] text-slate-500 pt-1">
                      <span className="font-semibold text-slate-700">Narration:</span>{' '}
                      {task.example.journalEntry.narration}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Add New Adjusting Journal Voucher Form */}
          <form
            onSubmit={(e) => void handleAddJournal(e)}
            className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900">Log Adjusting Journal Voucher</h2>
              {isLocked && (
                <span className="inline-flex items-center gap-1 text-xs text-emerald-700">
                  <Lock className="w-3.5 h-3.5" />
                  Locked
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="space-y-1">
                <label className="font-medium text-slate-700">Voucher No.</label>
                <input
                  type="text"
                  disabled={isLocked}
                  value={voucherNo}
                  onChange={(e) => setVoucherNo(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg font-mono focus:outline-none focus:border-slate-500"
                />
              </div>
              <div className="space-y-1">
                <label className="font-medium text-slate-700">Posting Date</label>
                <input
                  type="date"
                  disabled={isLocked}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg font-mono focus:outline-none focus:border-slate-500"
                />
              </div>
            </div>

            <div className="space-y-1 text-xs">
              <label className="font-medium text-slate-700">Adjustment Category</label>
              <select
                disabled={isLocked}
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-slate-500"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1 text-xs">
              <label className="font-medium text-slate-700">Debit Account (Dr)</label>
              <input
                type="text"
                disabled={isLocked}
                value={debitAccount}
                onChange={(e) => setDebitAccount(e.target.value)}
                placeholder="e.g. Electricity Expense"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-slate-500"
              />
            </div>

            <div className="space-y-1 text-xs">
              <label className="font-medium text-slate-700">Credit Account (Cr)</label>
              <input
                type="text"
                disabled={isLocked}
                value={creditAccount}
                onChange={(e) => setCreditAccount(e.target.value)}
                placeholder="e.g. Accrued Expenses Payable"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-slate-500"
              />
            </div>

            <div className="space-y-1 text-xs">
              <label className="font-medium text-slate-700">Amount ({currency})</label>
              <input
                type="number"
                min="1"
                disabled={isLocked}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="e.g. 2500"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg font-mono tabular-nums focus:outline-none focus:border-slate-500"
              />
            </div>

            <div className="space-y-1 text-xs">
              <label className="font-medium text-slate-700">Narration / Basis of Calculation</label>
              <textarea
                rows={2}
                disabled={isLocked}
                value={narration}
                onChange={(e) => setNarration(e.target.value)}
                placeholder="Explain why this entry is booked for audit trail..."
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-slate-500"
              />
            </div>

            {formError && <p className="text-xs text-red-700">{formError}</p>}

            <button
              type="submit"
              disabled={isLocked}
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 disabled:opacity-50 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Post to Period JV Register</span>
            </button>
          </form>

          {/* Saved Custom JV Register */}
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Recorded Month-End Adjusting Vouchers
                </h2>
                <p className="text-xs text-slate-500">
                  Every entry automatically balances Dr = Cr and forms part of your Audit Trail Binder
                </p>
              </div>
              <div className="text-xs font-mono font-semibold text-slate-800 tabular-nums">
                Total Dr/Cr: {formatMoney(registerTotal, currency)}
              </div>
            </div>

            {customJournals.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500">
                No adjusting journal vouchers logged yet for this period.
              </div>
            ) : (
              <div className="divide-y divide-slate-200">
                {customJournals.map((jv) => (
                  <div key={jv.id} className="p-5 flex items-start justify-between gap-4">
                    <div className="space-y-1.5 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-mono font-semibold text-slate-800">{jv.voucherNo}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono">{jv.date}</span>
                        <span aria-hidden="true">·</span>
                        <span>{jv.category}</span>
                      </div>
                      <div className="text-sm text-slate-900">
                        <span className="font-semibold">Dr</span> {jv.debitAccount}{' '}
                        <span className="text-slate-400 mx-1.5">/</span>
                        <span className="font-semibold">Cr</span> {jv.creditAccount}
                      </div>
                      <p className="text-xs text-slate-600">{jv.narration}</p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                        {formatMoney(jv.amount, currency)}
                      </span>
                      {!isLocked && (
                        <button
                          type="button"
                          onClick={() => void handleDeleteJournal(jv.id)}
                          className="p-1.5 text-slate-400 hover:text-red-700 transition-colors"
                          aria-label={`Delete voucher ${jv.voucherNo}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
