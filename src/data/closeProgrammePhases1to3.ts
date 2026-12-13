import { ClosePhase, CloseTask } from '../types';

export const CLOSE_PHASES: ClosePhase[] = [
  {
    id: 1,
    title: 'Phase 1: Close Initiation & Sub-Ledger Cutoffs',
    shortTitle: 'Initiation & Cutoffs',
    dayWindow: 'Day -3 to Day 0',
    goal: 'Notify all departments, lock physical & billing cut-offs at midnight on month-end, count cash and stock, and finalize payroll inputs.',
    deliverable: 'Signed Cut-off Sign-off Sheet, Physical Cash Certificate, Stock Valuation Summary & Payroll Register',
  },
  {
    id: 2,
    title: 'Phase 2: Reconciliations & Ledger Scrubbing',
    shortTitle: 'Reconciliations',
    dayWindow: 'Day +1 to Day +2',
    goal: 'Match every bank, customer, vendor, inter-company, forex, and clearing ledger against independent external statements so zero unexplained differences remain.',
    deliverable: 'All Bank Reconciliation Statements (BRS), AR/AP Ageing Tie-outs, Zero-Balance Suspense Proof',
  },
  {
    id: 3,
    title: 'Phase 3: Adjusting Journal Entries, Accruals & Taxes',
    shortTitle: 'Journal Adjustments',
    dayWindow: 'Day +2 to Day +3',
    goal: 'Apply strict accrual accounting: book unbilled expenses, amortize prepaids & deferred revenue, run depreciation, split loan EMIs, and reconcile GST/VAT/TDS/Income Tax.',
    deliverable: 'Approved Adjusting Journal Voucher Pack, Updated Fixed Asset Register & Tax Reconciliation Schedules',
  },
  {
    id: 4,
    title: 'Phase 4: Trial Balance & Profit & Loss Account',
    shortTitle: 'Trial Balance & P&L',
    dayWindow: 'Day +3 to Day +4',
    goal: 'Extract the Adjusted Trial Balance, verify Debit = Credit, compute COGS, Gross Profit, EBITDA, and Net Profit, and perform Month-on-Month variance scrutiny.',
    deliverable: 'Balanced Adjusted Trial Balance & Analytical Profit & Loss Account with Variance Notes',
  },
  {
    id: 5,
    title: 'Phase 5: Balance Sheet Preparation & Proofing',
    shortTitle: 'Balance Sheet',
    dayWindow: 'Day +4 to Day +5',
    goal: 'Roll forward Equity & Retained Earnings, group Current vs Non-Current Assets & Liabilities, substantiate every line with a schedule, and prove Assets = Liabilities + Equity.',
    deliverable: 'Substantiated Comparative Balance Sheet with Line-by-Line Schedule References',
  },
  {
    id: 6,
    title: 'Phase 6: Fund Flow, Cash Flow & Supplementary Reports',
    shortTitle: 'Fund Flow & Cash Flow',
    dayWindow: 'Day +5 to Day +6',
    goal: 'Build the two-part Fund Flow Statement (Working Capital Schedule + Sources & Applications), Indirect Cash Flow Statement tied to Bank Cash, Financial Ratios, and Notes to Accounts.',
    deliverable: 'Reconciled Fund Flow Statement, Cash Flow Statement, Ratio Dashboard & Disclosure Notes',
  },
  {
    id: 7,
    title: 'Phase 7: Review, Audit Binder & Finalisation',
    shortTitle: 'Review & Finalisation',
    dayWindow: 'Day +6 to Day +7',
    goal: 'Complete four-eyes Controller review, compile the audit evidence binder, issue the executive MIS pack, lock the accounting period in ERP, and roll over recurring schedules.',
    deliverable: 'Signed Management Reporting Pack, Indexed Close Binder & ERP Period Lock Confirmation',
  },
];

export const TASKS_PHASE_1_TO_3: CloseTask[] = [
  // ================= PHASE 1 =================
  {
    id: 'p1_1',
    phaseId: 1,
    code: '1.1',
    title: 'Issue Month-End Close Calendar & Cut-off Circular',
    targetDay: 'Day -3',
    ownerRole: 'Finance Controller',
    priority: 'High',
    plainEnglish:
      'Send a formal reminder email to Sales, Warehouse, Procurement, HR, and Admin listing the exact deadlines to submit bills, dispatch notes, expense claims, and timesheets for the closing month.',
    whyItMatters:
      '90% of month-end delays happen because department heads submit vendor invoices or travel claims 5 days late, forcing finance to reopen draft statements.',
    procedureSteps: [
      'Circulate the 7-day close calendar listing each department owner and submission cutoff timestamp.',
      'Request all pending supplier invoices, petty cash vouchers, and employee travel/reimbursement claims by Day 0, 5:00 PM.',
      'Notify the warehouse supervisor to halt non-urgent stock movements during the month-end physical stock count window.',
      'Confirm bank portal access and statutory tax portal credentials for all preparers.',
    ],
    smallThingsNotToMiss: [
      'Check if any key approver (Controller, Warehouse Lead, HR Manager) is on leave and nominate a backup sign-off.',
      'Remind staff to submit corporate credit card receipts—card statements often arrive before individual bills.',
      'Flag any unusual one-off events this month (new lease signed, machine sold, legal dispute, bonus approved).',
    ],
    auditEvidence: 'Timestamped Close Calendar email / kickoff checklist acknowledged by department heads.',
    example: {
      title: 'Setting a clean December Close Kickoff',
      scenario:
        'On Dec 28 (Day -3), Apex Trading’s controller emails Sales (invoicing cutoff Dec 31 6 PM), Warehouse (last GRN Dec 31 5 PM, physical count Jan 1 9 AM), and HR (payroll attendance lock Dec 29).',
      calculationSteps: [
        'No accounting journal entry is posted at kickoff—this establishes the control boundary.',
        'All bills received up to Dec 31 5 PM are routed to AP; bills for Dec services received after Jan 2 trigger an Accrual entry in Phase 3.',
      ],
      journalEntry: {
        dateLabel: '28 Dec (Control Step)',
        narration: 'No GL posting required — administrative control initiating the month-end close cycle.',
        lines: [],
      },
      statementImpact: {
        pnl: 'Prevents missing expenses or premature revenue from distorting December profit.',
        balanceSheet: 'Ensures liabilities and inventory reflect exact month-end reality.',
        cashFlow: 'No direct impact; ensures clean cut-off of bank & petty cash vouchers.',
        fundFlow: 'Establishes clean Opening vs Closing Working Capital boundary.',
      },
    },
  },
  {
    id: 'p1_2',
    phaseId: 1,
    code: '1.2',
    title: 'Sales / Revenue Cut-off, Unbilled Revenue & Credit Notes',
    targetDay: 'Day 0',
    ownerRole: 'AR Accountant',
    priority: 'Critical',
    plainEnglish:
      'Verify that every shipment or completed service in December is recorded as December revenue—and that January dispatches or advance deposits are NOT accidentally included in December sales.',
    whyItMatters:
      'Revenue cut-off is the #1 area auditors test. Recording next month’s shipment early inflates profit; missing a credit note overstates both Sales and Debtors.',
    procedureSteps: [
      'Match the last 10 Goods Dispatched Notes (GDN / Delivery Challans) of the month against Sales Invoices.',
      'Check the first 5 dispatches of next month to confirm none were billed back-dated into the closing month.',
      'Accrue Unbilled Revenue for services already delivered in December whose formal invoice will be issued in January.',
      'Reclassify any customer advances received for undelivered goods into Deferred Revenue (Liability).',
      'Issue and post all pending Credit Notes for December sales returns, damaged goods, or volume rebates.',
    ],
    smallThingsNotToMiss: [
      'Check FOB Shipping Point vs FOB Destination terms: if goods are still on a truck Dec 31 under Destination terms, revenue belongs in January!',
      'Verify e-Invoice / sequential invoice numbering has zero missing or skipped invoice numbers.',
      'Check sales discounts or loyalty points earned in December—deduct them from Gross Sales.',
    ],
    auditEvidence: 'Last-5 / First-5 Dispatch-to-Invoice Cut-off Log, Credit Note Register & Unbilled Revenue Schedule.',
    example: {
      title: 'Goods Delivered Dec 30 but Invoiced Jan 2 (Unbilled Revenue)',
      scenario:
        'Apex Trading delivered $8,000 of goods to BrightMart on Dec 30 (signed delivery note), but billing clerk was out and raised the formal invoice on Jan 2. Also, a customer returned $1,200 of damaged stock on Dec 29.',
      calculationSteps: [
        'Unbilled Revenue to accrue in Dec = $8,000 (earned when delivered Dec 30).',
        'Sales Return Credit Note to book in Dec = $1,200 (reduces Gross Sales and Accounts Receivable).',
        'Net impact on December Net Sales = +$8,000 − $1,200 = +$6,800.',
      ],
      journalEntry: {
        dateLabel: '31 Dec',
        narration: 'Accrue unbilled revenue for Dec 30 dispatch to BrightMart and record Dec 29 sales return.',
        lines: [
          { account: 'Unbilled Revenue (Current Asset)', type: 'Asset', debit: 8000, credit: 0 },
          { account: 'Sales Revenue', type: 'Income', debit: 0, credit: 8000 },
          { account: 'Sales Returns & Allowances', type: 'Income', debit: 1200, credit: 0 },
          { account: 'Accounts Receivable (Customer)', type: 'Asset', debit: 0, credit: 1200 },
        ],
      },
      statementImpact: {
        pnl: 'Net Sales increases by $6,800 (matching true December deliveries).',
        balanceSheet: 'Current Assets rise by $6,800 (+$8,000 Unbilled Revenue, −$1,200 AR).',
        cashFlow: 'No cash moved; Operating CF adjusts via Net Profit +$6,800 offset by Working Capital −$6,800.',
        fundFlow: 'FFO rises $6,800 and Net Working Capital rises $6,800 (balanced).',
      },
    },
  },
  {
    id: 'p1_3',
    phaseId: 1,
    code: '1.3',
    title: 'Purchase Cut-off, GRNI & Vendor Debit Notes',
    targetDay: 'Day 0',
    ownerRole: 'AP Accountant',
    priority: 'Critical',
    plainEnglish:
      'Ensure every item received at your warehouse by Dec 31 has a matching Purchase entry—even if the supplier has not sent the invoice yet (booked as GRNI: Goods Received Not Invoiced).',
    whyItMatters:
      'If you count newly received goods in Closing Stock without booking the purchase, your Cost of Goods Sold looks artificially low and your profit looks fake!',
    procedureSteps: [
      'Pull the Goods Received Note (GRN) register for the last 5 days of the month.',
      'Compare every GRN against booked Purchase Invoices in the Accounts Payable sub-ledger.',
      'For all open GRNs with no supplier invoice yet, pass a month-end GRNI accrual entry (and mark it to auto-reverse on Day 1 of next month).',
      'Record Debit Notes for any rejected/short-supplied vendor shipments returned before month-end.',
    ],
    smallThingsNotToMiss: [
      'Watch out for Goods-in-Transit (imports/FOB origin): if ownership transferred at the foreign port on Dec 28, book Goods-in-Transit & Liability even though it arrives Jan 6.',
      'Check freight-inward, customs duty, and clearing agent bills related to December purchases—they belong in COGS/Inventory, not Admin Expense.',
      'Verify duplicate invoice checks so the same vendor bill isn’t entered twice (e.g., once from PDF and once from paper).',
    ],
    auditEvidence: 'Open GRN Report at Month-End, GRNI Accrual Schedule & Debit Note Log.',
    example: {
      title: 'Raw Material Received Dec 30 Without Supplier Bill (GRNI)',
      scenario:
        'Your warehouse receives 200 cartons of inventory worth $6,500 on Dec 30 (GRN #889 signed). These cartons are physically counted in Closing Inventory, but the supplier bill arrives on Jan 4.',
      calculationSteps: [
        'PO Rate × Received Qty = 200 cartons × $32.50 = $6,500.',
        'Book Purchases (Dr) and GRNI Liability (Cr) for $6,500 on Dec 31.',
        'On Jan 1, reverse this entry so when the actual Jan 4 bill is entered, it isn’t double-counted.',
      ],
      journalEntry: {
        dateLabel: '31 Dec',
        narration: 'Book Goods Received Not Invoiced (GRN #889) for December purchase cut-off.',
        lines: [
          { account: 'Purchases / Inventory', type: 'Expense', debit: 6500, credit: 0 },
          { account: 'GRNI Clearing Liability (Current Liability)', type: 'Liability', debit: 0, credit: 6500 },
        ],
      },
      statementImpact: {
        pnl: 'Purchases rise $6,500, properly matching the $6,500 already inside Closing Inventory (zero distortion to Gross Profit).',
        balanceSheet: 'Current Liabilities (GRNI) increase by $6,500.',
        cashFlow: 'No cash paid yet; Operating CF offsets higher COGS with higher Current Liabilities.',
        fundFlow: 'Neutral to net working capital if paired with Closing Inventory (+$6.5k CA, +$6.5k CL).',
      },
    },
  },
  {
    id: 'p1_4',
    phaseId: 1,
    code: '1.4',
    title: 'Petty Cash Physical Count & Imprest Verification',
    targetDay: 'Day 0',
    ownerRole: 'Cashier / Accounts Executive',
    priority: 'Standard',
    plainEnglish:
      'Physically count every note and coin inside the office cash box on the last working day, enter all small cash expense vouchers (tea, courier, local transport), and confirm Cash-in-Hand matches the ledger.',
    whyItMatters:
      'Small unbooked cash vouchers pile up quickly, creating fake cash balances on the Balance Sheet and hiding expenses or pilferage.',
    procedureSteps: [
      'Collect all physical petty cash vouchers (courier, pantry, stationery, local cab) up to month-end and post them to respective expense ledgers.',
      'Perform a physical denomination count of cash in the safe/box with an independent witness.',
      'Compare Physical Cash Count against Petty Cash General Ledger balance.',
      'Investigate any shortage or excess; book approved minor variance to Cash Short/Over account.',
    ],
    smallThingsNotToMiss: [
      'Check for "IOU slips" (staff cash advances tucked inside the cash box)—reclassify them as Employee Advances, NOT Cash-in-Hand!',
      'Check cash payment tax limits (many jurisdictions disallow tax deduction for single cash payments exceeding statutory caps).',
      'Verify every cash voucher has an original receipt and manager signature.',
    ],
    auditEvidence: 'Denomination-wise Physical Cash Count Certificate signed by Cashier & Witness.',
    example: {
      title: 'Month-End Office Petty Cash Box Reconciliation',
      scenario:
        'Petty Cash Imprest ledger shows $1,000. Inside the box on Dec 31: $640 in physical bills, $210 in unposted courier/pantry receipts, a $140 staff travel IOU slip, and $10 unexplained shortage.',
      calculationSteps: [
        'Total accounted = $640 cash + $210 expense receipts + $140 staff advance = $990.',
        'Cash Shortage = $1,000 ledger − $990 accounted = $10.',
        'Post receipts to Expense ($210), move IOU to Staff Advance ($140), write off $10 shortage → Ledger Cash drops to exact $640 physical count!',
      ],
      journalEntry: {
        dateLabel: '31 Dec',
        narration: 'Record unposted petty cash vouchers, reclassify staff IOU, and record minor cash shortage.',
        lines: [
          { account: 'Utilities & Admin Expense (Courier/Pantry)', type: 'Expense', debit: 210, credit: 0 },
          { account: 'Employee Advances (Current Asset)', type: 'Asset', debit: 140, credit: 0 },
          { account: 'Cash Short / Over Expense', type: 'Expense', debit: 10, credit: 0 },
          { account: 'Petty Cash-in-Hand', type: 'Asset', debit: 0, credit: 360 },
        ],
      },
      statementImpact: {
        pnl: 'Expenses increase by $220 ($210 admin + $10 shortage).',
        balanceSheet: 'Cash decreases by $360; Employee Advances rise by $140 (Net CA −$220).',
        cashFlow: 'Operating Cash Flow decreases by $360 (actual cash spent/advanced).',
        fundFlow: 'Working Capital decreases by $220 matching FFO decrease of $220.',
      },
    },
  },
  {
    id: 'p1_5',
    phaseId: 1,
    code: '1.5',
    title: 'Inventory Physical Verification & Cost vs. NRV Valuation',
    targetDay: 'Day 0 / Day +1',
    ownerRole: 'Cost Accountant & Warehouse',
    priority: 'Critical',
    plainEnglish:
      'Count all Raw Materials, Work-in-Progress (WIP), and Finished Goods on hand, value them using your consistent method (FIFO or Weighted Average), and write down any damaged or slow-moving items to Net Realizable Value (NRV).',
    whyItMatters:
      'Closing Inventory directly controls BOTH Cost of Goods Sold (P&L) AND Current Assets (Balance Sheet). A $10,000 inventory mistake misstates Net Profit by $10,000!',
    procedureSteps: [
      'Conduct physical count (or cycle count reconciliation) of Raw Material, WIP, Finished Goods, and Packing Material.',
      'Segregate third-party consignment stock (exclude from your inventory) and include your own stock lying at job-workers or third-party warehouses.',
      'Calculate unit cost using FIFO or Weighted Average (include purchase price + freight-in + non-refundable duties; exclude GST/VAT credits and selling costs).',
      'Compare Cost vs. NRV (Estimated Selling Price minus Selling Costs) line-by-line; value each item at the LOWER of Cost or NRV.',
      'Post Closing Inventory adjustment and Inventory Shrinkage / Obsolescence write-down entry.',
    ],
    smallThingsNotToMiss: [
      'Identify expired, broken, or >180-day non-moving SKUs—create an Inventory Obsolescence Reserve.',
      'Do NOT include free promotional samples or office stationery inside salable inventory.',
      'Check negative stock balances in ERP—negative quantities always signal unposted GRNs or wrong SKU dispatches.',
    ],
    auditEvidence: 'Signed Stock Count Sheets, Valuation Workbook (Cost vs NRV) & Slow-Moving Stock Ageing Report.',
    example: {
      title: 'Valuing Closing Stock & Writing Down Damaged Goods (Cost vs. NRV)',
      scenario:
        'Apex Trading started December with $48,000 inventory. Physical count at Dec 31 shows healthy goods costing $56,000, PLUS 50 water-damaged cartons that cost $2,000 ($40 each) but can only be sold at clearance for $1,200 ($24 each).',
      calculationSteps: [
        'Healthy stock valued at Cost = $56,000.',
        'Damaged stock: Cost = $2,000 vs NRV = $1,200 → Lower is $1,200 (Write-down loss = $800).',
        'Total Closing Inventory on Balance Sheet = $56,000 + $1,200 = $57,200 (if damaged stock was previously in the $56k pool, write-down reduces stock by $800).',
      ],
      journalEntry: {
        dateLabel: '31 Dec',
        narration: 'Record inventory obsolescence write-down to Net Realizable Value (NRV).',
        lines: [
          { account: 'Inventory Write-Down Expense (COGS)', type: 'Expense', debit: 800, credit: 0 },
          { account: 'Allowance for Inventory Obsolescence (Contra-Asset)', type: 'Asset', debit: 0, credit: 800 },
        ],
      },
      statementImpact: {
        pnl: 'COGS increases by $800; Gross Profit decreases by $800.',
        balanceSheet: 'Closing Inventory (Current Asset) decreases by $800.',
        cashFlow: 'Non-cash write-down: Net Profit −$800 offset by Inventory decrease +$800 (net $0 cash impact).',
        fundFlow: 'FFO drops $800 and Net Working Capital drops $800.',
      },
    },
  },
  {
    id: 'p1_6',
    phaseId: 1,
    code: '1.6',
    title: 'Payroll Cut-off, Bonus Accruals & Statutory Deductions',
    targetDay: 'Day 0 / Day +1',
    ownerRole: 'Payroll & HR Accountant',
    priority: 'Critical',
    plainEnglish:
      'Record the full month’s employee salaries, overtime, employer social security/PF/ESI contributions, pro-rata annual bonus accrual, and pending employee expense reimbursements—even if salary cash is paid on the 1st or 5th of next month.',
    whyItMatters:
      'Payroll is usually the largest operating cost. Missing employer contributions or pro-rata bonuses causes massive year-end profit shocks.',
    procedureSteps: [
      'Reconcile HR Master Headcount (new joiners, resignations, full & final settlements) against the monthly Payroll Register.',
      'Book Gross Salary, Employer PF/401k/Social Security, and Health Insurance expenses.',
      'Split Payroll Liability into Net Salary Payable, Income Tax/TDS Withheld, and Employee/Employer Statutory Dues.',
      'Accrue 1/12th of annual performance bonus, sales commissions earned on Dec sales, and accrued leave encashment.',
    ],
    smallThingsNotToMiss: [
      'Verify Full & Final (F&F) settlement accruals for employees who resigned during December.',
      'Check if sales commissions are triggered on invoicing or cash collection and accrue accurately.',
      'Separate direct factory/warehouse labor (goes to COGS) from office/admin salaries (goes to OpEx).',
    ],
    auditEvidence: 'HR-Approved Payroll Register, Headcount Bridge (Opening + Joiners − Exits = Closing) & Bonus Accrual Sheet.',
    example: {
      title: 'Recording December Payroll Payable on January 3',
      scenario:
        'December gross salaries are $34,000. Deductions: $4,200 employee income tax (TDS/PAYE) and $1,800 employee pension/PF. Employer also contributes $1,800 pension. Cash will be paid on Jan 3.',
      calculationSteps: [
        'Total Salary & Benefits Expense = $34,000 Gross + $1,800 Employer Pension = $35,800.',
        'Net Salary Payable to Staff = $34,000 − $4,200 − $1,800 = $28,000.',
        'Statutory Dues Payable = $4,200 Tax Withheld + $3,600 Total Pension ($1.8k emp + $1.8k employer).',
      ],
      journalEntry: {
        dateLabel: '31 Dec',
        narration: 'Book December payroll, employer statutory contribution, and withholding liabilities.',
        lines: [
          { account: 'Salaries & Employer Benefits Expense', type: 'Expense', debit: 35800, credit: 0 },
          { account: 'Net Salaries Payable (Current Liability)', type: 'Liability', debit: 0, credit: 28000 },
          { account: 'Payroll Tax / TDS Payable', type: 'Liability', debit: 0, credit: 4200 },
          { account: 'Pension / PF Payable', type: 'Liability', debit: 0, credit: 3600 },
        ],
      },
      statementImpact: {
        pnl: 'Salaries Expense increases by $35,800.',
        balanceSheet: 'Current Liabilities increase by $35,800 until paid on Jan 3.',
        cashFlow: 'Zero cash paid in Dec; Operating CF reflects Net Profit −$35.8k offset by Accrued Liabilities +$35.8k.',
        fundFlow: 'FFO decreases $35,800 and Net Working Capital decreases $35,800.',
      },
    },
  },

  // ================= PHASE 2 =================
  {
    id: 'p2_1',
    phaseId: 2,
    code: '2.1',
    title: 'Bank Reconciliation Statements (BRS) — All Accounts & Cards',
    targetDay: 'Day +1',
    ownerRole: 'Treasury / General Accountant',
    priority: 'Critical',
    plainEnglish:
      'Compare every single operating bank account, savings account, payment gateway (Stripe/Razorpay/PayPal), and corporate credit card statement against your Cash Book—and post every missing bank fee, interest credit, or direct transfer.',
    whyItMatters:
      'Cash is the easiest asset to misstate or lose. An un-reconciled bank account breaks both the Balance Sheet and the Cash Flow Statement.',
    procedureSteps: [
      'Download official PDF/CSV bank statements for every bank account, fixed deposit, and merchant wallet through Dec 31 midnight.',
      'Tick off matched receipts and payments between the Bank Statement and your Cash Book.',
      'Post all items visible on the Bank Statement but missing in your books: bank fees, interest earned, bounced cheques, auto-debits, direct customer wires.',
      'List timing differences (Unpresented Supplier Cheques and Deposits in Transit) on the formal BRS.',
      'Verify Adjusted Cash Book Balance == Adjusted Bank Statement Balance (Difference = $0.00).',
    ],
    smallThingsNotToMiss: [
      'Investigate any unpresented cheque older than 90 days (stale cheque)—cancel and reverse it back to Cash & Vendor!',
      'Don’t forget payment gateways (Stripe, PayPal, Razorpay): reconcile Gross Sales − Gateway Fees = Bank Settlement.',
      'Reconcile Fixed Deposit (FD) accrued interest even if interest pays only at maturity.',
    ],
    auditEvidence: 'Signed BRS for every bank/wallet account + Official PDF Bank Statements showing Dec 31 closing balance.',
    example: {
      title: 'Posting Missing Bank Statement Items from BRS',
      scenario:
        'While reconciling First Commercial Bank, you spot a $2,450 direct customer wire from Metro Retail and $600 of monthly wire/maintenance fees that appeared on the bank statement on Dec 31 but weren’t booked yet.',
      calculationSteps: [
        'Add direct customer wire to Bank (+$2,450) and reduce Metro Retail’s Accounts Receivable (−$2,450).',
        'Deduct bank charges from Bank (−$600) and record Bank Charges Expense (+$600).',
        'Net adjustment to Cash Book = +$2,450 − $600 = +$1,850.',
      ],
      journalEntry: {
        dateLabel: '31 Dec',
        narration: 'Book direct customer NEFT/wire receipt and December bank charges identified in BRS.',
        lines: [
          { account: 'Cash & Bank (Operating A/C)', type: 'Asset', debit: 2450, credit: 0 },
          { account: 'Accounts Receivable — Metro Retail', type: 'Asset', debit: 0, credit: 2450 },
          { account: 'Bank Charges Expense', type: 'Expense', debit: 600, credit: 0 },
          { account: 'Cash & Bank (Operating A/C)', type: 'Asset', debit: 0, credit: 600 },
        ],
      },
      statementImpact: {
        pnl: 'Bank Charges Expense increases by $600.',
        balanceSheet: 'Cash rises $1,850; Accounts Receivable falls $2,450 (Net Assets −$600).',
        cashFlow: 'Operating Cash Flow increases by +$1,850 (actual net bank inflow).',
        fundFlow: 'FFO decreases $600; Working Capital decreases $600 (Cash +$1,850, AR −$2,450).',
      },
    },
  },
  {
    id: 'p2_2',
    phaseId: 2,
    code: '2.2',
    title: 'Accounts Receivable (Debtors) Reconciliation & Ageing Provision',
    targetDay: 'Day +1',
    ownerRole: 'AR Accountant',
    priority: 'Critical',
    plainEnglish:
      'Confirm that the sum of individual customer balances (AR Sub-ledger) equals the Accounts Receivable Control Account in the General Ledger, sort overdue bills by age (0–30, 31–60, 61–90, >90 days), and book a Provision for Doubtful Debts.',
    whyItMatters:
      'Uncollectible customer invoices overstate your assets and fool management into thinking more cash is coming than actually will.',
    procedureSteps: [
      'Match AR Sub-ledger total against General Ledger Accounts Receivable Control Account (variance must be $0).',
      'Run Customer Ageing Report in buckets: Current (0–30d), 31–60d, 61–90d, 91–180d, >180d.',
      'Reclassify any customer credit balances (overpayments or unapplied advances) to Customer Advances (Current Liability).',
      'Apply Expected Credit Loss (ECL) policy (e.g., 50% on >90d, 100% on disputed/insolvent debtors) and adjust Provision for Doubtful Debts.',
    ],
    smallThingsNotToMiss: [
      'Never net a customer’s advance deposit against another customer’s unpaid invoice—report Advances on the Liability side!',
      'Check unapplied cash receipts sitting on customer accounts so bills don’t falsely look overdue.',
      'Send balance confirmation statements to top 10 debtors quarterly/semi-annually.',
    ],
    auditEvidence: 'AR Sub-ledger to GL Tie-out, Customer Ageing Bucket Report & ECL Provision Computation.',
    example: {
      title: 'Booking Monthly Provision for Doubtful Debts',
      scenario:
        'AR Ageing shows $71,000 total receivables. One customer owing $5,000 is 135 days overdue and facing insolvency. Management policy requires a 50% provision ($2,500). Existing provision balance is $0.',
      calculationSteps: [
        'Required Allowance for Doubtful Debts = 50% × $5,000 = $2,500.',
        'Net Realizable Accounts Receivable on Balance Sheet = $71,000 − $2,500 = $68,500.',
      ],
      journalEntry: {
        dateLabel: '31 Dec',
        narration: 'Create 50% provision for doubtful debts on 135-day overdue customer balance.',
        lines: [
          { account: 'Bad Debts Provision Expense', type: 'Expense', debit: 2500, credit: 0 },
          { account: 'Allowance for Doubtful Debts (Contra-Asset)', type: 'Asset', debit: 0, credit: 2500 },
        ],
      },
      statementImpact: {
        pnl: 'Operating Expenses rise by $2,500 (prudent profit reporting).',
        balanceSheet: 'Net Accounts Receivable decreases by $2,500.',
        cashFlow: 'Non-cash expense; Net Profit −$2,500 offset by Net AR reduction +$2,500.',
        fundFlow: 'FFO decreases $2,500 and Working Capital decreases $2,500.',
      },
    },
  },
  {
    id: 'p2_3',
    phaseId: 2,
    code: '2.3',
    title: 'Accounts Payable (Creditors) Reconciliation & Vendor Statements',
    targetDay: 'Day +1',
    ownerRole: 'AP Accountant',
    priority: 'Critical',
    plainEnglish:
      'Match individual supplier balances against the AP Control Ledger AND compare key supplier monthly statements against your books to catch missing invoices, unrecorded credit memos, or double payments.',
    whyItMatters:
      'Missing a single large supplier invoice understates liabilities and overstates profit, while unspotted vendor credit notes cause you to overpay.',
    procedureSteps: [
      'Reconcile AP Sub-ledger total to General Ledger Accounts Payable Control Account.',
      'Compare monthly Statements of Account (SOA) from top 15 suppliers against your ledger balances.',
      'Reclassify Vendor Debit Balances (advance payments made to suppliers) from AP to Supplier Advances (Current Asset).',
      'Check statutory small-business/MSME overdue payment buckets (e.g., >45 days) for mandatory disclosure and interest accruals.',
    ],
    smallThingsNotToMiss: [
      'Watch out for vendor invoices stuck in someone’s email inbox awaiting approval—accrue them if goods/services were received in December!',
      'Verify withholding tax (TDS) was properly deducted on applicable vendor service bills before paying.',
      'Check recurring monthly vendors (rent, internet, security, cleaning)—if you normally have 12 bills a year and only see 11, one is missing!',
    ],
    auditEvidence: 'AP Sub-ledger Tie-out, Top Vendor SOA Reconciliations & AP Ageing Schedule.',
    example: {
      title: 'Reclassifying a Supplier Advance Out of Creditors',
      scenario:
        'You paid $4,000 advance to Alpha Steel on Dec 27 for material arriving Jan 10. It was posted into Accounts Payable, making Alpha Steel show a negative (debit) balance of −$4,000.',
      calculationSteps: [
        'Leaving −$4,000 inside Creditors artificially reduces your total Liabilities by $4,000.',
        'Reclassify $4,000 out of AP (Credit AP +$4,000) into Advances to Suppliers (Debit Current Asset +$4,000).',
      ],
      journalEntry: {
        dateLabel: '31 Dec',
        narration: 'Reclassify advance paid to Alpha Steel from Accounts Payable to Supplier Advances.',
        lines: [
          { account: 'Advances to Suppliers (Current Asset)', type: 'Asset', debit: 4000, credit: 0 },
          { account: 'Accounts Payable — Alpha Steel', type: 'Liability', debit: 0, credit: 4000 },
        ],
      },
      statementImpact: {
        pnl: 'No P&L impact (pure Balance Sheet reclassification).',
        balanceSheet: 'Current Assets rise $4,000 and Current Liabilities rise $4,000 (accurate gross presentation).',
        cashFlow: 'No net change to Cash Flow (cash already left on Dec 27).',
        fundFlow: 'Zero net change in Working Capital (+$4k CA and +$4k CL cancel out).',
      },
    },
  },
  {
    id: 'p2_4',
    phaseId: 2,
    code: '2.4',
    title: 'Inter-Company, Inter-Branch & Related Party Reconciliation',
    targetDay: 'Day +2',
    ownerRole: 'Senior Accountant',
    priority: 'High',
    plainEnglish:
      'If you have multiple branches, sister companies, or owner/director loan accounts, confirm that what Entity A says it owes Entity B matches EXACTLY what Entity B says Entity A owes it.',
    whyItMatters:
      'Inter-company mismatches break consolidated statements and create major tax/audit red flags for Related Party Disclosures.',
    procedureSteps: [
      'Exchange inter-company / inter-branch balance confirmations at month-end.',
      'Reconcile any cash-in-transit or goods-in-transit between branches as of Dec 31.',
      'Reconcile Director / Shareholder Loan accounts and calculate any contractual interest payable/receivable.',
      'Identify unrealized inter-company profit embedded in closing stock if preparing consolidated reports.',
    ],
    smallThingsNotToMiss: [
      'Shared head-office costs (rent, ERP licenses, shared staff) must be cross-charged via an inter-company debit note before closing.',
      'Check if personal expenses of owners paid via company card were properly routed to Owner’s Drawing / Loan Account—NEVER business expense!',
    ],
    auditEvidence: 'Signed Inter-Company Confirmation Matrix & Related Party Transaction Log.',
    example: {
      title: 'Recording Branch Stock-in-Transit on Dec 31',
      scenario:
        'Head Office shipped $3,000 of goods to West Branch on Dec 30. Head Office recorded the transfer, but the truck arrives at West Branch on Jan 2, causing a $3,000 inter-branch mismatch.',
      calculationSteps: [
        'West Branch records Goods-in-Transit ($3,000 Asset) and Credits Head Office Inter-Branch Account ($3,000).',
        'Both ledgers now agree identically at Dec 31.',
      ],
      journalEntry: {
        dateLabel: '31 Dec',
        narration: 'Record goods-in-transit from Head Office to reconcile inter-branch closing balance.',
        lines: [
          { account: 'Inventory — Goods in Transit (Asset)', type: 'Asset', debit: 3000, credit: 0 },
          { account: 'Due to Head Office (Inter-Branch)', type: 'Liability', debit: 0, credit: 3000 },
        ],
      },
      statementImpact: {
        pnl: 'No P&L effect (internal stock transfer).',
        balanceSheet: 'West Branch Assets & Inter-Branch Liability both rise $3,000; eliminates cleanly on consolidation.',
        cashFlow: 'Zero cash effect.',
        fundFlow: 'Zero net effect on consolidated Working Capital.',
      },
    },
  },
  {
    id: 'p2_5',
    phaseId: 2,
    code: '2.5',
    title: 'Clear Suspense, Undeposited Funds & Clearing Accounts',
    targetDay: 'Day +2',
    ownerRole: 'General Accountant',
    priority: 'High',
    plainEnglish:
      'Inspect every temporary parking account (Suspense Account, Undeposited Funds, Payroll Clearing, Payment Gateway Clearing, Ask-My-Accountant) and bring them to ZERO.',
    whyItMatters:
      'A non-zero Suspense Account on a final Balance Sheet tells bankers and auditors that your books are unfinished.',
    procedureSteps: [
      'List all clearing and suspense accounts in the Trial Balance.',
      'Trace every unidentified bank receipt/payment to customer, vendor, or expense vouchers.',
      'Match Undeposited Funds to actual bank deposit slips.',
      'Clear Payroll Clearing to $0 once net salaries and statutory dues are reconciled.',
    ],
    smallThingsNotToMiss: [
      'Small rounding pennies ($0.02–$1.50) stuck in clearing accounts from bank transfers should be cleared to Bank Charges / Rounding Off.',
      'Never rename "Suspense" to "Miscellaneous Assets" to hide it—actually investigate and resolve every item!',
    ],
    auditEvidence: 'Zero-Balance Clearing Account Summary screenshot/schedule.',
    example: {
      title: 'Clearing an Unidentified Wire From Suspense',
      scenario:
        'On Dec 18, $1,750 hit the bank with narration "IMPS 88219" and was parked in Suspense Account. On Jan 2, sales confirms it was partial payment from Horizon Traders against Invoice #412.',
      calculationSteps: [
        'Debit Suspense Account $1,750 (brings Suspense balance from $1,750 Cr down to $0).',
        'Credit Accounts Receivable — Horizon Traders $1,750.',
      ],
      journalEntry: {
        dateLabel: '31 Dec',
        narration: 'Clear unidentified Dec 18 receipt from Suspense to Horizon Traders AR.',
        lines: [
          { account: 'Suspense Account (Clearing)', type: 'Liability', debit: 1750, credit: 0 },
          { account: 'Accounts Receivable — Horizon Traders', type: 'Asset', debit: 0, credit: 1750 },
        ],
      },
      statementImpact: {
        pnl: 'No P&L impact.',
        balanceSheet: 'Removes $1,750 fake liability (Suspense) and lowers AR by $1,750.',
        cashFlow: 'Cash was already received on Dec 18; AR collection is now accurately reflected.',
        fundFlow: 'Zero net change in Working Capital (−$1,750 CA and −$1,750 CL).',
      },
    },
  },
  {
    id: 'p2_6',
    phaseId: 2,
    code: '2.6',
    title: 'Foreign Currency (Forex) Revaluation of Monetary Balances',
    targetDay: 'Day +2',
    ownerRole: 'Senior Accountant',
    priority: 'Standard',
    plainEnglish:
      'If you have foreign-currency bank accounts, export customers, or import suppliers (e.g., EUR or USD invoices), revalue their unpaid month-end balances using the official Dec 31 closing exchange rate.',
    whyItMatters:
      'Accounting standards (IAS 21 / ASC 830 / Ind AS 21) require monetary foreign balances to reflect month-end exchange rates so unrealized currency gains/losses aren’t hidden.',
    procedureSteps: [
      'List all open Foreign Currency AR, AP, Foreign Bank Accounts, and Foreign Loans as of Dec 31.',
      'Obtain the official central bank / RBI / Fed closing exchange rate for Dec 31.',
      'Calculate Book Value vs. Revalued Closing Value for each foreign balance.',
      'Post the difference to Unrealized Foreign Exchange Gain or Loss in the P&L.',
    ],
    smallThingsNotToMiss: [
      'Only MONETARY items (Cash, AR, AP, Loans) are revalued—do NOT revalue Fixed Assets or Inventory bought in foreign currency!',
      'Keep Realized Forex Gain/Loss (from settled invoices) separate from Unrealized Forex Gain/Loss (from open balances).',
    ],
    auditEvidence: 'Forex Revaluation Working Sheet + Official Central Bank Closing Rate Printout.',
    example: {
      title: 'Revaluing a Foreign Export Receivable at Closing Rate',
      scenario:
        'You exported goods to Europe for €10,000 when 1 EUR = $1.08 (booked at $10,800). On Dec 31, the invoice is still unpaid and the closing rate is 1 EUR = $1.10 ($11,000).',
      calculationSteps: [
        'Original Booked AR = €10,000 × 1.08 = $10,800.',
        'Closing Revalued AR = €10,000 × 1.10 = $11,000.',
        'Unrealized Forex Gain = $11,000 − $10,800 = +$200.',
      ],
      journalEntry: {
        dateLabel: '31 Dec',
        narration: 'Revalue open €10,000 export receivable to Dec 31 closing rate of 1.10.',
        lines: [
          { account: 'Accounts Receivable — Export (EUR)', type: 'Asset', debit: 200, credit: 0 },
          { account: 'Unrealized Forex Gain (Other Income)', type: 'Income', debit: 0, credit: 200 },
        ],
      },
      statementImpact: {
        pnl: 'Other Income increases by $200.',
        balanceSheet: 'Accounts Receivable increases by $200.',
        cashFlow: 'Non-cash gain (Net Profit +$200 offset by AR increase −$200).',
        fundFlow: 'FFO rises $200; Working Capital rises $200.',
      },
    },
  },

  // ================= PHASE 3 =================
  {
    id: 'p3_1',
    phaseId: 3,
    code: '3.1',
    title: 'Accrued Expenses & Unbilled Operating Liabilities',
    targetDay: 'Day +2',
    ownerRole: 'General Accountant',
    priority: 'Critical',
    plainEnglish:
      'Review every recurring monthly cost—electricity, water, rent, internet, audit fees, legal retainers, security, freight—and accrue an estimate for any December service whose bill hasn’t arrived yet.',
    whyItMatters:
      'Without accruals, December looks artificially cheap and January looks double-expensive when two months of bills land together.',
    procedureSteps: [
      'Pull a 12-month horizontal expense matrix (Jan–Dec) to visually spot any monthly expense line showing $0 or unusually low in December.',
      'Review open Purchase Orders for services (marketing agencies, IT contractors, audit fees) already performed in December.',
      'Estimate unbilled utilities using meter readings or prior 3-month averages.',
      'Post Accrued Expense Journal Entries and schedule automatic reversal on Jan 1.',
    ],
    smallThingsNotToMiss: [
      'Always verify that LAST month’s accruals were properly reversed on Dec 1 so you don’t carry stale double provisions!',
      'Don’t forget annual audit fee & tax filing fee—accrue 1/12th every single month instead of taking a huge hit at year-end.',
      'Check cloud hosting (AWS/GCP), SaaS tools, and logistics bills that invoice on the 2nd of the following month.',
    ],
    auditEvidence: 'Monthly Accrual Tracker (Opening, Reversed, New Accrual, Basis of Estimate).',
    example: {
      title: 'Accruing December Warehouse Electricity & Monthly Audit Fee',
      scenario:
        'December electricity bill arrives Jan 9 (3-month average is $2,500). Annual statutory audit fee is $12,000 ($1,000/month), billed only in April.',
      calculationSteps: [
        'Electricity Accrual = $2,500 (based on prior 3 months average).',
        'Monthly Audit Fee Accrual = $12,000 ÷ 12 = $1,000.',
        'Total Accrued Expenses to book = $3,500.',
      ],
      journalEntry: {
        dateLabel: '31 Dec',
        narration: 'Accrue unbilled December electricity and 1/12th annual statutory audit fee.',
        lines: [
          { account: 'Utilities & Admin Expense (Electricity)', type: 'Expense', debit: 2500, credit: 0 },
          { account: 'Professional & Audit Fees Expense', type: 'Expense', debit: 1000, credit: 0 },
          { account: 'Accrued Expenses Payable (Current Liability)', type: 'Liability', debit: 0, credit: 3500 },
        ],
      },
      statementImpact: {
        pnl: 'Operating Expenses increase by $3,500 (true December cost).',
        balanceSheet: 'Current Liabilities (Accrued Expenses) increase by $3,500.',
        cashFlow: 'No cash paid yet; Net Profit −$3,500 offset by Accrued Liability +$3,500.',
        fundFlow: 'FFO decreases $3,500 and Working Capital decreases $3,500.',
      },
    },
  },
  {
    id: 'p3_2',
    phaseId: 3,
    code: '3.2',
    title: 'Prepaid Expenses & Deferred Revenue Amortization',
    targetDay: 'Day +2',
    ownerRole: 'General Accountant',
    priority: 'High',
    plainEnglish:
      'Release exactly one month’s slice of Prepaid Expenses (annual insurance, software subscriptions, rent paid upfront) into Expense—and recognize one month’s slice of Deferred Revenue (annual customer retainers) into Sales.',
    whyItMatters:
      'Keeps monthly profit smooth and accurate by matching revenues and expenses strictly to the month the benefit was delivered or consumed.',
    procedureSteps: [
      'Update the Prepaid Schedule listing every upfront payment: Start Date, End Date, Total Paid, Monthly Charge, and Remaining Unamortized Balance.',
      'Post the monthly amortization journal entry reducing Prepaid Expenses and charging respective P&L accounts.',
      'Update the Deferred Revenue Waterfall for all customer upfront retainers/annual plans and recognize December’s earned portion.',
      'Confirm Remaining Balance on both schedules ties strictly to the General Ledger.',
    ],
    smallThingsNotToMiss: [
      'Scan P&L accounts (Insurance, Software, AMC, Subscriptions) for any single large invoice paid this month that actually covers 12 months—move 11/12ths to Prepaid!',
      'Check if any prepaid contract expired this month—its remaining balance must become $0.00.',
    ],
    auditEvidence: 'Prepaid Amortization Roll-forward & Deferred Revenue Waterfall Schedule.',
    example: {
      title: 'Amortizing Annual Insurance & Earning Monthly Retainer',
      scenario:
        'You have an $18,000 annual commercial insurance policy ($1,500/month) sitting in Prepaid Expenses. Separately, a client paid $6,000 upfront for a 3-month support contract covering Dec–Feb ($2,000/month).',
      calculationSteps: [
        'December Insurance Expense = $18,000 ÷ 12 = $1,500 (Prepaid Asset drops $1,500).',
        'December Earned Retainer = $6,000 ÷ 3 = $2,000 (Deferred Revenue Liability drops $2,000).',
      ],
      journalEntry: {
        dateLabel: '31 Dec',
        narration: 'Amortize 1/12th annual insurance and recognize 1/3rd customer support retainer.',
        lines: [
          { account: 'Insurance Expense', type: 'Expense', debit: 1500, credit: 0 },
          { account: 'Prepaid Expenses (Current Asset)', type: 'Asset', debit: 0, credit: 1500 },
          { account: 'Deferred Revenue (Current Liability)', type: 'Liability', debit: 2000, credit: 0 },
          { account: 'Service Revenue', type: 'Income', debit: 0, credit: 2000 },
        ],
      },
      statementImpact: {
        pnl: 'Revenue rises $2,000, Expense rises $1,500 → Net Profit +$500.',
        balanceSheet: 'Prepaid Asset drops $1,500; Deferred Liability drops $2,000 (Net Equity +$500).',
        cashFlow: 'Zero cash moved in December (cash moved when upfront payment occurred).',
        fundFlow: 'FFO rises $500; Working Capital improves by +$500 (−$1.5k CA, −$2k CL).',
      },
    },
  },
  {
    id: 'p3_3',
    phaseId: 3,
    code: '3.3',
    title: 'Fixed Asset Register (FAR), CWIP Capitalization & Depreciation',
    targetDay: 'Day +3',
    ownerRole: 'Fixed Assets Accountant',
    priority: 'Critical',
    plainEnglish:
      'Update the Fixed Asset Register for all new machinery, computers, or vehicles bought this month, transfer completed CWIP projects into Fixed Assets, remove scrapped/sold assets, and post monthly Depreciation & Amortization.',
    whyItMatters:
      'Ensures long-term investments aren’t wrongly expensed immediately and keeps Net Fixed Assets, Depreciation, and Investing Cash Flow 100% aligned.',
    procedureSteps: [
      'Review Repairs & Maintenance and Admin ledgers for items exceeding your capitalization threshold (e.g., >$500) that should be capitalized as Fixed Assets.',
      'Add new Capex purchases to the FAR with Asset Tag, Put-to-Use Date, Useful Life, and Salvage Value.',
      'Check Capital Work-in-Progress (CWIP): transfer any project commissioned during December into Fixed Assets and start depreciation from the put-to-use date.',
      'For disposed/sold assets: remove Gross Cost & Accumulated Depreciation and book exact Gain or Loss on Disposal.',
      'Run and post monthly Depreciation (tangible assets) and Amortization (software/patents).',
    ],
    smallThingsNotToMiss: [
      'Depreciation begins from the "Put-to-Use / Ready-for-Use" date, NOT necessarily the invoice date!',
      'Stop depreciating any asset once its Net Book Value reaches Salvage Value (never depreciate below zero!).',
      'Land is NEVER depreciated (only buildings and improvements are).',
    ],
    auditEvidence: 'Updated Fixed Asset Register (Gross Block, Additions, Disposals, Accum Dep, Net Block) tying to GL.',
    example: {
      title: 'Capitalizing a New Machine & Running Monthly Depreciation',
      scenario:
        'On Dec 1, Apex Trading buys a packaging machine for $24,000 (useful life 10 years, zero salvage → $200/month). Existing fleet/machinery monthly depreciation is $6,300. Total monthly depreciation = $6,500.',
      calculationSteps: [
        'New Machine capitalized to Gross Fixed Assets = $24,000 (Cash/Bank −$24,000).',
        'New Machine Dec Depreciation = $24,000 ÷ 120 months = $200.',
        'Total December Depreciation = $6,300 existing + $200 new = $6,500.',
      ],
      journalEntry: {
        dateLabel: '31 Dec',
        narration: 'Post monthly depreciation on Property, Plant & Equipment per Fixed Asset Register.',
        lines: [
          { account: 'Depreciation Expense', type: 'Expense', debit: 6500, credit: 0 },
          { account: 'Accumulated Depreciation (Contra-Asset)', type: 'Asset', debit: 0, credit: 6500 },
        ],
      },
      statementImpact: {
        pnl: 'Depreciation Expense reduces EBIT by $6,500.',
        balanceSheet: 'Net Fixed Assets decrease by $6,500 (Non-Current Asset).',
        cashFlow: 'Non-cash expense — ADDED BACK in Operating Cash Flow (+$6,500).',
        fundFlow: 'Non-fund item — ADDED BACK to compute Funds From Operations (FFO).',
      },
    },
  },
  {
    id: 'p3_4',
    phaseId: 3,
    code: '3.4',
    title: 'Loan EMI Principal/Interest Split, Accrued Interest & Leases',
    targetDay: 'Day +3',
    ownerRole: 'Treasury Accountant',
    priority: 'High',
    plainEnglish:
      'Split every monthly bank loan EMI payment accurately between Principal Repayment (reduces Loan Liability) and Interest Expense (hits P&L), accrue unpaid month-end interest, and update lease liabilities (IFRS 16 / Ind AS 116).',
    whyItMatters:
      'Posting an entire EMI to Loan Liability hides Interest Expense; posting it all to Expense hides loan repayment and breaks your Balance Sheet debt balance!',
    procedureSteps: [
      'Compare every bank loan amortization schedule against actual EMI debits in December.',
      'Split each EMI into Principal (Dr Loan Payable) and Interest (Dr Finance Cost).',
      'Accrue broken-period interest from the last EMI date (e.g., Dec 15) to Dec 31.',
      'Reconcile Closing Loan Principal against the bank’s Loan Balance Confirmation.',
      'For long-term property/equipment leases under IFRS 16 / Ind AS 116, book ROU Asset depreciation and Lease Liability interest unwinding.',
    ],
    smallThingsNotToMiss: [
      'Split Closing Loan Balance on the Balance Sheet into Current Maturities of Long-Term Debt (due in next 12 months) vs. Non-Current Debt (due after 12 months).',
      'Verify loan processing fees are amortized over the loan tenure (effective interest method) rather than expensed all at once if material.',
    ],
    auditEvidence: 'Loan Amortization Schedules, Bank Loan Statements & Lease Liability Roll-forward.',
    example: {
      title: 'Splitting a Monthly $8,000 Bank Loan EMI',
      scenario:
        'Apex Trading pays an $8,000 monthly bank loan EMI on Dec 31. Per the bank’s amortization table, $5,000 reduces loan principal and $3,000 is December interest.',
      calculationSteps: [
        'Total Cash Paid = $8,000.',
        'Principal Component = $5,000 (Financing Cash Outflow; reduces Loan Liability).',
        'Interest Component = $3,000 (Finance Cost on P&L).',
      ],
      journalEntry: {
        dateLabel: '31 Dec',
        narration: 'Record December bank loan EMI split into principal repayment and interest expense.',
        lines: [
          { account: 'Long-Term Bank Loan (Liability)', type: 'Liability', debit: 5000, credit: 0 },
          { account: 'Interest / Finance Expense', type: 'Expense', debit: 3000, credit: 0 },
          { account: 'Cash & Bank', type: 'Asset', debit: 0, credit: 8000 },
        ],
      },
      statementImpact: {
        pnl: 'Interest Expense increases by $3,000 (reduces PBT).',
        balanceSheet: 'Cash drops $8,000; Long-Term Debt drops $5,000; Equity drops $3,000.',
        cashFlow: 'Operating CF reflects −$3,000 interest; Financing CF reflects −$5,000 debt repaid.',
        fundFlow: 'FFO reduces by $3,000; Debt Repayment of $5,000 shows as Application of Funds.',
      },
    },
  },
  {
    id: 'p3_5',
    phaseId: 3,
    code: '3.5',
    title: 'Statutory Tax Reconciliations (GST/VAT, TDS & Income Tax Provision)',
    targetDay: 'Day +3',
    ownerRole: 'Tax Accountant',
    priority: 'Critical',
    plainEnglish:
      'Reconcile Indirect Taxes (Output GST/VAT on sales minus eligible Input Tax Credit on purchases), verify Withholding Taxes (TDS/PAYE) deducted on vendor & payroll payments, and book the monthly Corporate Income Tax Provision.',
    whyItMatters:
      'Tax mismatches lead to steep government penalties, disallowed Input Tax Credits, and huge unexpected tax bills at year-end.',
    procedureSteps: [
      'Reconcile Output GST/VAT Ledger against Total Taxable Sales in the Sales Register.',
      'Reconcile Input Tax Credit (ITC) Ledger against government auto-populated purchase portal (e.g., GSTR-2B / VAT returns) and reverse ineligible ITC (personal items, blocked credits).',
      'Verify TDS / Withholding Tax was deducted at correct section rates across Rent, Professional Fees, Contractors, and Payroll.',
      'Calculate monthly Income Tax Provision (Profit Before Tax × Effective Tax Rate) and adjust Deferred Tax if applicable.',
    ],
    smallThingsNotToMiss: [
      'Check Reverse Charge Mechanism (RCM) liabilities on freight/GTA, legal services, or foreign software imports!',
      'Confirm prior month’s tax challans were paid on time and cleared out of Statutory Payable ledgers.',
      'Make sure Advance Tax paid is recorded as a Current Asset (or netted against Tax Provision), NOT an expense.',
    ],
    auditEvidence: 'GST/VAT Output-Input Reconciliation, TDS Deduction Summary & Monthly Income Tax Computation.',
    example: {
      title: 'GST Set-Off & Monthly Income Tax Provision',
      scenario:
        'December Profit Before Tax (PBT) is $39,500 at a 25% corporate tax rate. Separately, Output GST collected is $18,000 and eligible Input GST paid is $12,000.',
      calculationSteps: [
        'Income Tax Provision = $39,500 × 25% = $9,875.',
        'Net GST Payable to Government = $18,000 Output − $12,000 Input = $6,000.',
      ],
      journalEntry: {
        dateLabel: '31 Dec',
        narration: 'Record monthly corporate income tax provision and offset Output GST against Input GST.',
        lines: [
          { account: 'Income Tax Expense', type: 'Expense', debit: 9875, credit: 0 },
          { account: 'Income Tax Payable (Current Liability)', type: 'Liability', debit: 0, credit: 9875 },
          { account: 'Output GST Payable', type: 'Liability', debit: 12000, credit: 0 },
          { account: 'Input GST Credit (Asset)', type: 'Asset', debit: 0, credit: 12000 },
        ],
      },
      statementImpact: {
        pnl: 'Income Tax Expense reduces Net Profit by $9,875 (GST offset has $0 P&L impact).',
        balanceSheet: 'Income Tax Payable rises $9,875; Net GST Payable shows cleanly at $6,000.',
        cashFlow: 'Tax provision is non-cash until paid; Operating CF deducts only actual Cash Tax Paid.',
        fundFlow: 'FFO & Working Capital both decrease by $9,875.',
      },
    },
  },
  {
    id: 'p3_6',
    phaseId: 3,
    code: '3.6',
    title: 'General Ledger Scrutiny & Misclassification Sweep',
    targetDay: 'Day +3',
    ownerRole: 'Senior Accountant',
    priority: 'High',
    plainEnglish:
      'Do a line-by-line detective scan of your General Ledger to catch wrong account classifications: capital equipment accidentally put in Repairs, personal expenses in Admin, negative balances, or prior-period bills.',
    whyItMatters:
      'Even when Debits equal Credits, a single misclassified entry can ruin Gross Margin, tax deductibility, or audit compliance.',
    procedureSteps: [
      'Scan Repairs & Maintenance, Office Expenses, and Miscellaneous Expense for items above your Capex threshold.',
      'Check every Expense account for unusual credit entries and every Income account for unusual debit entries.',
      'Verify Miscellaneous / General Expense is less than 2% of total OpEx (reclassify large items into proper heads).',
      'Flag any Prior Period items (e.g., an invoice from last financial year) for separate disclosure.',
    ],
    smallThingsNotToMiss: [
      'Check for rounding or decimal typos (e.g., $15,000 typed instead of $1,500).',
      'Check "Ask My Accountant" or "Uncategorized Expense" accounts — must be $0 before Trial Balance!',
    ],
    auditEvidence: 'GL Scrutiny Review Checklist & Reclassification Journal Vouchers.',
    example: {
      title: 'Catching a Laptop Mistakenly Booked to Repairs',
      scenario:
        'During GL scrutiny of Repairs & Maintenance, you spot a $2,400 purchase of a brand-new MacBook Pro bought Dec 15 for the finance team.',
      calculationSteps: [
        'Remove $2,400 from Repairs & Maintenance Expense (Cr).',
        'Capitalize $2,400 to Computer Equipment Fixed Asset (Dr) and add to Fixed Asset Register.',
      ],
      journalEntry: {
        dateLabel: '31 Dec',
        narration: 'Reclassify new laptop wrongly expensed to Repairs into Fixed Assets (Computers).',
        lines: [
          { account: 'Fixed Assets — Computers (Asset)', type: 'Asset', debit: 2400, credit: 0 },
          { account: 'Repairs & Maintenance Expense', type: 'Expense', debit: 0, credit: 2400 },
        ],
      },
      statementImpact: {
        pnl: 'Operating Expenses drop $2,400 (profit rises $2,400, before small depreciation).',
        balanceSheet: 'Non-Current Fixed Assets rise $2,400.',
        cashFlow: 'Moves $2,400 outflow from Operating Cash Flow to Investing Cash Flow (Capex).',
        fundFlow: 'FFO rises $2,400 and Capex Application of Funds rises $2,400.',
      },
    },
  },
];
