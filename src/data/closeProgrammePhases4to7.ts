import { CloseTask } from '../types';

export const TASKS_PHASE_4_TO_7: CloseTask[] = [
  // ================= PHASE 4 =================
  {
    id: 'p4_1',
    phaseId: 4,
    code: '4.1',
    title: 'Extract Adjusted Trial Balance & Verify Mathematical Equilibrium',
    targetDay: 'Day +3',
    ownerRole: 'Senior Accountant',
    priority: 'Critical',
    plainEnglish:
      'Generate the full Adjusted Trial Balance after all Phase 1–3 journal entries are posted, and prove that Total Debits equal Total Credits down to the exact cent with no abnormal balances.',
    whyItMatters:
      'The Adjusted Trial Balance is the single launchpad from which your Profit & Loss Account and Balance Sheet are constructed.',
    procedureSteps: [
      'Export the Adjusted Trial Balance showing Opening Balance, Period Debits, Period Credits, and Closing Balance for every GL code.',
      'Confirm Sum of Closing Debits == Sum of Closing Credits (Difference = $0.00).',
      'Check normal balance polarity: Assets & Expenses must normally be Debit; Liabilities, Equity & Revenue must normally be Credit.',
      'Confirm every account is mapped cleanly to a Profit & Loss or Balance Sheet reporting group (no unmapped orphan GL codes!).',
    ],
    smallThingsNotToMiss: [
      'Check newly created GL accounts added during the month—if an account isn’t mapped to your financial statement template, your Balance Sheet won’t balance!',
      'Verify Opening Balances of this month’s Trial Balance still match last month’s finalized Closing Balances exactly (ensures no back-dated edits occurred).',
    ],
    auditEvidence: 'Adjusted Trial Balance Export + Chart-of-Accounts Mapping Check.',
    example: {
      title: 'Checking Trial Balance Equilibrium & Polarity',
      scenario:
        'Apex Trading’s Adjusted Trial Balance lists 26 active accounts. Assets + Expenses + Dividends total $797,400 Debit; Liabilities + Share Capital + Opening Retained Earnings + Accum Dep + Revenue total $797,400 Credit.',
      calculationSteps: [
        'Total Debits = $797,400 | Total Credits = $797,400 → Variance = $0.',
        'Scan polarity: Sales Returns ($5,000 Dr) and Accumulated Depreciation ($66,500 Cr) are valid contra accounts; all other accounts hold expected polarity.',
      ],
      journalEntry: {
        dateLabel: '31 Dec (Verification)',
        narration: 'No posting required unless an unmapped or abnormal balance is discovered.',
        lines: [],
      },
      statementImpact: {
        pnl: 'All Revenue & Expense accounts flow cleanly from TB to P&L.',
        balanceSheet: 'All Asset, Liability & Equity accounts flow cleanly from TB to Balance Sheet.',
        cashFlow: 'Ensures opening vs closing balance deltas are mathematically reliable.',
        fundFlow: 'Guarantees Working Capital and Non-Current changes reconcile identically.',
      },
    },
  },
  {
    id: 'p4_2',
    phaseId: 4,
    code: '4.2',
    title: 'Prepare Revenue, COGS & Gross Profit Schedule',
    targetDay: 'Day +4',
    ownerRole: 'Financial Reporting Lead',
    priority: 'Critical',
    plainEnglish:
      'Assemble the top half of your Profit & Loss Account: Gross Sales minus Returns/Discounts = Net Sales, then subtract Cost of Goods Sold (Opening Stock + Purchases + Direct Freight/Wages − Closing Stock) to arrive at Gross Profit.',
    whyItMatters:
      'Gross Profit and Gross Margin % reveal whether your core products are profitable before office overhead—and instantly expose stock or purchase errors.',
    procedureSteps: [
      'Group product sales, service revenue, and export sales separately; deduct Sales Returns, Trade Discounts, and Credit Notes to show Net Sales.',
      'Compute COGS strictly using: Opening Stock + Net Purchases + Direct Freight/Customs/Factory Wages − Closing Stock.',
      'Calculate Gross Profit (Net Sales − COGS) and Gross Margin % (Gross Profit ÷ Net Sales).',
      'Compare Gross Margin % against prior month and budget; investigate any shift greater than ±2%.',
    ],
    smallThingsNotToMiss: [
      'Ensure Closing Inventory figure in COGS matches the Closing Inventory on the Balance Sheet down to the exact dollar.',
      'Separate Non-Operating Other Income (Bank Interest, Scrap Sales, Forex Gain) BELOW Gross Profit so it doesn’t distort product margins.',
    ],
    auditEvidence: 'Revenue & COGS Sub-Schedule tied to Sales Register and Inventory Valuation.',
    example: {
      title: 'Computing December COGS and Gross Margin %',
      scenario:
        'Apex Trading recorded Gross Sales $265,000, Sales Returns $5,000, Opening Stock $48,000, Purchases $142,000, Direct Freight & Labor $16,000, and Closing Stock $56,000.',
      calculationSteps: [
        'Net Sales = $265,000 − $5,000 = $260,000.',
        'COGS = $48,000 + $142,000 + $16,000 − $56,000 = $150,000.',
        'Gross Profit = $260,000 − $150,000 = $110,000.',
        'Gross Margin % = ($110,000 ÷ $260,000) × 100 = 42.3%.',
      ],
      journalEntry: {
        dateLabel: '31 Dec (Closing Transfer)',
        narration: 'Recognize Closing Inventory and transfer direct costs to Cost of Goods Sold.',
        lines: [
          { account: 'Closing Inventory (Current Asset)', type: 'Asset', debit: 56000, credit: 0 },
          { account: 'Cost of Goods Sold (COGS)', type: 'Expense', debit: 150000, credit: 0 },
          { account: 'Opening Inventory', type: 'Asset', debit: 0, credit: 48000 },
          { account: 'Purchases & Direct Freight/Wages', type: 'Expense', debit: 0, credit: 158000 },
        ],
      },
      statementImpact: {
        pnl: 'Establishes Net Sales ($260,000), COGS ($150,000), and Gross Profit ($110,000).',
        balanceSheet: 'Sets Closing Inventory Asset to $56,000.',
        cashFlow: 'Inventory rise of $8,000 ($56k − $48k) shows as a −$8,000 Operating Cash adjustment.',
        fundFlow: 'Inventory rise of $8,000 increases Working Capital by +$8,000.',
      },
    },
  },
  {
    id: 'p4_3',
    phaseId: 4,
    code: '4.3',
    title: 'Compile Operating Expenses, EBITDA, EBIT & Net Profit (P&L)',
    targetDay: 'Day +4',
    ownerRole: 'Financial Reporting Lead',
    priority: 'Critical',
    plainEnglish:
      'Complete the Profit & Loss Account by subtracting Selling, Admin, and Payroll costs (to get EBITDA), then Depreciation (to get EBIT), then Interest Expense (to get PBT), and finally Income Tax (to get Bottom-Line Net Profit).',
    whyItMatters:
      'Every stakeholder—founders, lenders, and tax authorities—reads the P&L structure in tiers (Gross Profit → EBITDA → EBIT → PBT → PAT) to separate operating performance from financing and taxes.',
    procedureSteps: [
      'Group Operating Expenses cleanly into: Employee Costs, Facility/Rent, Admin & Utilities, Sales & Marketing, and Bad Debts.',
      'Add Other Operating Income and subtract OpEx from Gross Profit to derive EBITDA.',
      'Deduct Depreciation & Amortization to derive Operating Profit (EBIT).',
      'Deduct Finance / Interest Costs to reach Profit Before Tax (PBT).',
      'Deduct Income Tax Expense (Current + Deferred Tax) to finalize Net Profit After Tax (PAT).',
    ],
    smallThingsNotToMiss: [
      'Check that owner dividends or loan principal repayments are NOT sitting inside P&L expenses!',
      'Confirm exceptional / one-off items (e.g., loss on sale of fixed asset, insurance claim) are clearly labeled so management sees recurring vs. one-time profit.',
    ],
    auditEvidence: 'Complete Profit & Loss Statement with % of Net Sales column.',
    example: {
      title: 'Step-by-Step Waterfall From Gross Profit to Net Profit',
      scenario:
        'From Gross Profit $110,000 + Other Income $3,500, deduct Salaries $34,000, Rent $9,500, Admin $7,800, Marketing $11,200, Bad Debts $2,500, Depreciation $6,500, Interest $3,000, and 25% Tax.',
      calculationSteps: [
        'Total OpEx (excl. Dep) = $34k + $9.5k + $7.8k + $11.2k + $2.5k = $65,000.',
        'EBITDA = $110,000 + $3,500 − $65,000 = $48,500 (18.7% margin).',
        'EBIT = $48,500 − $6,500 Depreciation = $42,000.',
        'PBT = $42,000 − $3,000 Interest = $39,000.',
        'Income Tax (25%) = $9,750 → Net Profit After Tax (PAT) = $29,250.',
      ],
      journalEntry: {
        dateLabel: '31 Dec (Income Summary Transfer)',
        narration: 'Transfer current month Net Profit After Tax to Retained Earnings.',
        lines: [
          { account: 'Income Summary (P&L Net Profit)', type: 'Income', debit: 29250, credit: 0 },
          { account: 'Retained Earnings (Equity)', type: 'Equity', debit: 0, credit: 29250 },
        ],
      },
      statementImpact: {
        pnl: 'Finalizes bottom-line Net Profit of $29,250.',
        balanceSheet: 'Retained Earnings increases by $29,250.',
        cashFlow: 'Serves as Line 1 of Indirect Operating Cash Flow ($29,250).',
        fundFlow: 'Net Profit + $6,500 Depreciation = $35,750 Funds From Operations (FFO).',
      },
    },
  },
  {
    id: 'p4_4',
    phaseId: 4,
    code: '4.4',
    title: 'Analytical P&L Variance Review (MoM & Budget vs. Actual)',
    targetDay: 'Day +4',
    ownerRole: 'FP&A / Controller',
    priority: 'High',
    plainEnglish:
      'Put this month’s P&L side-by-side with Last Month, Same Month Last Year, and Budget. Write a 1-sentence business explanation for every line that moved by more than ±10% or ±$2,000.',
    whyItMatters:
      'Variance analysis is the fastest safety net in accounting—a sudden drop in Rent or spike in Utilities immediately catches a missed accrual or double booking BEFORE management sees it!',
    procedureSteps: [
      'Compare Current Month vs Prior Month and Current Month vs Budget for every P&L line.',
      'Flag any variance exceeding your materiality threshold (e.g., >10% or >$2,000).',
      'Drill down into the underlying GL ledger for every flagged line to confirm whether it is a real business driver or an accounting error.',
      'Document concise commentary for the Executive MIS Pack.',
    ],
    smallThingsNotToMiss: [
      'Watch for "Zero-Dollar Lines": if Rent was $9,500 in Nov and $0 in Dec, an invoice or accrual was missed!',
      'Check if a 5-week payroll month or festival sales spike explains a variance legitimately.',
    ],
    auditEvidence: 'MoM & Budget vs Actual Variance Commentary Sheet.',
    example: {
      title: 'Spotting a Missing Accrual via MoM Variance Scan',
      scenario:
        'November Utilities & Admin was $7,900, while draft December shows only $4,400 (−44% variance). Investigating the ledger shows the $3,500 December electricity/audit accrual hadn’t been posted yet.',
      calculationSteps: [
        'Variance = $4,400 − $7,900 = −$3,500 (−44.3%, exceeds 10% threshold).',
        'Investigation reveals unposted accrual → post $3,500 accrual → December becomes $7,900 (0% unexplained error).',
      ],
      journalEntry: {
        dateLabel: '31 Dec (Review Control)',
        narration: 'Analytical check — triggers corrective accrual entry if omission is found.',
        lines: [],
      },
      statementImpact: {
        pnl: 'Eliminates hidden omissions and builds management confidence in reported profit.',
        balanceSheet: 'Prevents understated Accrued Liabilities.',
        cashFlow: 'No cash impact; ensures operating commentary aligns with cash reality.',
        fundFlow: 'Keeps FFO accurate.',
      },
    },
  },

  // ================= PHASE 5 =================
  {
    id: 'p5_1',
    phaseId: 5,
    code: '5.1',
    title: 'Equity, Share Capital & Retained Earnings Roll-Forward',
    targetDay: 'Day +4',
    ownerRole: 'Financial Reporting Lead',
    priority: 'Critical',
    plainEnglish:
      'Bridge Opening Equity to Closing Equity: Opening Retained Earnings + Current Month Net Profit − Dividends Paid = Closing Retained Earnings, plus any new Share Capital issued.',
    whyItMatters:
      'Retained Earnings is the mathematical hinge connecting the Profit & Loss Account to the Balance Sheet. If this roll-forward is off by $1, your Balance Sheet will NOT balance.',
    procedureSteps: [
      'Confirm Opening Share Capital and Opening Retained Earnings match last month’s locked Balance Sheet.',
      'Add current month Net Profit After Tax from the finalized P&L.',
      'Subtract any Dividends declared/paid or Owner Drawings during the month.',
      'Add any fresh equity capital infused (verified against bank receipt & board resolution).',
    ],
    smallThingsNotToMiss: [
      'Never post current-year expenses directly into Retained Earnings—every profit/loss item must pass through P&L (except strict IFRS/GAAP retrospective restatements).',
      'Check statutory legal reserve transfers if required by local corporate law.',
    ],
    auditEvidence: 'Statement of Changes in Equity Roll-Forward & Board Dividend Resolution (if any).',
    example: {
      title: 'Rolling Forward Retained Earnings to Close the Balance Sheet',
      scenario:
        'Apex Trading began December with $150,000 Share Capital and $80,000 Retained Earnings. December Net Profit is $29,250, and shareholders were paid $6,000 dividends.',
      calculationSteps: [
        'Closing Share Capital = $150,000 + $0 = $150,000.',
        'Closing Retained Earnings = $80,000 + $29,250 − $6,000 = $103,250.',
        'Total Closing Equity = $150,000 + $103,250 = $253,250.',
      ],
      journalEntry: {
        dateLabel: '31 Dec',
        narration: 'Close Dividends Distributed account against Retained Earnings.',
        lines: [
          { account: 'Retained Earnings', type: 'Equity', debit: 6000, credit: 0 },
          { account: 'Dividends Distributed', type: 'Equity', debit: 0, credit: 6000 },
        ],
      },
      statementImpact: {
        pnl: 'Dividends do NOT affect P&L Net Profit.',
        balanceSheet: 'Total Equity increases net by +$23,250 ($29,250 profit − $6,000 dividend).',
        cashFlow: 'Dividends Paid (−$6,000) appears in Financing Cash Flow.',
        fundFlow: 'Dividends Paid ($6,000) appears under Application of Funds.',
      },
    },
  },
  {
    id: 'p5_2',
    phaseId: 5,
    code: '5.2',
    title: 'Non-Current Assets, Current Assets & Liabilities Grouping',
    targetDay: 'Day +5',
    ownerRole: 'Financial Reporting Lead',
    priority: 'Critical',
    plainEnglish:
      'Classify every Balance Sheet item strictly into Current (realized/settled within 12 months) vs. Non-Current (beyond 12 months), and tie EVERY line item to its backing schedule (BRS, AR Ageing, Stock Sheet, FAR, Loan Schedule).',
    whyItMatters:
      'Misclassifying long-term items as current distorts your Current Ratio and can accidentally breach bank loan covenants!',
    procedureSteps: [
      'Non-Current Assets: Tie Net Fixed Assets (Gross − Accum Dep) to FAR, plus CWIP, Intangibles, and Long-Term Security Deposits.',
      'Current Assets: Tie Cash to BRS, AR to Ageing (net of Provision), Inventory to Valuation Sheet, and Prepaids to Amortization Schedule.',
      'Non-Current Liabilities: Show Long-Term Loans (portion due >12 months), Deferred Tax Liabilities, and Long-Term Lease Liabilities.',
      'Current Liabilities: Tie AP to Ageing, Accrued Expenses to Accrual Tracker, Deferred Revenue to Waterfall, Tax Payable to Tax Schedule, and Current Portion of Long-Term Debt.',
    ],
    smallThingsNotToMiss: [
      'Never offset a positive bank balance in Bank A against an overdraft in Bank B unless a legal right of set-off exists!',
      'Security deposits for a 3-year office lease belong in Non-Current Assets, not Current Assets.',
      'Verify every single Balance Sheet account has a named supporting schedule—an unsupported Balance Sheet line is an audit failure.',
    ],
    auditEvidence: 'Balance Sheet Substantiation Matrix (Line Item → GL Balance → Schedule Balance → Difference = $0).',
    example: {
      title: 'Separating Current vs. Non-Current Portions of a Bank Loan',
      scenario:
        'Total Closing Bank Loan balance is $130,000. Per the amortization schedule, $24,000 of principal is due over the next 12 months, and $106,000 is due in Years 2–5.',
      calculationSteps: [
        'Current Maturities of Long-Term Debt (Current Liability) = $24,000.',
        'Long-Term Debt (Non-Current Liability) = $106,000.',
        'Total Debt on Balance Sheet remains $130,000, while Current Ratio reflects true 12-month cash obligations.',
      ],
      journalEntry: {
        dateLabel: '31 Dec (Presentation Grouping)',
        narration: 'Reclassify next 12 months principal repayments to Current Maturities for Balance Sheet disclosure.',
        lines: [
          { account: 'Long-Term Bank Loan (Non-Current)', type: 'Liability', debit: 24000, credit: 0 },
          { account: 'Current Maturities of Long-Term Debt', type: 'Liability', debit: 0, credit: 24000 },
        ],
      },
      statementImpact: {
        pnl: 'No P&L impact.',
        balanceSheet: 'Accurately splits Current vs Non-Current Liabilities without changing Total Liabilities.',
        cashFlow: 'No cash impact.',
        fundFlow: 'Important for accurate Working Capital & bank covenant ratio reporting.',
      },
    },
  },
  {
    id: 'p5_3',
    phaseId: 5,
    code: '5.3',
    title: 'Balance Sheet Equation Proof & Comparative Tie-Out',
    targetDay: 'Day +5',
    ownerRole: 'Controller',
    priority: 'Critical',
    plainEnglish:
      'Prove that Total Assets == Total Liabilities + Total Equity with $0.00 variance, and compare Opening Balance Sheet vs. Closing Balance Sheet column-by-column to spot unusual swings.',
    whyItMatters:
      'A comparative Balance Sheet immediately reveals hidden operational trends—like Receivables growing faster than Sales or Cash shrinking despite high profit.',
    procedureSteps: [
      'Check the Golden Equation: Total Assets − (Total Liabilities + Total Equity) == $0.00.',
      'Display Prior Month (Opening) and Current Month (Closing) side-by-side with a Dollar Change column.',
      'Confirm Cash & Bank matches total reconciled Cash across all BRS schedules.',
      'Verify every major Balance Sheet delta (e.g., Fixed Assets +$24k, Debt +$10k) will flow identically into the Fund Flow & Cash Flow statements.',
    ],
    smallThingsNotToMiss: [
      'If your Balance Sheet is out of balance by an exact number, check if that number equals Net Profit (Retained Earnings not linked) or half the difference (a Debit posted as Credit)!',
      'Check if any Asset or Liability shows an impossible negative figure.',
    ],
    auditEvidence: 'Final Comparative Balance Sheet showing $0.00 variance.',
    example: {
      title: 'Proving Apex Trading’s Closing Balance Sheet',
      scenario:
        'After all December entries, Closing Assets = Net Fixed Assets $267,500 + Current Assets $198,025 = $465,525. Closing Equity = $253,250 + Long-Term Debt $130,000 + Current Liabilities $82,275 = $465,525.',
      calculationSteps: [
        'Total Assets = $465,525.',
        'Total Liabilities ($212,275) + Total Equity ($253,250) = $465,525.',
        'Balance Sheet Check = $465,525 − $465,525 = $0.00 (Balanced!).',
      ],
      journalEntry: {
        dateLabel: '31 Dec (Proof Step)',
        narration: 'No posting required — verifies mathematical integrity of the entire ledger.',
        lines: [],
      },
      statementImpact: {
        pnl: 'Confirms P&L Net Profit bridged cleanly into Equity.',
        balanceSheet: 'Confirmed balanced ($0.00 difference).',
        cashFlow: 'Establishes exact Closing Cash target for Cash Flow reconciliation.',
        fundFlow: 'Establishes exact Opening & Closing Working Capital figures.',
      },
    },
  },

  // ================= PHASE 6 =================
  {
    id: 'p6_1',
    phaseId: 6,
    code: '6.1',
    title: 'Fund Flow — Part A: Schedule of Changes in Working Capital',
    targetDay: 'Day +5',
    ownerRole: 'Financial Reporting Lead',
    priority: 'Critical',
    plainEnglish:
      'Compare every Current Asset and Current Liability at the start vs. end of the month to calculate whether your business’s Net Working Capital increased or decreased.',
    whyItMatters:
      'This schedule is Part A of the Fund Flow Statement—it reveals whether short-term financial health improved or tightened during the month.',
    procedureSteps: [
      'List all Opening and Closing Current Assets (Cash, Receivables, Inventory, Prepaids).',
      'List all Opening and Closing Current Liabilities (Payables, Accrued Expenses, Deferred Revenue, Tax Payable).',
      'Compute Opening Working Capital (Opening CA − Opening CL) and Closing Working Capital (Closing CA − Closing CL).',
      'Apply the 2 Golden Rules: Increase in CA = Increases WC (+); Increase in CL = Decreases WC (−).',
      'Compute Net Increase or Net Decrease in Working Capital (Closing WC − Opening WC).',
    ],
    smallThingsNotToMiss: [
      'Include Cash & Bank inside Current Assets for the Fund Flow Working Capital schedule (unlike Operating Cash Flow where Cash is excluded!).',
      'Remember: a change strictly between two Current items (e.g., collecting cash from Debtors) has ZERO net effect on Working Capital.',
    ],
    auditEvidence: 'Part A: Schedule of Changes in Working Capital tied to Comparative Balance Sheet.',
    example: {
      title: 'Computing Monthly Change in Net Working Capital',
      scenario:
        'Opening CA = $172,000, Opening CL = $72,000 → Opening WC = $100,000. Closing CA = $198,025, Closing CL = $82,275 → Closing WC = $115,750.',
      calculationSteps: [
        'Opening Net Working Capital = $172,000 − $72,000 = $100,000.',
        'Closing Net Working Capital = $198,025 − $82,275 = $115,750.',
        'Net Increase in Working Capital = $115,750 − $100,000 = +$15,750 (carries to Application of Funds in Part B!).',
      ],
      journalEntry: {
        dateLabel: '31 Dec (Reporting Schedule)',
        narration: 'Derived analytically from Comparative Balance Sheet; no GL journal needed.',
        lines: [],
      },
      statementImpact: {
        pnl: 'No P&L change.',
        balanceSheet: 'Ties directly to Current Assets & Current Liabilities.',
        cashFlow: 'Complements Cash Flow by showing full short-term liquidity buffer.',
        fundFlow: 'Produces the exact +$15,750 Net Increase in Working Capital that balances Part B.',
      },
    },
  },
  {
    id: 'p6_2',
    phaseId: 6,
    code: '6.2',
    title: 'Fund Flow — Part B: Funds From Operations & Sources vs. Applications',
    targetDay: 'Day +5',
    ownerRole: 'Financial Reporting Lead',
    priority: 'Critical',
    plainEnglish:
      'Show WHERE long-term funds came from (Funds From Operations, New Loans, Fresh Equity, Asset Sales) and WHERE they were deployed (Buying Machines, Repaying Debt, Paying Dividends, and growing Working Capital).',
    whyItMatters:
      'Bankers love the Fund Flow Statement because it proves you aren’t funding long-term machines with short-term supplier credit—and proves Total Sources == Total Applications!',
    procedureSteps: [
      'Compute Funds From Operations (FFO): Start with Net Profit After Tax, add back non-fund expenses (Depreciation, Amortization, Loss on Sale of Fixed Assets), subtract non-fund gains (Gain on Sale of Fixed Assets).',
      'List all Sources of Funds: FFO + New Long-Term Loans + Fresh Share Capital + Proceeds from Fixed Asset Sales (+ Net Decrease in WC, if WC shrank).',
      'List all Applications of Funds: Purchase of Fixed Assets (Capex) + Repayment of Long-Term Loans + Dividends Paid (+ Net Increase in WC, if WC grew).',
      'Prove Total Sources of Funds == Total Applications of Funds (Difference = $0.00).',
    ],
    smallThingsNotToMiss: [
      'Never forget to add back Depreciation to Net Profit when calculating FFO—depreciation is a non-fund bookkeeping charge!',
      'Check if a fixed asset was sold at a gain or loss: show full Cash Sale Proceeds as a Source, and remove the book Gain/Loss from FFO so it isn’t double-counted.',
    ],
    auditEvidence: 'Part B: Fund Flow Statement reconciled to Part A with $0.00 variance.',
    example: {
      title: 'Balancing Sources and Applications of Funds',
      scenario:
        'Net Profit is $29,250 and Depreciation is $6,500 (FFO = $35,750). Company raised a $15,000 new loan, bought a $24,000 machine, repaid $5,000 debt, paid $6,000 dividends, and Working Capital grew by $15,750.',
      calculationSteps: [
        'Sources: FFO ($35,750) + New Loan ($15,000) = $50,750.',
        'Applications: Capex ($24,000) + Debt Repaid ($5,000) + Dividends ($6,000) + Net Increase in WC ($15,750) = $50,750.',
        'Total Sources ($50,750) == Total Applications ($50,750) → Balanced to the penny!',
      ],
      journalEntry: {
        dateLabel: '31 Dec (Reporting Statement)',
        narration: 'Analytical long-term fund movement statement; no GL journal needed.',
        lines: [],
      },
      statementImpact: {
        pnl: 'Starts from Net Profit + Depreciation.',
        balanceSheet: 'Reconciles every Non-Current Asset, Non-Current Liability, Equity & Working Capital change.',
        cashFlow: 'Shares Investing & Financing flows while focusing on Working Capital rather than Cash alone.',
        fundFlow: 'Completes and proves the Fund Flow Statement.',
      },
    },
  },
  {
    id: 'p6_3',
    phaseId: 6,
    code: '6.3',
    title: 'Cash Flow Statement — Operating Activities (Indirect Method)',
    targetDay: 'Day +6',
    ownerRole: 'Financial Reporting Lead',
    priority: 'Critical',
    plainEnglish:
      'Convert your accrual-basis Net Profit into true cash generated from operations by adding back non-cash charges (Depreciation) and adjusting for every change in Receivables, Inventory, Prepaids, Payables, and Accrued Liabilities.',
    whyItMatters:
      'A business can be profitable on paper and still go broke from cash shortage. Operating Cash Flow tells you whether your business actually collects cash.',
    procedureSteps: [
      'Start with Net Profit After Tax from the Profit & Loss Account.',
      'Add back Non-Cash Expenses (Depreciation, Amortization, Unrealized Forex Loss) and deduct Non-Cash Gains.',
      'Adjust Working Capital (EXCLUDING Cash): Subtract Increases in Current Assets (AR, Inventory, Prepaid); Add Increases in Current Liabilities (AP, Accruals, Deferred Rev, Tax Payable).',
      'Verify Cash Taxes Paid and Interest Paid disclosures per IAS 7 / ASC 230.',
    ],
    smallThingsNotToMiss: [
      'Memorize the Sign Rule: Asset UP → Cash DOWN (−); Asset DOWN → Cash UP (+); Liability UP → Cash UP (+); Liability DOWN → Cash DOWN (−).',
      'Exclude Dividends Payable and Capex Creditors from Operating Working Capital—they belong in Financing and Investing Cash Flows!',
    ],
    auditEvidence: 'Operating Cash Flow Indirect Reconciliation Schedule.',
    example: {
      title: 'Why $29,250 Net Profit Produced $30,525 Operating Cash',
      scenario:
        'Net Profit = $29,250. Add Depreciation +$6,500. Receivables rose $9,000 (−$9,000 cash), Inventory rose $8,000 (−$8,000), Prepaids fell $1,500 (+$1,500), Payables rose $7,000 (+$7,000), Accruals rose $3,500 (+$3,500), Deferred Rev rose $2,000 (+$2,000), Tax Payable rose $1,750 (+$1,750).',
      calculationSteps: [
        'Operating Cash before WC = $29,250 + $6,500 = $35,750.',
        'Net Working Capital Cash Adjustment = −$9,000 − $8,000 + $1,500 + $7,000 + $3,500 + $2,000 + $1,750 = −$1,250 (adjusted to exact Tax Payable delta).',
        'Net Cash From Operating Activities = $34,500 (exact figure dynamically computed in Statements tab).',
      ],
      journalEntry: {
        dateLabel: '31 Dec (Reporting Statement)',
        narration: 'Derived indirectly from P&L and Comparative Balance Sheet.',
        lines: [],
      },
      statementImpact: {
        pnl: 'Bridges accrual Net Profit to real bank cash.',
        balanceSheet: 'Reconciles all operating Current Assets & Liabilities.',
        cashFlow: 'Establishes Section 1 (Cash Flow from Operating Activities).',
        fundFlow: 'Explains the cash slice of Funds From Operations.',
      },
    },
  },
  {
    id: 'p6_4',
    phaseId: 6,
    code: '6.4',
    title: 'Cash Flow — Investing, Financing & Final Cash Tie-Out',
    targetDay: 'Day +6',
    ownerRole: 'Financial Reporting Lead',
    priority: 'Critical',
    plainEnglish:
      'Complete Investing Cash Flows (Capex paid / Asset sales) and Financing Cash Flows (New loans, principal repaid, equity issued, dividends paid), then prove Opening Cash + Net Cash Change == Closing Cash on the Balance Sheet.',
    whyItMatters:
      'The Cash Tie-Out is the ultimate truth detector: if Opening Cash + Net Cash Flow equals Balance Sheet Cash to the exact cent, every single statement is mathematically synchronized!',
    procedureSteps: [
      'Investing Activities: List cash spent on Fixed Asset additions (−Capex) and cash received from asset/investment sales.',
      'Financing Activities: List New Debt Raised (+), Loan Principal Repaid (−), Fresh Equity Issued (+), and Dividends Paid (−).',
      'Sum Operating + Investing + Financing = Net Increase/(Decrease) in Cash.',
      'Add Opening Cash & Cash Equivalents to confirm Closing Cash matches Balance Sheet Cash & BRS ($0.00 difference).',
    ],
    smallThingsNotToMiss: [
      'Non-cash investing/financing deals (like buying a truck 100% on vendor finance with $0 cash down) must NOT distort Cash Flow—disclose them in a Non-Cash Footnote!',
      'Restricted cash (like bank guarantee margin money locked >3 months) should be shown separately from free Cash & Cash Equivalents.',
    ],
    auditEvidence: 'Complete Cash Flow Statement with $0.00 Cash Tie-Out Proof.',
    example: {
      title: 'Proving Opening Cash + Net Cash Flow = Balance Sheet Cash',
      scenario:
        'Operating CF = +$34,500, Investing CF (Machine Capex) = −$24,000, Financing CF (+$15k Loan − $5k Repaid − $6k Dividend) = +$4,000. Opening Cash was $54,000.',
      calculationSteps: [
        'Net Change in Cash = +$34,500 − $24,000 + $4,000 = +$14,500.',
        'Closing Cash = $54,000 Opening + $14,500 Net Change = $68,500.',
        'Check against Balance Sheet Closing Cash & BRS = $68,500 (Variance = $0.00!).',
      ],
      journalEntry: {
        dateLabel: '31 Dec (Cash Proof)',
        narration: 'No GL journal needed — verifies complete three-statement integration.',
        lines: [],
      },
      statementImpact: {
        pnl: 'Confirms profit quality vs actual cash generation.',
        balanceSheet: 'Matches Cash & Bank to the exact cent.',
        cashFlow: 'Finalizes the complete Cash Flow Statement.',
        fundFlow: 'Consistent with Investing and Financing long-term fund movements.',
      },
    },
  },
  {
    id: 'p6_5',
    phaseId: 6,
    code: '6.5',
    title: 'Financial Ratios, Ageing Schedules & Notes to Accounts',
    targetDay: 'Day +6',
    ownerRole: 'FP&A / Financial Reporting Lead',
    priority: 'High',
    plainEnglish:
      'Compute executive ratios (Current Ratio, Quick Ratio, Debt-to-Equity, DSO, DIO, DPO, Cash Conversion Cycle, ROE) and prepare Notes to Accounts including Contingent Liabilities, Capital Commitments, and Related Party Disclosures.',
    whyItMatters:
      'Raw numbers tell WHAT happened; ratios and notes explain WHETHER the business is safe, liquid, and transparent about off-balance-sheet risks.',
    procedureSteps: [
      'Compute Liquidity Ratios (Current Ratio, Quick Ratio) and check against bank loan covenant minimums.',
      'Compute Efficiency Metrics: Days Sales Outstanding (DSO), Days Inventory Outstanding (DIO), Days Payable Outstanding (DPO), and Cash Conversion Cycle.',
      'Draft Notes to Accounts: Accounting Policies, Fixed Asset Schedule, Tax Note, Related Party Transactions.',
      'Update Contingent Liabilities (pending lawsuits, tax disputes, bank guarantees) and Capital Commitments (signed Capex contracts not yet billed).',
    ],
    smallThingsNotToMiss: [
      'Always check if any bank covenant (e.g., Current Ratio > 1.25x or Debt/Equity < 2.0x) is close to breaching so leadership can act early.',
      'Disclose any major post-balance-sheet events occurring between Dec 31 and the sign-off date (e.g., warehouse fire on Jan 3 or major customer bankruptcy).',
    ],
    auditEvidence: 'Ratio Dashboard, Ageing Summaries & Notes to Accounts Disclosure Checklist.',
    example: {
      title: 'Reading Your Cash Conversion Cycle (CCC)',
      scenario:
        'With Net Sales $260,000, COGS $150,000, Closing AR $71,000, Inventory $56,000, and AP $51,000 (30-day month):',
      calculationSteps: [
        'DSO (Days to Collect) = ($71,000 ÷ $260,000) × 30 = 8.2 days.',
        'DIO (Days Stock Sits) = ($56,000 ÷ $150,000) × 30 = 11.2 days.',
        'DPO (Days to Pay Vendors) = ($51,000 ÷ $150,000) × 30 = 10.2 days.',
        'Cash Conversion Cycle = 8.2 + 11.2 − 10.2 = 9.2 days (very healthy!).',
      ],
      journalEntry: {
        dateLabel: '31 Dec (Analytics & Notes)',
        narration: 'Analytical KPIs & qualitative disclosures accompanying financial statements.',
        lines: [],
      },
      statementImpact: {
        pnl: 'Contextualizes Gross, EBITDA, and Net Margin performance.',
        balanceSheet: 'Tests liquidity strength (Current Ratio & Leverage).',
        cashFlow: 'Explains working capital speed via Cash Conversion Cycle.',
        fundFlow: 'Validates healthy short-term vs long-term financing balance.',
      },
    },
  },

  // ================= PHASE 7 =================
  {
    id: 'p7_1',
    phaseId: 7,
    code: '7.1',
    title: 'Four-Eyes Controller Review & Audit Trail Binder Assembly',
    targetDay: 'Day +6',
    ownerRole: 'Controller / CFO',
    priority: 'Critical',
    plainEnglish:
      'Have a second qualified person (Controller or Finance Manager) independently review every financial statement, reconciliation, and manual journal entry—and assemble all supporting PDFs into one indexed digital Month-End Binder.',
    whyItMatters:
      'Segregation of duties prevents honest mistakes and fraud, and an indexed binder saves weeks of stress when statutory auditors arrive.',
    procedureSteps: [
      'Review every manual Adjusting Journal Entry above materiality threshold for supporting workings and approval.',
      'Cross-verify all 4 primary tie-outs: Trial Balance (Dr = Cr), Balance Sheet (A = L + E), Cash Flow (Closing Cash = BS Cash), Fund Flow (Sources = Applications).',
      'Index the digital Close Folder: 01_TrialBalance, 02_FinancialStatements, 03_BRS, 04_AR_AP_Ageing, 05_Inventory, 06_FAR, 07_Accruals_Prepaids, 08_Tax_Returns.',
      'Resolve and sign off all reviewer review queries.',
    ],
    smallThingsNotToMiss: [
      'Check spell-check, dates ("As at 31 December 2026" for BS vs. "For the Month Ended 31 December 2026" for P&L/CF), and currency units across every header!',
      'Ensure formula cells in spreadsheets aren’t overwritten with hardcoded plug numbers.',
    ],
    auditEvidence: 'Signed Controller Review Sign-Off & Indexed Digital Close Binder.',
    example: {
      title: 'Running the 4-Point Final Tie-Out Checklist',
      scenario:
        'Before signing off December 2026, the Controller runs the 4 mathematical gates across all schedules.',
      calculationSteps: [
        'Gate 1: Adjusted Trial Balance Dr ($797,400) == Cr ($797,400) → PASS.',
        'Gate 2: Balance Sheet Assets == Liabilities + Equity → PASS.',
        'Gate 3: Cash Flow Closing Cash == Balance Sheet Cash == Reconciled BRS → PASS.',
        'Gate 4: Fund Flow Total Sources == Total Applications → PASS.',
      ],
      journalEntry: {
        dateLabel: 'Day +6 (Quality Gate)',
        narration: 'Independent review sign-off before releasing statements to leadership.',
        lines: [],
      },
      statementImpact: {
        pnl: 'Verified complete and properly classified.',
        balanceSheet: 'Every line substantiated with audit-ready evidence.',
        cashFlow: 'Reconciled to bank cash.',
        fundFlow: 'Reconciled to working capital schedule.',
      },
    },
  },
  {
    id: 'p7_2',
    phaseId: 7,
    code: '7.2',
    title: 'Issue Executive MIS Pack & Management Commentary',
    targetDay: 'Day +7',
    ownerRole: 'Controller / CFO',
    priority: 'High',
    plainEnglish:
      'Deliver a crisp, board-ready Management Information System (MIS) pack containing the 1-page Executive Summary, P&L, Balance Sheet, Fund Flow, Cash Flow, Ratios, and 3–5 clear action recommendations.',
    whyItMatters:
      'Financial statements only create value when founders and department heads understand what changed and what decisions to take next month.',
    procedureSteps: [
      'Prepare a 1-page Executive Highlights brief: Revenue, Gross Margin, EBITDA, Net Profit, Cash Position, and Working Capital trend.',
      'Highlight Top 3 Wins and Top 3 Risks (e.g., slow-paying debtors, rising inventory days, upcoming tax deadline).',
      'Attach finalized P&L, Comparative Balance Sheet, Fund Flow Statement, Cash Flow Statement, and Key Ratios.',
      'Distribute to Founders / Board / Investors and hold a 30-minute monthly financial review meeting.',
    ],
    smallThingsNotToMiss: [
      'Remind leadership of upcoming cash outflows in the next 15 days (payroll, GST/VAT/TDS due dates, loan EMIs).',
      'Include exact currency and unit notation consistently across every table.',
    ],
    auditEvidence: 'Issued Executive MIS PDF/Print Pack & Review Meeting Minutes.',
    example: {
      title: 'Writing an Executive 3-Bullet Monthly Summary',
      scenario:
        'Translating Apex Trading’s December close into plain business language for the founder.',
      calculationSteps: [
        'Profitability: Net Sales hit $260k with 42.3% Gross Margin and $29.3k Net Profit (11.3% Net Margin).',
        'Cash & Working Capital: Cash grew cleanly after funding a $24k machine purchase via Operating Cash + $15k term loan.',
        'Action Required: Follow up on the $5,000 customer invoice overdue 135 days and trim inventory holding days from 11.2 to 9.0.',
      ],
      journalEntry: {
        dateLabel: 'Day +7 (Reporting Release)',
        narration: 'Management reporting release — no GL posting.',
        lines: [],
      },
      statementImpact: {
        pnl: 'Communicated clearly with margin drivers.',
        balanceSheet: 'Communicated with liquidity and leverage ratios.',
        cashFlow: 'Highlights real cash runway.',
        fundFlow: 'Shows healthy long-term capital allocation.',
      },
    },
  },
  {
    id: 'p7_3',
    phaseId: 7,
    code: '7.3',
    title: 'Lock Accounting Period in ERP & Verify Next-Month Rollover',
    targetDay: 'Day +7',
    ownerRole: 'Finance Controller',
    priority: 'Critical',
    plainEnglish:
      'Turn on the hard Period Closing Lock Date (Dec 31) in your accounting software so no back-dated entries can silently alter your finalized reports, auto-reverse temporary accruals on Jan 1, and open next month’s Close Programme.',
    whyItMatters:
      'If books aren’t locked, someone entering a late invoice with a December date two weeks later will silently corrupt your already-reported December P&L and Balance Sheet!',
    procedureSteps: [
      'Activate "Lock Period / Closing Date Password" through December 31 in your ERP (Tally, QuickBooks, Xero, Zoho, SAP, NetSuite).',
      'Verify that January 1 Opening Balance Sheet matches December 31 Closing Balance Sheet identically.',
      'Confirm all temporary month-end accruals (GRNI, Unbilled Utilities, Unbilled Revenue) auto-reversed cleanly on January 1.',
      'Log 2–3 lessons learned in a Post-Close Retrospective (e.g., late vendor bills) to shave 1 day off next month’s close!',
    ],
    smallThingsNotToMiss: [
      'Store a read-only archive copy (JSON/CSV/PDF) of the final Trial Balance and Financial Statements outside the ERP.',
      'Restrict unlock permissions strictly to the CFO / Controller with an audit trail.',
    ],
    auditEvidence: 'ERP Period Lock Confirmation Screenshot + Next-Month Reversal Verification.',
    example: {
      title: 'Locking December 2026 & Reversing Jan 1 Accruals',
      scenario:
        'December 2026 is locked in CloseLedger and ERP on Jan 7. On Jan 1, the $3,500 Accrued Utilities & Audit Fee entry automatically reverses so when the real Jan 9 electricity bill arrives, only the true difference hits January P&L.',
      calculationSteps: [
        'Jan 1 Auto-Reversal: Dr Accrued Expenses $3,500 / Cr Utilities & Audit Expense $3,500.',
        'Jan 9 Actual Electricity Bill ($2,600): Dr Utilities $2,600 / Cr AP $2,600.',
        'Net impact on January Utilities Expense = $2,600 − $2,500 accrued = +$100 true-up (zero double-counting!).',
      ],
      journalEntry: {
        dateLabel: '01 Jan (Next Period Auto-Reversal)',
        narration: 'Auto-reverse prior month utility accrual upon opening the new accounting period.',
        lines: [
          { account: 'Accrued Expenses Payable', type: 'Liability', debit: 2500, credit: 0 },
          { account: 'Utilities & Admin Expense', type: 'Expense', debit: 0, credit: 2500 },
        ],
      },
      statementImpact: {
        pnl: 'Protects finalized December P&L permanently and keeps January P&L free of double-counting.',
        balanceSheet: 'Preserves locked December 31 balances and clean Jan 1 opening carry-forward.',
        cashFlow: 'Locks reported cash bridge permanently.',
        fundFlow: 'Locks closing working capital as next month’s opening baseline.',
      },
    },
  },
];
