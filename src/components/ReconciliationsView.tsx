import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  Plus,
  Trash2,
  Save,
  Lock,
} from 'lucide-react';
import { BrsItem, BrsWorkbookData, CurrencyCode } from '../types';
import { createSafeId, formatMoney } from '../utils/formatters';

interface ReconciliationsViewProps {
  currency: CurrencyCode;
  isLocked: boolean;
  brsData: BrsWorkbookData;
  onSaveBrs: (next: BrsWorkbookData) => Promise<void>;
}

interface InventoryRow {
  id: string;
  sku: string;
  qty: number;
  unitCost: number;
  estSellingPrice: number;
  sellingCost: number;
}

const INITIAL_STOCK_ROWS: InventoryRow[] = [
  {
    id: 'stk_1',
    sku: 'Standard Commercial Cartons (Healthy)',
    qty: 1400,
    unitCost: 40,
    estSellingPrice: 65,
    sellingCost: 5,
  },
  {
    id: 'stk_2',
    sku: 'Water-Damaged Clearance Stock (Write-Down Example)',
    qty: 50,
    unitCost: 40,
    estSellingPrice: 28,
    sellingCost: 4,
  },
];

export const ReconciliationsView: React.FC<ReconciliationsViewProps> = ({
  currency,
  isLocked,
  brsData,
  onSaveBrs,
}) => {
  const [draft, setDraft] = useState<BrsWorkbookData>(brsData);
  const [dirty, setDirty] = useState(false);

  // Add BRS line form
  const [newDesc, setNewDesc] = useState('');
  const [newAmount, setNewAmount] = useState('');
  const [newKind, setNewKind] = useState<BrsItem['kind']>('less_from_bank');

  // Interactive Inventory Cost vs NRV simulator
  const [stockRows, setStockRows] = useState<InventoryRow[]>(INITIAL_STOCK_ROWS);

  useEffect(() => {
    setDraft(brsData);
    setDirty(false);
  }, [brsData]);

  // BRS Calculations
  const addToBookTotal = draft.items
    .filter((i) => i.kind === 'add_to_book')
    .reduce((s, i) => s + i.amount, 0);
  const lessFromBookTotal = draft.items
    .filter((i) => i.kind === 'less_from_book')
    .reduce((s, i) => s + i.amount, 0);
  const adjustedCashBook =
    draft.balanceAsPerCashBook + addToBookTotal - lessFromBookTotal;

  const addToBankTotal = draft.items
    .filter((i) => i.kind === 'add_to_bank')
    .reduce((s, i) => s + i.amount, 0);
  const lessFromBankTotal = draft.items
    .filter((i) => i.kind === 'less_from_bank')
    .reduce((s, i) => s + i.amount, 0);
  const adjustedBankStatement =
    draft.balanceAsPerBankStatement + addToBankTotal - lessFromBankTotal;

  const brsDifference = adjustedCashBook - adjustedBankStatement;
  const isReconciled = brsDifference === 0;

  const handleAddBrsItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLocked) return;
    const amt = Number(newAmount);
    if (!newDesc.trim() || !Number.isFinite(amt) || amt <= 0) return;
    const item: BrsItem = {
      id: createSafeId('brs'),
      description: newDesc.trim().slice(0, 140),
      amount: Math.round(amt),
      kind: newKind,
    };
    setDraft((prev) => ({ ...prev, items: [...prev.items, item] }));
    setNewDesc('');
    setNewAmount('');
    setDirty(true);
  };

  const handleRemoveBrsItem = (id: string) => {
    if (isLocked) return;
    setDraft((prev) => ({ ...prev, items: prev.items.filter((i) => i.id !== id) }));
    setDirty(true);
  };

  const handleSave = async () => {
    if (isLocked) return;
    await onSaveBrs(draft);
    setDirty(false);
  };

  // Stock Cost vs NRV totals
  const stockSummary = stockRows.map((row) => {
    const totalCost = row.qty * row.unitCost;
    const unitNrv = Math.max(0, row.estSellingPrice - row.sellingCost);
    const totalNrv = row.qty * unitNrv;
    const carryingValue = Math.min(totalCost, totalNrv);
    const writeDown = totalCost - carryingValue;
    return { ...row, totalCost, unitNrv, totalNrv, carryingValue, writeDown };
  });

  const totalStockWriteDown = stockSummary.reduce((s, r) => s + r.writeDown, 0);
  const totalStockCarrying = stockSummary.reduce((s, r) => s + r.carryingValue, 0);

  return (
    <div className="space-y-6">
      {/* BRS Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Reconciliations &amp; Working Papers (BRS + Inventory NRV)
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Interactive Bank Reconciliation Statement (BRS) matching Cash Book to Bank Statement,
            plus Cost vs. Net Realizable Value (NRV) inventory check.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {isReconciled ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="w-4 h-4" />
              BRS Reconciled ($0 Variance)
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700">
              <AlertTriangle className="w-4 h-4" />
              Unreconciled Diff: {formatMoney(brsDifference, currency)}
            </span>
          )}
          {dirty && !isLocked && (
            <button
              type="button"
              onClick={() => void handleSave()}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save BRS</span>
            </button>
          )}
          {isLocked && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
              <Lock className="w-3.5 h-3.5" />
              Locked
            </span>
          )}
        </div>
      </div>

      {/* Interactive Two-Column Bank Reconciliation Statement */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50/70 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <input
              type="text"
              disabled={isLocked}
              value={draft.bankName}
              onChange={(e) => {
                setDraft((p) => ({ ...p, bankName: e.target.value }));
                setDirty(true);
              }}
              className="px-2.5 py-1.5 font-semibold text-slate-900 bg-white border border-slate-200 rounded-md w-72"
            />
            <input
              type="text"
              disabled={isLocked}
              value={draft.statementDate}
              onChange={(e) => {
                setDraft((p) => ({ ...p, statementDate: e.target.value }));
                setDirty(true);
              }}
              className="px-2.5 py-1.5 font-mono text-slate-700 bg-white border border-slate-200 rounded-md w-32"
            />
          </div>
          <div className="text-xs text-slate-500">
            Simple Rule: Fix missing bank charges/wires in your <strong>Cash Book</strong>; adjust
            unpresented cheques/deposits in transit on the <strong>Bank Side</strong>.
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
          {/* Left Side: Cash Book Reconciliation */}
          <div className="p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-slate-900">
                1. Balance as per Company Cash Book (GL)
              </h2>
              <input
                type="number"
                disabled={isLocked}
                value={draft.balanceAsPerCashBook}
                onChange={(e) => {
                  setDraft((p) => ({ ...p, balanceAsPerCashBook: Number(e.target.value) || 0 }));
                  setDirty(true);
                }}
                className="w-32 px-2.5 py-1.5 text-right font-mono text-sm font-semibold border border-slate-200 rounded-md tabular-nums"
              />
            </div>

            <div className="space-y-2">
              <div className="text-xs font-semibold text-emerald-700">
                Add: Direct Credits / Bank Interest (Not Yet in Books)
              </div>
              {draft.items
                .filter((i) => i.kind === 'add_to_book')
                .map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start justify-between gap-2 p-2.5 bg-slate-50 rounded-lg text-xs"
                  >
                    <div>
                      <div className="font-medium text-slate-800">{item.description}</div>
                      {item.exampleNote && (
                        <div className="text-slate-500 mt-0.5">{item.exampleNote}</div>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-mono font-semibold text-emerald-700 tabular-nums">
                        +{formatMoney(item.amount, currency)}
                      </span>
                      {!isLocked && (
                        <button
                          type="button"
                          onClick={() => handleRemoveBrsItem(item.id)}
                          className="text-slate-400 hover:text-red-700"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
            </div>

            <div className="space-y-2">
              <div className="text-xs font-semibold text-red-700">
                Less: Bank Charges / Auto-Debits / Bounced Cheques (Not Yet in Books)
              </div>
              {draft.items
                .filter((i) => i.kind === 'less_from_book')
                .map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start justify-between gap-2 p-2.5 bg-slate-50 rounded-lg text-xs"
                  >
                    <div>
                      <div className="font-medium text-slate-800">{item.description}</div>
                      {item.exampleNote && (
                        <div className="text-slate-500 mt-0.5">{item.exampleNote}</div>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-mono font-semibold text-red-700 tabular-nums">
                        -{formatMoney(item.amount, currency)}
                      </span>
                      {!isLocked && (
                        <button
                          type="button"
                          onClick={() => handleRemoveBrsItem(item.id)}
                          className="text-slate-400 hover:text-red-700"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
            </div>

            <div className="pt-3 border-t border-slate-200 flex items-center justify-between text-sm font-bold text-slate-900">
              <span>Adjusted Cash Book Balance (Post to Balance Sheet)</span>
              <span className="font-mono tabular-nums">
                {formatMoney(adjustedCashBook, currency)}
              </span>
            </div>
          </div>

          {/* Right Side: Bank Statement Reconciliation */}
          <div className="p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-slate-900">
                2. Balance as per Official Bank Statement
              </h2>
              <input
                type="number"
                disabled={isLocked}
                value={draft.balanceAsPerBankStatement}
                onChange={(e) => {
                  setDraft((p) => ({
                    ...p,
                    balanceAsPerBankStatement: Number(e.target.value) || 0,
                  }));
                  setDirty(true);
                }}
                className="w-32 px-2.5 py-1.5 text-right font-mono text-sm font-semibold border border-slate-200 rounded-md tabular-nums"
              />
            </div>

            <div className="space-y-2">
              <div className="text-xs font-semibold text-emerald-700">
                Add: Deposits in Transit (Cheques Deposited, Not Yet Cleared by Bank)
              </div>
              {draft.items
                .filter((i) => i.kind === 'add_to_bank')
                .map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start justify-between gap-2 p-2.5 bg-slate-50 rounded-lg text-xs"
                  >
                    <div>
                      <div className="font-medium text-slate-800">{item.description}</div>
                      {item.exampleNote && (
                        <div className="text-slate-500 mt-0.5">{item.exampleNote}</div>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-mono font-semibold text-emerald-700 tabular-nums">
                        +{formatMoney(item.amount, currency)}
                      </span>
                      {!isLocked && (
                        <button
                          type="button"
                          onClick={() => handleRemoveBrsItem(item.id)}
                          className="text-slate-400 hover:text-red-700"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
            </div>

            <div className="space-y-2">
              <div className="text-xs font-semibold text-red-700">
                Less: Unpresented Cheques (Issued to Suppliers, Not Yet Cashed)
              </div>
              {draft.items
                .filter((i) => i.kind === 'less_from_bank')
                .map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start justify-between gap-2 p-2.5 bg-slate-50 rounded-lg text-xs"
                  >
                    <div>
                      <div className="font-medium text-slate-800">{item.description}</div>
                      {item.exampleNote && (
                        <div className="text-slate-500 mt-0.5">{item.exampleNote}</div>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-mono font-semibold text-red-700 tabular-nums">
                        -{formatMoney(item.amount, currency)}
                      </span>
                      {!isLocked && (
                        <button
                          type="button"
                          onClick={() => handleRemoveBrsItem(item.id)}
                          className="text-slate-400 hover:text-red-700"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
            </div>

            <div className="pt-3 border-t border-slate-200 flex items-center justify-between text-sm font-bold text-slate-900">
              <span>Adjusted Bank Statement Balance</span>
              <span className="font-mono tabular-nums">
                {formatMoney(adjustedBankStatement, currency)}
              </span>
            </div>
          </div>
        </div>

        {/* Add Reconciling Line Form */}
        {!isLocked && (
          <form
            onSubmit={handleAddBrsItem}
            className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex flex-col md:flex-row items-stretch md:items-center gap-3 text-xs"
          >
            <select
              value={newKind}
              onChange={(e) => setNewKind(e.target.value as BrsItem['kind'])}
              className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-700"
            >
              <option value="add_to_book">Add to Cash Book (Direct Receipt / Interest)</option>
              <option value="less_from_book">Less from Cash Book (Bank Fee / Auto-Debit)</option>
              <option value="add_to_bank">Add to Bank Statement (Deposit in Transit)</option>
              <option value="less_from_bank">Less from Bank Statement (Unpresented Cheque)</option>
            </select>
            <input
              type="text"
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="Describe reconciling item (e.g. Cheque #1088 to Vendor)..."
              className="flex-1 px-3 py-2 bg-white border border-slate-200 rounded-lg"
            />
            <input
              type="number"
              min="1"
              value={newAmount}
              onChange={(e) => setNewAmount(e.target.value)}
              placeholder="Amount"
              className="w-32 px-3 py-2 bg-white border border-slate-200 rounded-lg font-mono text-right tabular-nums"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Line</span>
            </button>
          </form>
        )}
      </div>

      {/* Inventory Valuation Working Paper: Cost vs NRV */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Inventory Valuation Working Paper (Lower of Cost or NRV)
            </h2>
            <p className="text-xs text-slate-500">
              Accounting Rule (IAS 2 / Ind AS 2 / ASC 330): Value every stock batch at the LOWER of
              Historical Cost or Net Realizable Value (Selling Price − Selling Costs).
            </p>
          </div>
          <div className="text-xs font-mono text-slate-700 tabular-nums">
            Closing Carrying Value:{' '}
            <strong className="text-slate-900">{formatMoney(totalStockCarrying, currency)}</strong> ·
            Write-Down:{' '}
            <strong className="text-red-700">{formatMoney(totalStockWriteDown, currency)}</strong>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-slate-500">
                <th className="py-2.5 px-6">Stock Batch / SKU</th>
                <th className="py-2.5 px-3 text-right">Qty</th>
                <th className="py-2.5 px-3 text-right">Unit Cost</th>
                <th className="py-2.5 px-3 text-right">Est. Selling Price</th>
                <th className="py-2.5 px-3 text-right">Selling Cost</th>
                <th className="py-2.5 px-3 text-right">Total Cost</th>
                <th className="py-2.5 px-3 text-right">Total NRV</th>
                <th className="py-2.5 px-6 text-right">Write-Down Required</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {stockSummary.map((row, idx) => (
                <tr key={row.id}>
                  <td className="py-2.5 px-6 font-medium text-slate-800">{row.sku}</td>
                  <td className="py-2.5 px-3 text-right">
                    <input
                      type="number"
                      min="0"
                      value={row.qty}
                      onChange={(e) => {
                        const val = Number(e.target.value) || 0;
                        setStockRows((prev) =>
                          prev.map((r, i) => (i === idx ? { ...r, qty: val } : r))
                        );
                      }}
                      className="w-20 px-2 py-1 text-right font-mono border border-slate-200 rounded tabular-nums"
                    />
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    <input
                      type="number"
                      min="0"
                      value={row.unitCost}
                      onChange={(e) => {
                        const val = Number(e.target.value) || 0;
                        setStockRows((prev) =>
                          prev.map((r, i) => (i === idx ? { ...r, unitCost: val } : r))
                        );
                      }}
                      className="w-20 px-2 py-1 text-right font-mono border border-slate-200 rounded tabular-nums"
                    />
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    <input
                      type="number"
                      min="0"
                      value={row.estSellingPrice}
                      onChange={(e) => {
                        const val = Number(e.target.value) || 0;
                        setStockRows((prev) =>
                          prev.map((r, i) => (i === idx ? { ...r, estSellingPrice: val } : r))
                        );
                      }}
                      className="w-20 px-2 py-1 text-right font-mono border border-slate-200 rounded tabular-nums"
                    />
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    <input
                      type="number"
                      min="0"
                      value={row.sellingCost}
                      onChange={(e) => {
                        const val = Number(e.target.value) || 0;
                        setStockRows((prev) =>
                          prev.map((r, i) => (i === idx ? { ...r, sellingCost: val } : r))
                        );
                      }}
                      className="w-16 px-2 py-1 text-right font-mono border border-slate-200 rounded tabular-nums"
                    />
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                    {formatMoney(row.totalCost, currency)}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                    {formatMoney(row.totalNrv, currency)}
                  </td>
                  <td
                    className={`py-2.5 px-6 text-right font-mono font-semibold tabular-nums ${
                      row.writeDown > 0 ? 'text-red-700' : 'text-emerald-700'
                    }`}
                  >
                    {row.writeDown > 0 ? formatMoney(row.writeDown, currency) : 'None ($0)'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {totalStockWriteDown > 0 && (
          <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 text-xs text-slate-700">
            <strong>Required Month-End Entry:</strong> Dr Inventory Write-Down Expense (COGS){' '}
            <span className="font-mono font-semibold">
              {formatMoney(totalStockWriteDown, currency)}
            </span>{' '}
            / Cr Allowance for Inventory Obsolescence{' '}
            <span className="font-mono font-semibold">
              {formatMoney(totalStockWriteDown, currency)}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
