import { GlossaryItem } from '../types';

export const GLOSSARY_CATEGORIES: GlossaryItem['category'][] = [
  'Assets',
  'Liabilities',
  'Equity & Reserves',
  'Profit & Loss',
  'Fund Flow',
  'Cash Flow',
  'Close & Audit',
];

export const GLOSSARY_ITEMS: GlossaryItem[] = [
  // ASSETS
  {
    id: 'g_asset',
    term: 'Asset',
    category: 'Assets',
    whereItAppears: 'Balance Sheet — Assets Side',
    simpleDefinition:
      'Anything valuable that your business owns or controls today and that will bring future cash or benefit to the business.',
    relatableExample:
      'Imagine you run a neighborhood bakery. Your commercial oven ($8,000), flour & sugar in the pantry ($1,500), cash in the register ($2,000), and $900 owed to you by a local café for yesterday’s bread delivery are all your Assets.',
    quickFormula: 'Assets = Liabilities + Equity',
    commonMistake:
      'Recording a long-term machine purchase as an instant monthly expense instead of an Asset on the Balance Sheet.',
  },
  {
    id: 'g_current_asset',
    term: 'Current Assets',
    category: 'Assets',
    whereItAppears: 'Balance Sheet — Current Assets',
    simpleDefinition:
      'Short-term assets that you expect to turn into cash, sell, or use up within the next 12 months.',
    relatableExample:
      'In a clothing boutique, cash in the bank ($15,000), winter jackets on the rack waiting to be sold ($22,000), and customer invoices due next week ($4,000) are Current Assets.',
    commonMistake:
      'Including security deposits locked for a 5-year office lease inside Current Assets instead of Non-Current Assets.',
  },
  {
    id: 'g_non_current_asset',
    term: 'Non-Current (Fixed) Assets / PP&E',
    category: 'Assets',
    whereItAppears: 'Balance Sheet — Non-Current Assets',
    simpleDefinition:
      'Long-term physical items bought to operate the business for more than one year—not meant for quick resale.',
    relatableExample:
      'A logistics company’s delivery vans ($90,000), warehouse racking ($25,000), and office computers ($12,000) are Fixed Assets used year after year.',
    quickFormula: 'Net Fixed Assets = Gross Cost − Accumulated Depreciation',
    commonMistake:
      'Forgetting to add freight and installation charges to the asset’s capitalized cost, or expensing a $4,000 server under Office Supplies.',
  },
  {
    id: 'g_accounts_receivable',
    term: 'Accounts Receivable (Trade Debtors)',
    category: 'Assets',
    whereItAppears: 'Balance Sheet — Current Assets',
    simpleDefinition:
      'Money customers owe you because you already delivered goods or services on credit, and they will pay later.',
    relatableExample:
      'Your catering company served a corporate lunch on December 28 for $3,000 with 30-day payment terms. You earned the revenue in December, and the unpaid $3,000 sits in Accounts Receivable until the client pays in January.',
    commonMistake:
      'Leaving 180-day overdue uncollectible invoices sitting at full value without creating a Provision for Doubtful Debts.',
  },
  {
    id: 'g_inventory',
    term: 'Inventory (Closing Stock)',
    category: 'Assets',
    whereItAppears: 'Balance Sheet (Current Asset) & P&L (Reduces COGS)',
    simpleDefinition:
      'Unsold raw materials, half-finished work-in-progress (WIP), and finished goods physically sitting in your warehouse at month-end.',
    relatableExample:
      'A coffee roaster holds $4,000 of green beans (Raw Material), $1,200 of beans mid-roast/packaging (WIP), and $3,800 of sealed coffee bags ready for sale (Finished Goods). Total Inventory = $9,000.',
    quickFormula: 'Valued at Lower of Cost or Net Realizable Value (NRV)',
    commonMistake:
      'Counting goods that were already invoiced and set aside for a customer pickup, or forgetting to write down expired/damaged stock.',
  },
  {
    id: 'g_prepaid_expense',
    term: 'Prepaid Expenses',
    category: 'Assets',
    whereItAppears: 'Balance Sheet — Current Assets',
    simpleDefinition:
      'Expenses you paid in advance today for a service you will receive over future months. Because someone still owes you service, it starts as an Asset.',
    relatableExample:
      'On December 1, you pay $12,000 upfront for a 12-month shop insurance policy. At December 31, only 1 month ($1,000) is an Insurance Expense in P&L; the remaining 11 months ($11,000) sit on the Balance Sheet as Prepaid Insurance.',
    commonMistake:
      'Dumping the entire $12,000 annual insurance or software subscription into December P&L, which artificially crashes December’s profit.',
  },
  {
    id: 'g_cwip',
    term: 'Capital Work-in-Progress (CWIP)',
    category: 'Assets',
    whereItAppears: 'Balance Sheet — Non-Current Assets',
    simpleDefinition:
      'Money already spent building a new factory, office fit-out, or custom machine that is NOT finished or ready to use yet.',
    relatableExample:
      'You are building a cold-storage room costing $50,000. By December 31, contractors finished 60% ($30,000 paid). That $30,000 stays in CWIP with zero depreciation until the room is commissioned in February.',
    commonMistake:
      'Starting depreciation while the asset is still under construction, or forgetting to transfer CWIP to Fixed Assets once operations begin.',
  },
  {
    id: 'g_accum_dep',
    term: 'Accumulated Depreciation (Contra-Asset)',
    category: 'Assets',
    whereItAppears: 'Balance Sheet — Deducted from Gross Fixed Assets',
    simpleDefinition:
      'The running total of all depreciation charged on your fixed assets since the day you bought them.',
    relatableExample:
      'You bought a $12,000 espresso machine depreciated at $200/month. After 10 months, Gross Cost is still $12,000, Accumulated Depreciation is $2,000, and Net Book Value is $10,000.',
    commonMistake:
      'Directly reducing the original Gross Asset Cost account instead of tracking wear-and-tear separately in Accumulated Depreciation.',
  },

  // LIABILITIES
  {
    id: 'g_liability',
    term: 'Liability',
    category: 'Liabilities',
    whereItAppears: 'Balance Sheet — Liabilities Side',
    simpleDefinition:
      'What your business owes to outsiders—suppliers, banks, employees, tax authorities, or customers who paid you upfront.',
    relatableExample:
      'Your print shop owes $4,500 to the paper supplier, $2,000 to staff for December overtime, and $30,000 on a bank equipment loan. All three are Liabilities.',
    commonMistake:
      'Omitting an obligation just because the supplier hasn’t emailed the paper bill yet by the 31st.',
  },
  {
    id: 'g_current_liability',
    term: 'Current Liabilities',
    category: 'Liabilities',
    whereItAppears: 'Balance Sheet — Current Liabilities',
    simpleDefinition:
      'Short-term obligations that must be paid or settled within the next 12 months.',
    relatableExample:
      'Vendor bills due in 30 days ($18,000), December electricity bill due Jan 10 ($900), sales tax/GST collected from customers ($3,200), and the next 12 months of bank loan EMIs.',
    commonMistake:
      'Leaving the entire 5-year bank loan under Non-Current Liabilities without reclassifying the next 12 months of principal repayments into Current Liabilities.',
  },
  {
    id: 'g_accounts_payable',
    term: 'Accounts Payable (Trade Creditors)',
    category: 'Liabilities',
    whereItAppears: 'Balance Sheet — Current Liabilities',
    simpleDefinition:
      'Unpaid invoices owed to suppliers for inventory, raw materials, or services you already received on credit.',
    relatableExample:
      'Your restaurant received $2,500 of fresh produce on December 29 with a bill due January 15. On December 31, that $2,500 is recorded in Accounts Payable.',
    commonMistake:
      'Recording vendor payments without matching them against invoices, causing negative (debit) balances in Creditor accounts.',
  },
  {
    id: 'g_accrued_expense',
    term: 'Accrued Expenses (Outstanding Liabilities)',
    category: 'Liabilities',
    whereItAppears: 'Balance Sheet (Current Liability) & P&L (Expense)',
    simpleDefinition:
      'Costs you already consumed during the month, even though the bill hasn’t arrived or cash hasn’t been paid yet.',
    relatableExample:
      'Your warehouse used electricity all through December, estimated at $1,400, but the utility company won’t send the invoice until January 8. You accrue $1,400 in December so December’s P&L shows the true cost.',
    commonMistake:
      'Forgetting to reverse last month’s accrual in the new month, accidentally double-counting the expense when the real bill arrives.',
  },
  {
    id: 'g_deferred_revenue',
    term: 'Deferred / Unearned Revenue (Customer Advances)',
    category: 'Liabilities',
    whereItAppears: 'Balance Sheet — Current Liabilities',
    simpleDefinition:
      'Cash a customer paid you BEFORE you delivered the product or completed the service. Until you deliver, you owe them either the work or a refund.',
    relatableExample:
      'A gym member pays $600 on December 31 for a 6-month membership starting January 1. In December, Cash goes up $600, and Deferred Revenue (Liability) goes up $600—zero revenue hits December P&L. You earn $100/month from Jan to Jun.',
    commonMistake:
      'Booking customer advance deposits directly as Sales Revenue on the day the cash lands in the bank.',
  },
  {
    id: 'g_grni',
    term: 'GRNI (Goods Received Not Invoiced)',
    category: 'Liabilities',
    whereItAppears: 'Balance Sheet — Current Liabilities',
    simpleDefinition:
      'A temporary month-end liability created when goods arrive at your warehouse before the supplier sends the final invoice.',
    relatableExample:
      'On December 30, 500 boxes of packaging worth $5,000 arrive at your dock (Goods Received Note signed), and you count them in Closing Inventory. Because the supplier’s bill arrives January 4, you credit GRNI $5,000 so Purchases and Inventory match.',
    commonMistake:
      'Counting newly arrived boxes in Closing Stock without booking the matching purchase liability—which inflates Gross Profit artificially.',
  },
  {
    id: 'g_contingent_liability',
    term: 'Contingent Liability',
    category: 'Liabilities',
    whereItAppears: 'Notes to Accounts (Off-Balance Sheet Disclosure)',
    simpleDefinition:
      'A possible future obligation that depends on an uncertain outside event (like a lawsuit verdict or bank guarantee) that hasn’t happened yet.',
    relatableExample:
      'A former contractor claims $15,000 in a contract dispute, and your lawyer says you will very likely win. You do NOT book a $15,000 expense yet, but you disclose it transparently in the Notes to Accounts.',
    commonMistake:
      'Hiding ongoing tax notices, lawsuits, or bank guarantees completely instead of disclosing them in the financial report notes.',
  },

  // EQUITY & RESERVES
  {
    id: 'g_share_capital',
    term: 'Share Capital (Owner’s Capital)',
    category: 'Equity & Reserves',
    whereItAppears: 'Balance Sheet — Equity',
    simpleDefinition:
      'The original money invested directly into the business by its founders or shareholders in exchange for ownership.',
    relatableExample:
      'Two founders each invest $75,000 of personal savings into the business bank account to start Apex Trading Co. Share Capital is $150,000.',
    commonMistake:
      'Mixing a founder’s temporary repayable loan to the company with permanent Share Capital.',
  },
  {
    id: 'g_retained_earnings',
    term: 'Retained Earnings (Reserves & Surplus)',
    category: 'Equity & Reserves',
    whereItAppears: 'Balance Sheet — Equity',
    simpleDefinition:
      'The cumulative profits your business has earned since day one and chosen to keep inside the company instead of paying out as dividends.',
    relatableExample:
      'Your business entered December with $80,000 in Retained Earnings, earned $29,625 Net Profit in December, and paid $6,000 dividends. Closing Retained Earnings grows to $103,625.',
    quickFormula: 'Closing RE = Opening RE + Net Profit − Dividends',
    commonMistake:
      'Posting prior-period expenses straight into Retained Earnings without proper authorization or disclosure.',
  },
  {
    id: 'g_dividends',
    term: 'Dividends / Owner Drawings',
    category: 'Equity & Reserves',
    whereItAppears: 'Statement of Changes in Equity & Financing Cash Flow (NOT in P&L)',
    simpleDefinition:
      'Cash distributed out of profits to shareholders or owners. It is a sharing of profit—NOT a business operating expense.',
    relatableExample:
      'At month-end, the board pays $6,000 of profits to shareholders. Cash drops $6,000 and Retained Earnings drops $6,000—your Profit & Loss Net Profit does NOT change.',
    commonMistake:
      'Treating owner drawings or shareholder dividends as a P&L expense like Salary.',
  },

  // PROFIT & LOSS
  {
    id: 'g_pnl',
    term: 'Profit & Loss Account (Income Statement)',
    category: 'Profit & Loss',
    whereItAppears: 'Primary Financial Statement (Covers a Period: Dec 1 – Dec 31)',
    simpleDefinition:
      'A financial scorecard showing how much money your business earned (Revenue) minus every cost incurred to earn it (Expenses) during a specific month.',
    relatableExample:
      'Think of a lemonade stand’s monthly scorecard: Total Cups Sold ($2,000) minus Lemons & Cups ($600) minus Stall Rent & Helper Pay ($900) = $500 Monthly Profit.',
    quickFormula: 'Net Profit = Net Revenue − COGS − Operating Expenses − Interest − Tax',
    commonMistake:
      'Confusing Profit with Cash—you can make $30,000 profit on credit sales while having only $2,000 in the bank if customers haven’t paid yet.',
  },
  {
    id: 'g_cogs',
    term: 'Cost of Goods Sold (COGS)',
    category: 'Profit & Loss',
    whereItAppears: 'Profit & Loss — Direct Costs',
    simpleDefinition:
      'The direct purchase, manufacturing, and inbound freight cost of ONLY the units sold during the month.',
    relatableExample:
      'You buy 100 T-shirts at $10 each ($1,000 total) and sell 70 shirts this month. Your COGS is 70 × $10 = $700. The remaining 30 shirts ($300) sit on the Balance Sheet as Inventory.',
    quickFormula: 'COGS = Opening Stock + Purchases + Direct Costs − Closing Stock',
    commonMistake:
      'Including office rent or digital advertising inside COGS instead of Operating Expenses (OpEx).',
  },
  {
    id: 'g_gross_profit',
    term: 'Gross Profit & Gross Margin %',
    category: 'Profit & Loss',
    whereItAppears: 'Profit & Loss — Subtotal above OpEx',
    simpleDefinition:
      'Revenue remaining after paying direct product costs. Tells you whether your product pricing and sourcing economics are healthy.',
    relatableExample:
      'If a bakery sells $20,000 of cakes and ingredients/boxes cost $8,000, Gross Profit is $12,000 and Gross Margin is 60%.',
    quickFormula: 'Gross Margin % = (Gross Profit ÷ Net Revenue) × 100',
    commonMistake:
      'Ignoring sudden month-over-month jumps in Gross Margin %, which usually signal a Closing Inventory counting error or missing purchase invoice.',
  },
  {
    id: 'g_ebitda',
    term: 'EBITDA',
    category: 'Profit & Loss',
    whereItAppears: 'Profit & Loss — Operating Profitability Line',
    simpleDefinition:
      'Earnings Before Interest, Taxes, Depreciation, and Amortization. Measures the raw operating earning power of the business.',
    relatableExample:
      'A dental clinic earns $45,000 revenue and spends $28,000 on dentists, nurses, supplies, and rent. Its EBITDA is $17,000—before subtracting X-ray machine depreciation, loan interest, and corporate tax.',
    quickFormula: 'EBITDA = Gross Profit + Other Income − Operating Expenses (excl. Dep)',
    commonMistake:
      'Assuming EBITDA equals free cash you can spend—you still have to pay loan interest, taxes, and replace worn-out machines!',
  },
  {
    id: 'g_depreciation',
    term: 'Depreciation & Amortization',
    category: 'Profit & Loss',
    whereItAppears: 'Profit & Loss (Expense) & Cash/Fund Flow (Non-Cash Add-Back)',
    simpleDefinition:
      'Allocating the purchase cost of a long-term tangible asset (Depreciation) or intangible asset like software/patents (Amortization) over its useful life.',
    relatableExample:
      'A photographer buys a $3,600 camera expected to last 36 months. Each month, $100 is recorded as Depreciation Expense so every month bears its fair share of equipment wear.',
    quickFormula: 'SLM Monthly Dep = (Cost − Residual Value) ÷ Useful Months',
    commonMistake:
      'Forgetting to post monthly depreciation until year-end, making 11 monthly P&Ls look artificially profitable and Month 12 crash.',
  },
  {
    id: 'g_bad_debts',
    term: 'Provision for Doubtful Debts (ECL)',
    category: 'Profit & Loss',
    whereItAppears: 'Profit & Loss (Expense) & Balance Sheet (Reduces AR)',
    simpleDefinition:
      'A prudent month-end reserve estimating the slice of unpaid customer invoices that might never be collected.',
    relatableExample:
      'Customers owe you $70,000, and $5,000 is over 120 days overdue from a struggling buyer. You book a $2,500 Bad Debts Provision now instead of waiting until they formally go bankrupt.',
    commonMistake:
      'Waiting years to acknowledge dead receivables, overstating both Net Profit and Current Assets.',
  },

  // FUND FLOW
  {
    id: 'g_fund_flow',
    term: 'Fund Flow Statement',
    category: 'Fund Flow',
    whereItAppears: 'Supplementary Financial Statement (Two Parts: Working Capital Schedule + Sources & Applications)',
    simpleDefinition:
      'Explains how your business’s financial position changed between two Balance Sheet dates—specifically WHERE long-term funds came from (Sources) and WHERE they went (Applications), plus the exact net impact on Working Capital.',
    relatableExample:
      'Suppose your business started December with $100,000 Working Capital and ended with $120,000 (+$20,000 stronger). The Fund Flow Statement proves how: Operations generated $36,000 + New Loan brought $15,000 (= $51,000 Sources), which paid for a $24,000 machine, $5,000 loan repayment, $6,000 dividends, leaving the exact +$16,000/$20,000 boost in Working Capital!',
    quickFormula: 'Total Sources of Funds = Total Applications of Funds',
    commonMistake:
      'Confusing Fund Flow with Cash Flow: Fund Flow tracks changes in Working Capital (Current Assets − Current Liabilities), whereas Cash Flow tracks strictly Cash & Bank balances.',
  },
  {
    id: 'g_working_capital',
    term: 'Working Capital (Net Working Capital)',
    category: 'Fund Flow',
    whereItAppears: 'Fund Flow Part A & Balance Sheet Liquidity Analysis',
    simpleDefinition:
      'The short-term operating fuel of a business: Current Assets minus Current Liabilities.',
    relatableExample:
      'A grocery store has $50,000 in cash, card receivables, and shelf stock (Current Assets) and owes $32,000 to distributors and staff (Current Liabilities). Its Working Capital is $18,000.',
    quickFormula: 'Working Capital = Current Assets − Current Liabilities',
    commonMistake:
      'Using short-term working capital loans to buy a 10-year factory building (called a "maturity mismatch"), which starves daily operations.',
  },
  {
    id: 'g_wc_schedule',
    term: 'Schedule of Changes in Working Capital',
    category: 'Fund Flow',
    whereItAppears: 'Fund Flow Statement — Part A',
    simpleDefinition:
      'A side-by-side table comparing every Current Asset and Current Liability at the start vs end of the month to calculate Net Increase or Net Decrease in Working Capital.',
    relatableExample:
      'Rule of thumb: An INCREASE in a Current Asset (more stock or debtors) INCREASES working capital; an INCREASE in a Current Liability (more unpaid bills) DECREASES working capital.',
    commonMistake:
      'Reversing the sign on Current Liabilities—remembering that higher unpaid payables reduce net working capital prevents balance errors.',
  },
  {
    id: 'g_ffo',
    term: 'Funds From Operations (FFO)',
    category: 'Fund Flow',
    whereItAppears: 'Fund Flow Statement — Part B (Sources of Funds)',
    simpleDefinition:
      'True working-capital funds generated by normal trading operations, calculated by taking Net Profit and adding back non-fund items like Depreciation or Loss on Asset Sale.',
    relatableExample:
      'Your P&L shows $29,625 Net Profit after subtracting $6,500 Depreciation. Because Depreciation never consumed cash or working capital, your true Funds From Operations is $29,625 + $6,500 = $36,125.',
    quickFormula: 'FFO = Net Profit + Depreciation + Amortization + Loss on Sale of Assets − Gain on Sale',
    commonMistake:
      'Using raw Net Profit in the Fund Flow Statement without adding back non-fund expenses like Depreciation.',
  },
  {
    id: 'g_sources_applications',
    term: 'Sources vs. Applications of Funds',
    category: 'Fund Flow',
    whereItAppears: 'Fund Flow Statement — Part B',
    simpleDefinition:
      'Sources are inflows of long-term funds (Operations, New Loans, New Shares, Selling Fixed Assets). Applications are long-term uses (Buying Machines, Repaying Debt, Paying Dividends, Growing Working Capital).',
    relatableExample:
      'If a trucking firm raises a $50,000 bank loan (Source) and buys a $40,000 truck (Application), the leftover $10,000 strengthens its Working Capital (Application). Both sides equal $50,000.',
    commonMistake:
      'Treating a transfer between two Current accounts (like collecting cash from a Customer Debtor) as a Source of Funds—it only swaps one Current Asset for another, leaving Working Capital unchanged!',
  },

  // CASH FLOW
  {
    id: 'g_cash_flow',
    term: 'Cash Flow Statement',
    category: 'Cash Flow',
    whereItAppears: 'Primary Financial Statement (Operating, Investing & Financing)',
    simpleDefinition:
      'Traces every single dollar of actual cash entering and leaving your bank accounts during the month, proving exactly why Opening Cash became Closing Cash.',
    relatableExample:
      'You started December with $54,000 in the bank and ended with $64,525 (+$10,525). The Cash Flow Statement breaks that down: +$30,525 from daily operations, −$24,000 buying a machine, and +$4,000 net bank financing.',
    quickFormula: 'Opening Cash + Operating CF + Investing CF + Financing CF = Closing Cash',
    commonMistake:
      'Stopping before verifying that Closing Cash on the Cash Flow Statement matches Cash & Bank on the Balance Sheet down to the exact cent.',
  },
  {
    id: 'g_ocf',
    term: 'Cash Flow from Operating Activities (Indirect Method)',
    category: 'Cash Flow',
    whereItAppears: 'Cash Flow Statement — Section 1',
    simpleDefinition:
      'Starts with accrual Net Profit, adds back non-cash Depreciation, and adjusts for changes in Receivables, Inventory, and Payables to reveal actual cash generated by daily trading.',
    relatableExample:
      'If Net Profit is $30,000, Depreciation is +$6,500, but Accounts Receivable rose by $9,000 (cash still with customers) and Inventory rose by $8,000 (cash sitting on shelves), while Payables rose $7,000 (suppliers gave credit), Operating Cash = $30k + $6.5k − $9k − $8k + $7k = $26,500.',
    commonMistake:
      'Adding an increase in Receivables instead of subtracting it—when customers owe you MORE at month-end, you collected LESS cash!',
  },
  {
    id: 'g_icf',
    term: 'Cash Flow from Investing Activities',
    category: 'Cash Flow',
    whereItAppears: 'Cash Flow Statement — Section 2',
    simpleDefinition:
      'Cash spent buying long-term assets (Capex) or investments, minus cash received from selling old equipment or investments.',
    relatableExample:
      'A bakery buys a new $24,000 delivery van (−$24,000) and sells an old mixer for $2,000 (+$2,000). Net Investing Cash Flow is −$22,000.',
    commonMistake:
      'Putting routine repairs (like changing van tires) inside Investing Activities—repairs are Operating expenses, not Capex.',
  },
  {
    id: 'g_fcf_fin',
    term: 'Cash Flow from Financing Activities',
    category: 'Cash Flow',
    whereItAppears: 'Cash Flow Statement — Section 3',
    simpleDefinition:
      'Cash raised from or returned to lenders and shareholders: new loans, loan principal repayments, fresh equity shares, and dividends paid.',
    relatableExample:
      'Borrowing $15,000 from the bank (+$15,000), paying back $5,000 of old loan principal (−$5,000), and paying $6,000 dividends (−$6,000) yields +$4,000 Financing Cash Flow.',
    commonMistake:
      'Forgetting to split a monthly loan EMI into Principal (Financing) vs Interest (Operating/Finance Cost depending on accounting standard).',
  },
  {
    id: 'g_cash_conversion',
    term: 'Cash Conversion Cycle (CCC)',
    category: 'Cash Flow',
    whereItAppears: 'Working Capital & Financial Ratios Report',
    simpleDefinition:
      'How many days your cash stays locked up from the day you pay suppliers for stock until the day customers pay cash for your goods.',
    relatableExample:
      'Stock sits in your store for 11 days (DIO), customers take 8 days to pay (DSO), and suppliers give you 10 days credit (DPO). Your cash is tied up for 11 + 8 − 10 = 9 days.',
    quickFormula: 'CCC = DIO + DSO − DPO',
    commonMistake:
      'Growing sales rapidly without monitoring CCC—a long cycle can cause a profitable company to run out of bank cash.',
  },

  // CLOSE & AUDIT
  {
    id: 'g_trial_balance',
    term: 'Trial Balance',
    category: 'Close & Audit',
    whereItAppears: 'Pre-Financial Statement Bridge (Phase 4)',
    simpleDefinition:
      'A master listing of every single General Ledger account and its debit or credit closing balance to confirm that Total Debits equal Total Credits before building the P&L and Balance Sheet.',
    relatableExample:
      'Like weighing both pans of a balance scale before cooking: if all 26 accounts add up to $741,000 Debit and $741,000 Credit, your double-entry ledger is mathematically balanced.',
    quickFormula: 'Sum of All Debit Balances = Sum of All Credit Balances',
    commonMistake:
      'Assuming a balanced Trial Balance means zero errors—if you accidentally booked Rent as Electricity, Debits still equal Credits, which is why GL scrutiny matters!',
  },
  {
    id: 'g_cutoff',
    term: 'Cut-Off Procedure',
    category: 'Close & Audit',
    whereItAppears: 'Phase 1 — Sales, Purchases & Inventory Initiation',
    simpleDefinition:
      'Drawing a crisp midnight boundary on the last day of the month so December transactions stay in December and January transactions stay in January.',
    relatableExample:
      'A truck leaves your warehouse on January 1 at 8:00 AM, even though the sales invoice was drafted on December 31 afternoon. Cut-off testing ensures that sale is recorded in January when control passed—not December.',
    commonMistake:
      'Pulling next month’s sales early into December to hit monthly targets, which creates audit qualifications.',
  },
  {
    id: 'g_brs',
    term: 'Bank Reconciliation Statement (BRS)',
    category: 'Close & Audit',
    whereItAppears: 'Phase 2 — Reconciliations Working Paper',
    simpleDefinition:
      'A matching sheet that explains every dollar of difference between your company’s Cash Book and the Bank’s official monthly statement.',
    relatableExample:
      'Your books show $64,250, while the bank statement shows $70,900. BRS reveals a $12,400 supplier cheque not yet cashed, a $7,600 customer cheque still clearing, a $2,450 direct customer wire, and $600 bank fees—reconciling both sides to the exact adjusted balance of $66,100!',
    commonMistake:
      'Only reconciling the bank balance on paper without actually posting the missing bank fees and direct transfers into the General Ledger.',
  },
  {
    id: 'g_accrual_vs_cash',
    term: 'Accrual Basis vs. Cash Basis Accounting',
    category: 'Close & Audit',
    whereItAppears: 'Foundation of Month-End Adjustments (Phase 3)',
    simpleDefinition:
      'Accrual accounting records revenue when earned and expenses when incurred—regardless of when cash changes hands. Cash basis only records when money hits the bank.',
    relatableExample:
      'Your design agency completes a $10,000 website on December 27 and gets paid January 12. Under Accrual Accounting (required by IFRS/GAAP/Ind AS), the $10,000 revenue belongs in December’s P&L.',
    commonMistake:
      'Waiting to book December staff salaries or December rent until cash is paid on January 3.',
  },
  {
    id: 'g_suspense',
    term: 'Suspense & Clearing Accounts',
    category: 'Close & Audit',
    whereItAppears: 'Phase 2 — Ledger Scrubbing',
    simpleDefinition:
      'Temporary parking-lot accounts where unknown bank receipts or payroll batches wait briefly until identified and moved to their real accounts.',
    relatableExample:
      'An unknown $1,200 wire arrives on December 20 with no invoice reference and is parked in Suspense. Before closing December, you call the bank, confirm it’s from Delta Corp, and move $1,200 from Suspense to Accounts Receivable—bringing Suspense back to $0.',
    commonMistake:
      'Finalising the Balance Sheet with a leftover balance sitting in Suspense or Undeposited Funds.',
  },
  {
    id: 'g_statutory',
    term: 'Statutory Reconciliations (GST / VAT / TDS)',
    category: 'Close & Audit',
    whereItAppears: 'Phase 3 — Tax & Compliance',
    simpleDefinition:
      'Matching indirect taxes collected on sales (Output GST/VAT), tax credits claimed on purchases (Input Tax Credit), and withholding taxes deducted from vendor/staff payments (TDS/PAYE) against government portals before filing.',
    relatableExample:
      'You collected $18,000 GST on December sales and paid $12,000 eligible GST on purchases. Your Net GST Payable liability on the December 31 Balance Sheet must reconcile cleanly to $6,000 before filing next month’s return.',
    commonMistake:
      'Booking GST/VAT collected as part of Sales Revenue instead of a Current Liability owed to the tax authority.',
  },
  {
    id: 'g_period_lock',
    term: 'Period Lock / Books Freeze',
    category: 'Close & Audit',
    whereItAppears: 'Phase 7 — Finalisation',
    simpleDefinition:
      'Setting a hard closing lock date in your accounting software after final sign-off so nobody can accidentally post or edit a back-dated December voucher in January.',
    relatableExample:
      'Once December’s P&L and Balance Sheet are approved by management, locking the period through December 31 ensures that if a clerk accidentally types "12/28/2026" on a new invoice, the system blocks it and preserves your reported numbers.',
    commonMistake:
      'Leaving prior closed months unlocked, causing historical P&L numbers to silently shift months later.',
  },
];
