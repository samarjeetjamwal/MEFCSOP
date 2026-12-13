import { BrsWorkbookData, CustomJournalEntry, FinancialInputs } from '../types';

export const DEFAULT_FINANCIAL_INPUTS: FinancialInputs = {
  // Current Month P&L (Apex Trading Co. - Realistic SME Monthly Figures)
  grossSales: 265000,
  salesReturns: 5000,
  otherIncome: 3500,
  openingInventory: 48000,
  purchases: 142000,
  directFreightAndWages: 16000,
  closingInventory: 56000,
  salariesExpense: 34000,
  rentExpense: 9500,
  utilitiesAndAdmin: 7800,
  marketingExpense: 11200,
  badDebtsProvision: 2500,
  depreciationExpense: 6500,
  interestExpense: 3000,
  incomeTaxRatePct: 25,

  // Opening Balance Sheet (Start of Month — Balances exactly: Assets 422,000 = L+E 422,000)
  // Opening Assets: Cash 54,000 + AR 62,000 + Inv 48,000 + Prepaid 8,000 + Net Fixed Assets (310,000 - 60,000 = 250,000) = 422,000
  openingCash: 54000,
  openingReceivables: 62000,
  openingPrepaid: 8000,
  openingFixedAssetsGross: 310000,
  openingAccumDepreciation: 60000,
  // Opening Liabilities & Equity: AP 44,000 + Accrued 11,000 + DeferredRev 9,000 + TaxPayable 8,000 + LTDebt 120,000 + ShareCap 150,000 + RE 80,000 = 422,000
  openingPayables: 44000,
  openingAccruedExpenses: 11000,
  openingDeferredRevenue: 9000,
  openingTaxPayable: 8000,
  openingLongTermDebt: 120000,
  openingShareCapital: 150000,
  openingRetainedEarnings: 80000,

  // Closing Balance Sheet Working Capital & Capital Activities
  closingReceivables: 71000,
  closingPrepaid: 6500,
  capexAdditions: 24000,
  closingPayables: 51000,
  closingAccruedExpenses: 14500,
  closingDeferredRevenue: 11000,
  taxPaidDuringMonth: 8000,
  newLoanProceeds: 15000,
  loanPrincipalRepaid: 5000,
  newEquityIssued: 0,
  dividendsPaid: 6000,
};

export const DEFAULT_BRS_DATA: BrsWorkbookData = {
  bankName: 'First Commercial Bank — Operating A/C #4821',
  statementDate: '31 Dec 2026',
  balanceAsPerCashBook: 64250,
  balanceAsPerBankStatement: 70900,
  items: [
    {
      id: 'brs_1',
      description: 'Cheque #1042 issued to Apex Packaging Ltd. (not yet presented to bank)',
      amount: 12400,
      kind: 'less_from_bank',
      exampleNote: 'We already deducted this in our books, so deduct from Bank Statement to match.',
    },
    {
      id: 'brs_2',
      description: 'Customer cheque deposited on Dec 31 (still in clearing / deposit in transit)',
      amount: 7600,
      kind: 'add_to_bank',
      exampleNote: 'We recorded receipt in our books, bank will credit it on Jan 2.',
    },
    {
      id: 'brs_3',
      description: 'Direct NEFT/ACH transfer received from Metro Retail (not yet booked)',
      amount: 2450,
      kind: 'add_to_book',
      exampleNote: 'Bank credited our account; pass a receipt entry in our Cash Book.',
    },
    {
      id: 'brs_4',
      description: 'Monthly bank maintenance fee & wire transfer charges on bank statement',
      amount: 600,
      kind: 'less_from_book',
      exampleNote: 'Bank auto-debited charges; pass a Bank Charges Expense entry in our books.',
    },
  ],
};

export const DEFAULT_CUSTOM_JOURNALS: CustomJournalEntry[] = [
  {
    id: 'jv_sample_1',
    voucherNo: 'JV-2026-1201',
    date: '2026-12-31',
    category: 'Accrued Expense',
    narration: 'Provision for December electricity & warehouse utility bills payable in January',
    debitAccount: 'Utilities & Admin Expense',
    creditAccount: 'Accrued Expenses Payable',
    amount: 3500,
  },
  {
    id: 'jv_sample_2',
    voucherNo: 'JV-2026-1202',
    date: '2026-12-31',
    category: 'Depreciation',
    narration: 'Monthly straight-line depreciation on machinery, office equipment & delivery vans',
    debitAccount: 'Depreciation Expense',
    creditAccount: 'Accumulated Depreciation',
    amount: 6500,
  },
  {
    id: 'jv_sample_3',
    voucherNo: 'JV-2026-1203',
    date: '2026-12-31',
    category: 'Prepaid Amortization',
    narration: 'Amortize 1/12th of annual commercial property & transit insurance policy',
    debitAccount: 'Utilities & Admin Expense (Insurance)',
    creditAccount: 'Prepaid Expenses',
    amount: 1500,
  },
];

export interface StatementLineExplanation {
  key: string;
  label: string;
  formula: string;
  simpleExplanation: string;
  businessExample: string;
  linkedTo: string;
}

export const STATEMENT_EXPLANATIONS: Record<string, StatementLineExplanation> = {
  netRevenue: {
    key: 'netRevenue',
    label: 'Net Revenue (Net Sales)',
    formula: 'Gross Sales − Sales Returns & Credit Notes',
    simpleExplanation:
      'The true revenue earned from delivering goods or services during the month after deducting customer returns, discounts, and credit notes.',
    businessExample:
      'If a furniture store ships $265,000 of sofas in December and customers return $5,000 of damaged items, Net Revenue is $260,000.',
    linkedTo: 'Flows from Sales Register & Cut-off Check (Task 1.2) into Profit & Loss top line.',
  },
  cogs: {
    key: 'cogs',
    label: 'Cost of Goods Sold (COGS)',
    formula: 'Opening Inventory + Purchases + Direct Freight & Wages − Closing Inventory',
    simpleExplanation:
      'The direct cost of only the items that were actually sold this month. Unsold stock stays on the Balance Sheet as Closing Inventory.',
    businessExample:
      'A shoe shop starts with $48,000 of shoes, buys $142,000 more, pays $16,000 shipping, and has $56,000 unsold at month-end. Cost of shoes actually sold = $48k + $142k + $16k − $56k = $150,000.',
    linkedTo: 'Closing Inventory simultaneously appears as a Current Asset on the Balance Sheet.',
  },
  grossProfit: {
    key: 'grossProfit',
    label: 'Gross Profit',
    formula: 'Net Revenue − Cost of Goods Sold (COGS)',
    simpleExplanation:
      'How much profit your core products make before paying office salaries, rent, marketing, interest, and taxes.',
    businessExample:
      'Selling coffee for $10 when the beans, milk, and cup cost $4 gives $6 Gross Profit (60% Gross Margin).',
    linkedTo: 'Used to compute Gross Margin % and covers all operating overheads.',
  },
  ebitda: {
    key: 'ebitda',
    label: 'EBITDA (Operating Cash Profit Proxy)',
    formula: 'Gross Profit + Other Income − Operating Expenses (excluding Depreciation)',
    simpleExplanation:
      'Earnings Before Interest, Taxes, Depreciation, and Amortization. Shows pure day-to-day operational profitability before financing, tax structure, and non-cash depreciation.',
    businessExample:
      'Two identical factories with different loan sizes can be compared fairly using EBITDA because loan interest and tax choices are excluded.',
    linkedTo: 'Closely tracks Operating Cash Flow before working capital swings.',
  },
  depreciation: {
    key: 'depreciation',
    label: 'Depreciation Expense',
    formula: '(Asset Cost − Salvage Value) ÷ Useful Life in Months',
    simpleExplanation:
      'Spreading the cost of long-term equipment (vans, laptops, machinery) evenly over the months you use them. No cash leaves the bank when recording depreciation.',
    businessExample:
      'You buy a $60,000 delivery truck that lasts 5 years (60 months). Instead of booking a $60,000 loss in Month 1, you record $1,000 Depreciation Expense each month.',
    linkedTo: 'Deducted on P&L, added to Accumulated Depreciation on Balance Sheet, and ADDED BACK in both Fund Flow (FFO) and Cash Flow (Operating).',
  },
  netProfit: {
    key: 'netProfit',
    label: 'Net Profit After Tax (PAT / Bottom Line)',
    formula: 'Profit Before Tax (PBT) − Income Tax Expense',
    simpleExplanation:
      'The final bottom-line earnings belonging to the business owners after paying every single direct cost, overhead, interest bill, and income tax.',
    businessExample:
      'After all sales, rent, salaries, depreciation, loan interest, and 25% tax, every dollar remaining increases the company’s Retained Earnings.',
    linkedTo: 'Bridges directly into Balance Sheet Retained Earnings, Fund Flow (FFO starting line), and Cash Flow (Operating starting line).',
  },
  netFixedAssets: {
    key: 'netFixedAssets',
    label: 'Net Fixed Assets (Net Block / PP&E)',
    formula: 'Gross Fixed Assets (Opening + Capex Additions) − Closing Accumulated Depreciation',
    simpleExplanation:
      'The remaining book value of physical long-term assets like buildings, machinery, computers, and vehicles after subtracting total wear-and-tear to date.',
    businessExample:
      'Gross equipment rises from $310,000 to $334,000 after buying a $24,000 forklift. Subtracting $66,500 total accumulated depreciation leaves $267,500 Net Block.',
    linkedTo: 'Ties exactly to the Fixed Asset Register (FAR); new additions appear in Investing Cash Flow and Application of Funds.',
  },
  workingCapital: {
    key: 'workingCapital',
    label: 'Net Working Capital',
    formula: 'Total Current Assets − Total Current Liabilities',
    simpleExplanation:
      'The short-term financial cushion available to pay upcoming bills, buy stock, and run daily operations without running out of liquidity.',
    businessExample:
      'If a bakery has $190,000 in cash, customer dues, and flour stock, and owes $85,000 to suppliers and staff this month, its Net Working Capital is $105,000.',
    linkedTo: 'Change in Net Working Capital is the exact bridge connecting Part A and Part B of the Fund Flow Statement.',
  },
  retainedEarnings: {
    key: 'retainedEarnings',
    label: 'Closing Retained Earnings',
    formula: 'Opening Retained Earnings + Current Month Net Profit − Dividends Paid',
    simpleExplanation:
      'Cumulative profits kept inside the business over time instead of being paid out to shareholders as dividends.',
    businessExample:
      'You started the month with $80,000 saved profits, earned $30,000 Net Profit this month, and paid $6,000 dividends. Closing Retained Earnings = $104,000.',
    linkedTo: 'This is the mathematical link that makes the Balance Sheet balance (Assets = Liabilities + Equity).',
  },
  ffo: {
    key: 'ffo',
    label: 'Funds From Operations (FFO)',
    formula: 'Net Profit + Non-Cash / Non-Fund Expenses (Depreciation) + Tax Provision',
    simpleExplanation:
      'How much long-term working-capital fund your core operations truly generated during the month before accounting for non-fund bookkeeping charges like depreciation.',
    businessExample:
      'Even if Net Profit is $29,625, we had deducted $6,500 of Depreciation (which never reduced working capital). Adding it back shows true operating funds generated.',
    linkedTo: 'Primary Source of Funds in Part B of the Fund Flow Statement.',
  },
  operatingCashFlow: {
    key: 'operatingCashFlow',
    label: 'Cash Flow from Operating Activities (Indirect Method)',
    formula: 'Net Profit + Depreciation − Increase in Current Assets (ex-Cash) + Increase in Current Liabilities',
    simpleExplanation:
      'Converts accrual-basis Net Profit into actual cash collected and spent by daily operations. Remember the golden rule: higher Receivables or Inventory uses up cash; higher Payables preserves cash.',
    businessExample:
      'You earned $30,000 profit, but customers still owe you $9,000 more than last month and you stocked up $8,000 extra inventory. Cash from operations is lower than profit because cash is sitting in unpaid invoices and warehouse shelves.',
    linkedTo: 'Combined with Investing and Financing Cash Flows to reconcile Opening Cash to Closing Cash on the Balance Sheet.',
  },
  investingCashFlow: {
    key: 'investingCashFlow',
    label: 'Cash Flow from Investing Activities',
    formula: 'Proceeds from Asset Sales − Capital Expenditure (Purchase of Fixed Assets)',
    simpleExplanation:
      'Cash spent buying long-term assets to grow the business (machinery, computers, delivery trucks) or cash received from selling old assets.',
    businessExample:
      'Buying a $24,000 packaging machine is a cash outflow of ($24,000) under Investing Activities, even though it does not hit the Profit & Loss immediately.',
    linkedTo: 'Matches Capex additions in Fixed Assets and Application of Funds in the Fund Flow Statement.',
  },
  financingCashFlow: {
    key: 'financingCashFlow',
    label: 'Cash Flow from Financing Activities',
    formula: 'New Loans + New Equity Issued − Loan Principal Repaid − Dividends Paid',
    simpleExplanation:
      'Cash flowing between the business and its capital providers (banks and owners) — borrowing money, repaying loan principal, issuing shares, or paying dividends.',
    businessExample:
      'Taking a $15,000 bank term loan, repaying $5,000 of old loan principal, and paying $6,000 dividends results in +$4,000 net Financing Cash Flow.',
    linkedTo: 'Matches changes in Long-Term Debt, Share Capital, and Dividends on the Balance Sheet and Fund Flow Statement.',
  },
};

export function computeFinancialStatements(inputs: FinancialInputs) {
  // 1. PROFIT & LOSS ACCOUNT
  const netSales = inputs.grossSales - inputs.salesReturns;
  const totalRevenue = netSales + inputs.otherIncome;
  const cogs =
    inputs.openingInventory +
    inputs.purchases +
    inputs.directFreightAndWages -
    inputs.closingInventory;
  const grossProfit = netSales - cogs;
  const totalOpExExclDep =
    inputs.salariesExpense +
    inputs.rentExpense +
    inputs.utilitiesAndAdmin +
    inputs.marketingExpense +
    inputs.badDebtsProvision;
  const ebitda = grossProfit + inputs.otherIncome - totalOpExExclDep;
  const ebit = ebitda - inputs.depreciationExpense;
  const pbt = ebit - inputs.interestExpense;
  const incomeTaxExpense = pbt > 0 ? Math.round((pbt * inputs.incomeTaxRatePct) / 100) : 0;
  const netProfit = pbt - incomeTaxExpense;

  // 2. BALANCE SHEET (OPENING & CLOSING)
  const openingNetFixedAssets = inputs.openingFixedAssetsGross - inputs.openingAccumDepreciation;
  const openingCurrentAssets =
    inputs.openingCash + inputs.openingReceivables + inputs.openingInventory + inputs.openingPrepaid;
  const openingTotalAssets = openingNetFixedAssets + openingCurrentAssets;

  const openingCurrentLiabilities =
    inputs.openingPayables +
    inputs.openingAccruedExpenses +
    inputs.openingDeferredRevenue +
    inputs.openingTaxPayable;
  const openingTotalEquity = inputs.openingShareCapital + inputs.openingRetainedEarnings;
  const openingTotalLiabilitiesAndEquity =
    openingTotalEquity + inputs.openingLongTermDebt + openingCurrentLiabilities;
  const openingBalanceDiff = openingTotalAssets - openingTotalLiabilitiesAndEquity;

  // Closing Balance Sheet components
  const closingFixedAssetsGross = inputs.openingFixedAssetsGross + inputs.capexAdditions;
  const closingAccumDepreciation = inputs.openingAccumDepreciation + inputs.depreciationExpense;
  const closingNetFixedAssets = closingFixedAssetsGross - closingAccumDepreciation;

  const closingTaxPayable =
    inputs.openingTaxPayable + incomeTaxExpense - inputs.taxPaidDuringMonth;
  const closingLongTermDebt =
    inputs.openingLongTermDebt + inputs.newLoanProceeds - inputs.loanPrincipalRepaid;
  const closingShareCapital = inputs.openingShareCapital + inputs.newEquityIssued;
  const closingRetainedEarnings =
    inputs.openingRetainedEarnings + netProfit - inputs.dividendsPaid;

  // 3. CASH FLOW STATEMENT (INDIRECT METHOD)
  // Working capital movements (excluding cash)
  const changeInReceivables = inputs.closingReceivables - inputs.openingReceivables;
  const changeInInventory = inputs.closingInventory - inputs.openingInventory;
  const changeInPrepaid = inputs.closingPrepaid - inputs.openingPrepaid;
  const changeInPayables = inputs.closingPayables - inputs.openingPayables;
  const changeInAccrued = inputs.closingAccruedExpenses - inputs.openingAccruedExpenses;
  const changeInDeferredRev = inputs.closingDeferredRevenue - inputs.openingDeferredRevenue;
  const changeInTaxPayable = closingTaxPayable - inputs.openingTaxPayable;

  // Operating Cash Flow
  const operatingCashBeforeWC = netProfit + inputs.depreciationExpense;
  const workingCapitalCashImpact =
    -changeInReceivables -
    changeInInventory -
    changeInPrepaid +
    changeInPayables +
    changeInAccrued +
    changeInDeferredRev +
    changeInTaxPayable;
  const operatingCashFlow = operatingCashBeforeWC + workingCapitalCashImpact;

  // Investing Cash Flow
  const investingCashFlow = -inputs.capexAdditions;

  // Financing Cash Flow
  const financingCashFlow =
    inputs.newLoanProceeds -
    inputs.loanPrincipalRepaid +
    inputs.newEquityIssued -
    inputs.dividendsPaid;

  const netChangeInCash = operatingCashFlow + investingCashFlow + financingCashFlow;
  const closingCash = inputs.openingCash + netChangeInCash;

  // Complete Closing Balance Sheet Totals
  const closingCurrentAssets =
    closingCash + inputs.closingReceivables + inputs.closingInventory + inputs.closingPrepaid;
  const closingTotalAssets = closingNetFixedAssets + closingCurrentAssets;

  const closingCurrentLiabilities =
    inputs.closingPayables +
    inputs.closingAccruedExpenses +
    inputs.closingDeferredRevenue +
    closingTaxPayable;
  const closingTotalEquity = closingShareCapital + closingRetainedEarnings;
  const closingTotalLiabilitiesAndEquity =
    closingTotalEquity + closingLongTermDebt + closingCurrentLiabilities;
  const closingBalanceDiff = closingTotalAssets - closingTotalLiabilitiesAndEquity;

  // 4. FUND FLOW STATEMENT
  // Part A: Schedule of Changes in Working Capital
  const openingWorkingCapital = openingCurrentAssets - openingCurrentLiabilities;
  const closingWorkingCapital = closingCurrentAssets - closingCurrentLiabilities;
  const netChangeInWorkingCapital = closingWorkingCapital - openingWorkingCapital;

  const workingCapitalRows = [
    {
      label: 'Cash & Bank Balances',
      group: 'Current Assets' as const,
      opening: inputs.openingCash,
      closing: closingCash,
      wcEffect: closingCash - inputs.openingCash,
    },
    {
      label: 'Accounts Receivable (Debtors)',
      group: 'Current Assets' as const,
      opening: inputs.openingReceivables,
      closing: inputs.closingReceivables,
      wcEffect: inputs.closingReceivables - inputs.openingReceivables,
    },
    {
      label: 'Inventory (Stock in Trade)',
      group: 'Current Assets' as const,
      opening: inputs.openingInventory,
      closing: inputs.closingInventory,
      wcEffect: inputs.closingInventory - inputs.openingInventory,
    },
    {
      label: 'Prepaid Expenses',
      group: 'Current Assets' as const,
      opening: inputs.openingPrepaid,
      closing: inputs.closingPrepaid,
      wcEffect: inputs.closingPrepaid - inputs.openingPrepaid,
    },
    {
      label: 'Accounts Payable (Creditors)',
      group: 'Current Liabilities' as const,
      opening: inputs.openingPayables,
      closing: inputs.closingPayables,
      wcEffect: -(inputs.closingPayables - inputs.openingPayables),
    },
    {
      label: 'Accrued Expenses Payable',
      group: 'Current Liabilities' as const,
      opening: inputs.openingAccruedExpenses,
      closing: inputs.closingAccruedExpenses,
      wcEffect: -(inputs.closingAccruedExpenses - inputs.openingAccruedExpenses),
    },
    {
      label: 'Deferred / Unearned Revenue',
      group: 'Current Liabilities' as const,
      opening: inputs.openingDeferredRevenue,
      closing: inputs.closingDeferredRevenue,
      wcEffect: -(inputs.closingDeferredRevenue - inputs.openingDeferredRevenue),
    },
    {
      label: 'Income Tax Payable',
      group: 'Current Liabilities' as const,
      opening: inputs.openingTaxPayable,
      closing: closingTaxPayable,
      wcEffect: -(closingTaxPayable - inputs.openingTaxPayable),
    },
  ];

  // Part B: Sources & Application of Funds
  // Note: Income tax payable is inside Current Liabilities, so Net Profit after tax + Depreciation = Funds From Operations!
  const fundsFromOperations = netProfit + inputs.depreciationExpense;

  const fundSources: { label: string; amount: number; note: string }[] = [];
  const fundApplications: { label: string; amount: number; note: string }[] = [];

  if (fundsFromOperations >= 0) {
    fundSources.push({
      label: 'Funds From Operations (Net Profit + Depreciation)',
      amount: fundsFromOperations,
      note: 'Core long-term funds generated by profitable monthly operations',
    });
  } else {
    fundApplications.push({
      label: 'Funds Lost in Operations',
      amount: Math.abs(fundsFromOperations),
      note: 'Operating deficit absorbing working capital',
    });
  }

  if (inputs.newLoanProceeds > 0) {
    fundSources.push({
      label: 'Proceeds from Long-Term Borrowings',
      amount: inputs.newLoanProceeds,
      note: 'New term debt raised from lenders',
    });
  }
  if (inputs.newEquityIssued > 0) {
    fundSources.push({
      label: 'Issue of Share Capital',
      amount: inputs.newEquityIssued,
      note: 'Fresh equity infused by owners/shareholders',
    });
  }

  if (inputs.capexAdditions > 0) {
    fundApplications.push({
      label: 'Purchase of Fixed Assets (Capex)',
      amount: inputs.capexAdditions,
      note: 'Long-term investment in machinery, vehicles & equipment',
    });
  }
  if (inputs.loanPrincipalRepaid > 0) {
    fundApplications.push({
      label: 'Repayment of Long-Term Debt',
      amount: inputs.loanPrincipalRepaid,
      note: 'Reduction of non-current debt obligations',
    });
  }
  if (inputs.dividendsPaid > 0) {
    fundApplications.push({
      label: 'Dividends Paid to Shareholders',
      amount: inputs.dividendsPaid,
      note: 'Distribution of profits out of Retained Earnings',
    });
  }

  if (netChangeInWorkingCapital >= 0) {
    fundApplications.push({
      label: 'Net Increase in Working Capital (from Part A)',
      amount: netChangeInWorkingCapital,
      note: 'Surplus long-term funds retained to strengthen short-term liquidity',
    });
  } else {
    fundSources.push({
      label: 'Net Decrease in Working Capital (from Part A)',
      amount: Math.abs(netChangeInWorkingCapital),
      note: 'Short-term working capital drawn down to fund long-term uses',
    });
  }

  const totalFundSources = fundSources.reduce((s, x) => s + x.amount, 0);
  const totalFundApplications = fundApplications.reduce((s, x) => s + x.amount, 0);
  const fundFlowDiff = totalFundSources - totalFundApplications;

  // 5. ADJUSTED TRIAL BALANCE (Closing Balances — Proves Total Dr = Total Cr!)
  // Remember: Standard Adjusted Trial Balance has Opening Retained Earnings (pre-closing) + all P&L accounts + Closing BS accounts (with COGS & Closing Stock)
  // Let's make it mathematically exact:
  // Assets (Dr) + Expenses (Dr) + Dividends (Dr) = Liabilities (Cr) + Share Capital (Cr) + Opening RE (Cr) + Accum Dep (Cr) + Revenues (Cr)
  const trialBalanceRows = [
    { code: '1010', account: 'Cash & Bank Balances', category: 'Asset', debit: Math.max(0, closingCash), credit: closingCash < 0 ? Math.abs(closingCash) : 0 },
    { code: '1100', account: 'Accounts Receivable (Debtors)', category: 'Asset', debit: inputs.closingReceivables, credit: 0 },
    { code: '1200', account: 'Closing Inventory (Stock)', category: 'Asset', debit: inputs.closingInventory, credit: 0 },
    { code: '1300', account: 'Prepaid Expenses', category: 'Asset', debit: inputs.closingPrepaid, credit: 0 },
    { code: '1500', account: 'Property, Plant & Equipment (Gross)', category: 'Asset', debit: closingFixedAssetsGross, credit: 0 },
    { code: '1590', account: 'Accumulated Depreciation', category: 'Contra-Asset', debit: 0, credit: closingAccumDepreciation },
    { code: '2010', account: 'Accounts Payable (Creditors)', category: 'Liability', debit: 0, credit: inputs.closingPayables },
    { code: '2020', account: 'Accrued Expenses Payable', category: 'Liability', debit: 0, credit: inputs.closingAccruedExpenses },
    { code: '2030', account: 'Deferred / Unearned Revenue', category: 'Liability', debit: 0, credit: inputs.closingDeferredRevenue },
    { code: '2040', account: 'Income Tax Payable', category: 'Liability', debit: closingTaxPayable < 0 ? Math.abs(closingTaxPayable) : 0, credit: Math.max(0, closingTaxPayable) },
    { code: '2500', account: 'Long-Term Bank Debt', category: 'Liability', debit: 0, credit: closingLongTermDebt },
    { code: '3010', account: 'Share Capital', category: 'Equity', debit: 0, credit: closingShareCapital },
    { code: '3020', account: 'Retained Earnings (Opening)', category: 'Equity', debit: 0, credit: inputs.openingRetainedEarnings },
    { code: '3030', account: 'Dividends Distributed', category: 'Equity (Dr)', debit: inputs.dividendsPaid, credit: 0 },
    { code: '4010', account: 'Gross Sales Revenue', category: 'Revenue', debit: 0, credit: inputs.grossSales },
    { code: '4020', account: 'Sales Returns & Allowances', category: 'Contra-Rev', debit: inputs.salesReturns, credit: 0 },
    { code: '4100', account: 'Other Operating Income', category: 'Revenue', debit: 0, credit: inputs.otherIncome },
    { code: '5010', account: 'Cost of Goods Sold (COGS)', category: 'Expense', debit: cogs, credit: 0 },
    { code: '6010', account: 'Salaries & Payroll Expense', category: 'Expense', debit: inputs.salariesExpense, credit: 0 },
    { code: '6020', account: 'Rent & Facility Expense', category: 'Expense', debit: inputs.rentExpense, credit: 0 },
    { code: '6030', account: 'Utilities & Admin Expense', category: 'Expense', debit: inputs.utilitiesAndAdmin, credit: 0 },
    { code: '6040', account: 'Sales & Marketing Expense', category: 'Expense', debit: inputs.marketingExpense, credit: 0 },
    { code: '6050', account: 'Bad Debts Provision Expense', category: 'Expense', debit: inputs.badDebtsProvision, credit: 0 },
    { code: '6100', account: 'Depreciation Expense', category: 'Expense', debit: inputs.depreciationExpense, credit: 0 },
    { code: '7010', account: 'Finance & Interest Expense', category: 'Expense', debit: inputs.interestExpense, credit: 0 },
    { code: '8010', account: 'Income Tax Expense', category: 'Expense', debit: incomeTaxExpense, credit: 0 },
  ];

  const trialBalanceTotalDr = trialBalanceRows.reduce((s, r) => s + r.debit, 0);
  const trialBalanceTotalCr = trialBalanceRows.reduce((s, r) => s + r.credit, 0);
  const trialBalanceDiff = trialBalanceTotalDr - trialBalanceTotalCr;

  // 6. KEY FINANCIAL RATIOS (Monthly + Annualized)
  const grossMarginPct = netSales > 0 ? (grossProfit / netSales) * 100 : 0;
  const ebitdaMarginPct = netSales > 0 ? (ebitda / netSales) * 100 : 0;
  const netMarginPct = netSales > 0 ? (netProfit / netSales) * 100 : 0;
  const currentRatio =
    closingCurrentLiabilities > 0 ? closingCurrentAssets / closingCurrentLiabilities : 0;
  const quickRatio =
    closingCurrentLiabilities > 0
      ? (closingCurrentAssets - inputs.closingInventory - inputs.closingPrepaid) /
        closingCurrentLiabilities
      : 0;
  const debtToEquity =
    closingTotalEquity > 0 ? closingLongTermDebt / closingTotalEquity : 0;
  const dsoDays = netSales > 0 ? (inputs.closingReceivables / netSales) * 30 : 0;
  const dioDays = cogs > 0 ? (inputs.closingInventory / cogs) * 30 : 0;
  const dpoDays = cogs > 0 ? (inputs.closingPayables / cogs) * 30 : 0;
  const cashConversionCycle = dsoDays + dioDays - dpoDays;
  const annualizedRoePct =
    closingTotalEquity > 0 ? ((netProfit * 12) / closingTotalEquity) * 100 : 0;
  const annualizedRoaPct =
    closingTotalAssets > 0 ? ((netProfit * 12) / closingTotalAssets) * 100 : 0;

  return {
    pnl: {
      grossSales: inputs.grossSales,
      salesReturns: inputs.salesReturns,
      netSales,
      otherIncome: inputs.otherIncome,
      totalRevenue,
      openingInventory: inputs.openingInventory,
      purchases: inputs.purchases,
      directFreightAndWages: inputs.directFreightAndWages,
      closingInventory: inputs.closingInventory,
      cogs,
      grossProfit,
      salariesExpense: inputs.salariesExpense,
      rentExpense: inputs.rentExpense,
      utilitiesAndAdmin: inputs.utilitiesAndAdmin,
      marketingExpense: inputs.marketingExpense,
      badDebtsProvision: inputs.badDebtsProvision,
      totalOpExExclDep,
      ebitda,
      depreciationExpense: inputs.depreciationExpense,
      ebit,
      interestExpense: inputs.interestExpense,
      pbt,
      incomeTaxExpense,
      netProfit,
    },
    balanceSheet: {
      opening: {
        cash: inputs.openingCash,
        receivables: inputs.openingReceivables,
        inventory: inputs.openingInventory,
        prepaid: inputs.openingPrepaid,
        currentAssets: openingCurrentAssets,
        fixedAssetsGross: inputs.openingFixedAssetsGross,
        accumDepreciation: inputs.openingAccumDepreciation,
        netFixedAssets: openingNetFixedAssets,
        totalAssets: openingTotalAssets,
        payables: inputs.openingPayables,
        accruedExpenses: inputs.openingAccruedExpenses,
        deferredRevenue: inputs.openingDeferredRevenue,
        taxPayable: inputs.openingTaxPayable,
        currentLiabilities: openingCurrentLiabilities,
        longTermDebt: inputs.openingLongTermDebt,
        shareCapital: inputs.openingShareCapital,
        retainedEarnings: inputs.openingRetainedEarnings,
        totalEquity: openingTotalEquity,
        totalLiabilitiesAndEquity: openingTotalLiabilitiesAndEquity,
        balanceDiff: openingBalanceDiff,
      },
      closing: {
        cash: closingCash,
        receivables: inputs.closingReceivables,
        inventory: inputs.closingInventory,
        prepaid: inputs.closingPrepaid,
        currentAssets: closingCurrentAssets,
        fixedAssetsGross: closingFixedAssetsGross,
        accumDepreciation: closingAccumDepreciation,
        netFixedAssets: closingNetFixedAssets,
        totalAssets: closingTotalAssets,
        payables: inputs.closingPayables,
        accruedExpenses: inputs.closingAccruedExpenses,
        deferredRevenue: inputs.closingDeferredRevenue,
        taxPayable: closingTaxPayable,
        currentLiabilities: closingCurrentLiabilities,
        longTermDebt: closingLongTermDebt,
        shareCapital: closingShareCapital,
        retainedEarnings: closingRetainedEarnings,
        totalEquity: closingTotalEquity,
        totalLiabilitiesAndEquity: closingTotalLiabilitiesAndEquity,
        balanceDiff: closingBalanceDiff,
      },
    },
    fundFlow: {
      openingWorkingCapital,
      closingWorkingCapital,
      netChangeInWorkingCapital,
      workingCapitalRows,
      fundsFromOperations,
      sources: fundSources,
      applications: fundApplications,
      totalSources: totalFundSources,
      totalApplications: totalFundApplications,
      diff: fundFlowDiff,
    },
    cashFlow: {
      netProfit,
      depreciationAddBack: inputs.depreciationExpense,
      operatingCashBeforeWC,
      changeInReceivables: -changeInReceivables,
      changeInInventory: -changeInInventory,
      changeInPrepaid: -changeInPrepaid,
      changeInPayables,
      changeInAccrued,
      changeInDeferredRev,
      changeInTaxPayable,
      workingCapitalCashImpact,
      operatingCashFlow,
      capexOutflow: -inputs.capexAdditions,
      investingCashFlow,
      newLoanProceeds: inputs.newLoanProceeds,
      loanPrincipalRepaid: -inputs.loanPrincipalRepaid,
      newEquityIssued: inputs.newEquityIssued,
      dividendsPaid: -inputs.dividendsPaid,
      financingCashFlow,
      netChangeInCash,
      openingCash: inputs.openingCash,
      closingCash,
      tiesToBalanceSheet: closingCash === closingCash && closingBalanceDiff === 0,
    },
    trialBalance: {
      rows: trialBalanceRows,
      totalDebit: trialBalanceTotalDr,
      totalCredit: trialBalanceTotalCr,
      diff: trialBalanceDiff,
    },
    ratios: {
      grossMarginPct,
      ebitdaMarginPct,
      netMarginPct,
      currentRatio,
      quickRatio,
      debtToEquity,
      dsoDays,
      dioDays,
      dpoDays,
      cashConversionCycle,
      annualizedRoePct,
      annualizedRoaPct,
    },
  };
}
