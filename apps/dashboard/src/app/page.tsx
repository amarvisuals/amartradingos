"use client";

import React, { useState } from "react";
import { Sidebar, NavTab } from "@/components/Sidebar";
import { TopStatusBar } from "@/components/TopStatusBar";

import { DashboardView } from "@/components/views/DashboardView";
import { PropJourneyView } from "@/components/views/PropJourneyView";
import { FleetCommandView } from "@/components/views/FleetCommandView";
import { AccountsView } from "@/components/views/AccountsView";
import { PropFirmHubView } from "@/components/views/PropFirmHubView";
import { TradeJournalView } from "@/components/views/TradeJournalView";
import { ImportWizardView } from "@/components/views/ImportWizardView";
import { MT5SyncView } from "@/components/views/MT5SyncView";
import { RiskGuardianView } from "@/components/views/RiskGuardianView";
import { PayoutManagerView } from "@/components/views/PayoutManagerView";
import { TaxManagerView } from "@/components/views/TaxManagerView";
import { ExpensesView } from "@/components/views/ExpensesView";
import { StrategyLabView } from "@/components/views/StrategyLabView";
import { MarketWorkspaceView } from "@/components/views/MarketWorkspaceView";
import { CalendarView } from "@/components/views/CalendarView";
import { NotificationsView } from "@/components/views/NotificationsView";
import { AIAnalystView } from "@/components/views/AIAnalystView";
import { SettingsView } from "@/components/views/SettingsView";

export default function HomePage() {
  const [currentTab, setCurrentTab] = useState<NavTab>("dashboard");
  const [unreadCount, setUnreadCount] = useState(2);

  const renderContent = () => {
    switch (currentTab) {
      case "dashboard":
        return <DashboardView onNavigate={setCurrentTab} />;
      case "journey":
        return <PropJourneyView />;
      case "fleet":
        return <FleetCommandView />;
      case "accounts":
        return <AccountsView />;
      case "prop-firms":
        return <PropFirmHubView />;
      case "journal":
        return <TradeJournalView />;
      case "import":
        return <ImportWizardView onNavigate={setCurrentTab} />;
      case "sync":
        return <MT5SyncView onNavigate={setCurrentTab} />;
      case "risk":
        return <RiskGuardianView />;
      case "payouts":
        return <PayoutManagerView />;
      case "tax":
        return <TaxManagerView />;
      case "expenses":
        return <ExpensesView />;
      case "strategies":
        return <StrategyLabView />;
      case "market":
        return <MarketWorkspaceView />;
      case "calendar":
        return <CalendarView />;
      case "notifications":
        return <NotificationsView />;
      case "ai-analyst":
        return <AIAnalystView />;
      case "settings":
        return <SettingsView />;
      default:
        return <DashboardView onNavigate={setCurrentTab} />;
    }
  };

  return (
    <div className="min-h-screen bg-terminal-bg flex">
      {/* Persistent Left Sidebar */}
      <Sidebar
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        unreadCount={unreadCount}
      />

      {/* Main Content Area */}
      <div className="flex-1 ml-64 flex flex-col min-w-0">
        {/* Top Status Bar */}
        <TopStatusBar
          onSelectTab={setCurrentTab}
          unreadCount={unreadCount}
        />

        {/* Viewport Container */}
        <main className="flex-1 pt-20 p-6 lg:p-8 max-w-[1720px] mx-auto w-full overflow-y-auto">
          {renderContent()}
        </main>
      </div>
    </div>
  );
}

