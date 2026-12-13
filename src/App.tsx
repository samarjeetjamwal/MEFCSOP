import React, { useState } from 'react';
import {
  LayoutDashboard,
  ListChecks,
  FileSpreadsheet,
  BookMarked,
  Scale,
  BookOpen,
  ShieldCheck,
  Plus,
  LogIn,
  LogOut,
  Menu,
  X,
  Lock,
} from 'lucide-react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { OverviewDashboard } from './components/OverviewDashboard';
import { CloseWizardView } from './components/CloseWizardView';
import { FinancialStatementsView } from './components/FinancialStatementsView';
import { JournalEntriesLabView } from './components/JournalEntriesLabView';
import { ReconciliationsView } from './components/ReconciliationsView';
import { GlossaryView } from './components/GlossaryView';
import { FinalisationView } from './components/FinalisationView';
import { useCloseWorkspace } from './hooks/useCloseWorkspace';
import { CurrencyCode, WorkspaceSection } from './types';
import { CLOSE_TASKS } from './data/closeProgrammeData';

const NAV_ITEMS: {
  id: WorkspaceSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'overview', label: 'Close Command', icon: LayoutDashboard },
  { id: 'wizard', label: 'Close Wizard', icon: ListChecks },
  { id: 'statements', label: 'Financial Statements', icon: FileSpreadsheet },
  { id: 'journals', label: 'Journal Entries', icon: BookMarked },
  { id: 'reconciliations', label: 'Reconciliations', icon: Scale },
  { id: 'glossary', label: 'Glossary & Examples', icon: BookOpen },
  { id: 'finalisation', label: 'Finalisation & Lock', icon: ShieldCheck },
];

function CloseLedgerWorkspace() {
  const {
    user,
    loadingCloud,
    syncNotice,
    periods,
    activePeriod,
    isLocked,
    taskProgress,
    financialInputs,
    brsData,
    customJournals,
    selectPeriod,
    createPeriod,
    saveTaskProgress,
    saveFinancialInputs,
    saveBrsData,
    saveCustomJournals,
    updatePeriodDetails,
    handleGoogleSignIn,
    handleSignOut,
  } = useCloseWorkspace();

  const [section, setSection] = useState<WorkspaceSection>('overview');
  const [wizardPhaseId, setWizardPhaseId] = useState<number>(1);
  const [wizardTaskId, setWizardTaskId] = useState<string | undefined>(undefined);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // New Period creation modal state
  const [showNewPeriodModal, setShowNewPeriodModal] = useState(false);
  const [newPeriodName, setNewPeriodName] = useState('January 2027');
  const [newEntityName, setNewEntityName] = useState(activePeriod?.entityName || 'Apex Trading Co.');
  const [newCurrency, setNewCurrency] = useState<CurrencyCode>(activePeriod?.currency || 'USD');

  const handleNavigate = (
    nextSection: WorkspaceSection,
    phaseId?: number,
    taskId?: string
  ) => {
    setSection(nextSection);
    if (phaseId) setWizardPhaseId(phaseId);
    if (taskId) setWizardTaskId(taskId);
    setMobileMenuOpen(false);
  };

  const handleCreatePeriodSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await createPeriod(newPeriodName, newEntityName, newCurrency);
    setShowNewPeriodModal(false);
  };

  const completedTasksCount = CLOSE_TASKS.filter((t) => {
    const s = taskProgress[t.id]?.status;
    return s === 'reviewed' || s === 'finalized';
  }).length;

  const currentNavLabel =
    NAV_ITEMS.find((item) => item.id === section)?.label || 'Close Command';

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Brand Wordmark */}
      <div className="px-5 h-16 flex items-center justify-between border-b border-slate-200 shrink-0">
        <button
          type="button"
          onClick={() => handleNavigate('overview')}
          className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap"
        >
          CloseLedger
        </button>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden p-1.5 text-slate-500 hover:text-slate-900"
          aria-label="Close navigation"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Active Reporting Period Selector */}
      <div className="p-4 border-b border-slate-200 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold text-slate-500">Reporting Period</span>
          <button
            type="button"
            onClick={() => {
              setNewEntityName(activePeriod?.entityName || 'Apex Trading Co.');
              setNewCurrency(activePeriod?.currency || 'USD');
              setShowNewPeriodModal(true);
            }}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-700 hover:text-slate-900"
          >
            <Plus className="w-3 h-3" />
            <span>New Month</span>
          </button>
        </div>

        <select
          value={activePeriod?.id || ''}
          onChange={(e) => void selectPeriod(e.target.value)}
          aria-label="Select reporting period"
          className="w-full px-2.5 py-2 text-xs font-semibold text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-slate-400"
        >
          {periods.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} — {p.currency}
            </option>
          ))}
        </select>

        <div className="flex items-center justify-between text-[11px] text-slate-500">
          <span className="truncate">{activePeriod?.entityName}</span>
          {isLocked ? (
            <span className="inline-flex items-center gap-1 text-emerald-700 font-medium shrink-0">
              <Lock className="w-3 h-3" />
              Locked
            </span>
          ) : (
            <span className="font-mono tabular-nums shrink-0">
              {completedTasksCount}/{CLOSE_TASKS.length} done
            </span>
          )}
        </div>
      </div>

      {/* Primary Navigation */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto" aria-label="Workspace sections">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = section === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavigate(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                active
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-slate-400'}`} />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Quiet Sync & Currency Footer */}
      <div className="p-4 border-t border-slate-200 space-y-2 text-xs text-slate-500">
        {user ? (
          <div className="space-y-2">
            <div className="truncate font-medium text-slate-700">
              {user.displayName || user.email}
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-emerald-700">Cloud Sync Active</span>
              <button
                type="button"
                onClick={() => void handleSignOut()}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 hover:text-slate-900"
              >
                <LogOut className="w-3 h-3" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Saved locally in browser. Sign in to sync periods &amp; notes across devices.
            </p>
            <button
              type="button"
              onClick={() => void handleGoogleSignIn()}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-900 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign in with Google</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Desktop Fixed Sidebar (260px) */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white border-r border-slate-200 z-20">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-white h-full border-r border-slate-200 z-50">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Top Bar Contract: Breadcrumb trail left + 1-2 single-line primary actions right */}
        <header className="sticky top-0 z-10 h-16 bg-white/95 backdrop-blur-sm border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900"
              aria-label="Open navigation"
            >
              <Menu className="w-5 h-5" />
            </button>

            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs sm:text-sm min-w-0">
              <span className="font-medium text-slate-500 whitespace-nowrap hidden sm:inline">
                {activePeriod?.entityName}
              </span>
              <span className="text-slate-300 hidden sm:inline">/</span>
              <span className="font-medium text-slate-600 whitespace-nowrap">
                {activePeriod?.name}
              </span>
              <span className="text-slate-300">/</span>
              <span className="font-semibold text-slate-900 truncate">{currentNavLabel}</span>
            </nav>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {syncNotice && (
              <span className="hidden md:inline text-xs font-medium text-emerald-700 whitespace-nowrap">
                {syncNotice}
              </span>
            )}
            {loadingCloud && (
              <span className="text-xs text-slate-500 whitespace-nowrap">Syncing...</span>
            )}
            {section !== 'wizard' ? (
              <button
                type="button"
                onClick={() => handleNavigate('wizard')}
                className="px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
              >
                Open Close Wizard
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleNavigate('finalisation')}
                className="px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
              >
                Go to Finalisation
              </button>
            )}
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1400px] w-full mx-auto">
          {section === 'overview' && activePeriod && (
            <OverviewDashboard
              period={activePeriod}
              taskProgress={taskProgress}
              financialInputs={financialInputs}
              onNavigate={handleNavigate}
            />
          )}

          {section === 'wizard' && activePeriod && (
            <CloseWizardView
              currency={activePeriod.currency}
              isLocked={isLocked}
              taskProgress={taskProgress}
              initialPhaseId={wizardPhaseId}
              initialTaskId={wizardTaskId}
              onSaveTaskProgress={saveTaskProgress}
            />
          )}

          {section === 'statements' && activePeriod && (
            <FinancialStatementsView
              period={activePeriod}
              isLocked={isLocked}
              inputs={financialInputs}
              onSaveInputs={saveFinancialInputs}
            />
          )}

          {section === 'journals' && activePeriod && (
            <JournalEntriesLabView
              currency={activePeriod.currency}
              isLocked={isLocked}
              customJournals={customJournals}
              onSaveCustomJournals={saveCustomJournals}
            />
          )}

          {section === 'reconciliations' && activePeriod && (
            <ReconciliationsView
              currency={activePeriod.currency}
              isLocked={isLocked}
              brsData={brsData}
              onSaveBrs={saveBrsData}
            />
          )}

          {section === 'glossary' && <GlossaryView />}

          {section === 'finalisation' && activePeriod && (
            <FinalisationView
              period={activePeriod}
              taskProgress={taskProgress}
              financialInputs={financialInputs}
              onUpdatePeriod={updatePeriodDetails}
            />
          )}
        </main>
      </div>

      {/* New Reporting Period Modal */}
      {showNewPeriodModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <form
            onSubmit={(e) => void handleCreatePeriodSubmit(e)}
            className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">
                Initiate New Month-End Close Period
              </h2>
              <button
                type="button"
                onClick={() => setShowNewPeriodModal(false)}
                className="text-slate-400 hover:text-slate-700"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="font-medium text-slate-700">Reporting Month / Period</label>
                <input
                  type="text"
                  required
                  maxLength={60}
                  value={newPeriodName}
                  onChange={(e) => setNewPeriodName(e.target.value)}
                  placeholder="e.g. January 2027"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-slate-500"
                />
              </div>

              <div className="space-y-1">
                <label className="font-medium text-slate-700">Company / Entity Name</label>
                <input
                  type="text"
                  required
                  maxLength={80}
                  value={newEntityName}
                  onChange={(e) => setNewEntityName(e.target.value)}
                  placeholder="e.g. Apex Trading Co."
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-slate-500"
                />
              </div>

              <div className="space-y-1">
                <label className="font-medium text-slate-700">Reporting Currency</label>
                <select
                  value={newCurrency}
                  onChange={(e) => setNewCurrency(e.target.value as CurrencyCode)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-slate-500"
                >
                  <option value="USD">USD ($)</option>
                  <option value="INR">INR (₹)</option>
                  <option value="EUR">EUR (€)</option>
                  <option value="GBP">GBP (£)</option>
                </select>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowNewPeriodModal(false)}
                className="px-3.5 py-2 text-xs font-medium text-slate-600 hover:text-slate-900"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors"
              >
                Create Period
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <CloseLedgerWorkspace />
    </ErrorBoundary>
  );
}
