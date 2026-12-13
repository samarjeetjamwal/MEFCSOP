export type CurrencyCode = 'USD' | 'INR' | 'EUR' | 'GBP';

export type PeriodStatus = 'open' | 'in_review' | 'finalized';

export type TaskStatus = 'not_started' | 'in_progress' | 'reviewed' | 'finalized';

export type WorkspaceSection =
  | 'overview'
  | 'wizard'
  | 'statements'
  | 'journals'
  | 'reconciliations'
  | 'glossary'
  | 'finalisation';

export interface JournalLine {
  account: string;
  type: 'Asset' | 'Liability' | 'Equity' | 'Income' | 'Expense';
  debit: number;
  credit: number;
}

export interface WorkedExample {
  title: string;
  scenario: string;
  calculationSteps: string[];
  journalEntry: {
    dateLabel: string;
    narration: string;
    lines: JournalLine[];
  };
  statementImpact: {
    pnl: string;
    balanceSheet: string;
    cashFlow: string;
    fundFlow: string;
  };
}

export interface CloseTask {
  id: string;
  phaseId: number;
  code: string;
  title: string;
  targetDay: string;
  ownerRole: string;
  priority: 'Critical' | 'High' | 'Standard';
  plainEnglish: string;
  whyItMatters: string;
  procedureSteps: string[];
  smallThingsNotToMiss: string[];
  auditEvidence: string;
  example: WorkedExample;
}

export interface ClosePhase {
  id: number;
  title: string;
  shortTitle: string;
  dayWindow: string;
  goal: string;
  deliverable: string;
}

export interface TaskProgressRecord {
  taskId: string;
  status: TaskStatus;
  notes: string;
  checkedMicroSteps: string[];
  updatedAt?: string;
}

export interface ClosePeriodRecord {
  id: string;
  ownerId: string;
  name: string;
  entityName: string;
  currency: CurrencyCode;
  status: PeriodStatus;
  preparerName: string;
  reviewerName: string;
  signOffNotes: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface FinancialInputs {
  // Profit & Loss inputs (Current Month)
  grossSales: number;
  salesReturns: number;
  otherIncome: number;
  openingInventory: number;
  purchases: number;
  directFreightAndWages: number;
  closingInventory: number;
  salariesExpense: number;
  rentExpense: number;
  utilitiesAndAdmin: number;
  marketingExpense: number;
  badDebtsProvision: number;
  depreciationExpense: number;
  interestExpense: number;
  incomeTaxRatePct: number;

  // Balance Sheet Opening Balances (Start of Month)
  openingCash: number;
  openingReceivables: number;
  openingPrepaid: number;
  openingFixedAssetsGross: number;
  openingAccumDepreciation: number;
  openingPayables: number;
  openingAccruedExpenses: number;
  openingDeferredRevenue: number;
  openingTaxPayable: number;
  openingLongTermDebt: number;
  openingShareCapital: number;
  openingRetainedEarnings: number;

  // Balance Sheet Closing & Activity Drivers (End of Month)
  closingReceivables: number;
  closingPrepaid: number;
  capexAdditions: number;
  closingPayables: number;
  closingAccruedExpenses: number;
  closingDeferredRevenue: number;
  taxPaidDuringMonth: number;
  newLoanProceeds: number;
  loanPrincipalRepaid: number;
  newEquityIssued: number;
  dividendsPaid: number;
}

export interface BrsItem {
  id: string;
  description: string;
  amount: number;
  kind: 'add_to_book' | 'less_from_book' | 'add_to_bank' | 'less_from_bank';
  exampleNote?: string;
}

export interface BrsWorkbookData {
  bankName: string;
  statementDate: string;
  balanceAsPerCashBook: number;
  balanceAsPerBankStatement: number;
  items: BrsItem[];
}

export interface CustomJournalEntry {
  id: string;
  voucherNo: string;
  date: string;
  category: string;
  narration: string;
  debitAccount: string;
  creditAccount: string;
  amount: number;
}

export interface GlossaryItem {
  id: string;
  term: string;
  category:
    | 'Assets'
    | 'Liabilities'
    | 'Equity & Reserves'
    | 'Profit & Loss'
    | 'Fund Flow'
    | 'Cash Flow'
    | 'Close & Audit';
  whereItAppears: string;
  simpleDefinition: string;
  relatableExample: string;
  quickFormula?: string;
  commonMistake: string;
}
