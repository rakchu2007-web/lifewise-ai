import { useState } from "react";
import { AppShell } from "./components/AppShell";
import { DashboardView } from "./components/DashboardView";
import { LanguageSelector } from "./components/LanguageSelector";
import { NeonBackground } from "./components/NeonBackground";
import { OpportunityFinderView } from "./components/OpportunityFinderView";
import { ProgressTrackerView } from "./components/ProgressTrackerView";
import { RoadmapView } from "./components/RoadmapView";
import { VoiceAssistantView } from "./components/VoiceAssistantView";
import { useJourneyStore } from "./hooks/useJourneyStore";
import type { AppSection, LanguageCode } from "./types/journey";

export default function App() {
  const {
    state,
    completedStepsCount,
    totalStepsCount,
    completionPercent,
    checklist,
    completedChecklistCount,
    selectLanguage,
    reopenLanguageScreen,
    loadSampleJourney,
    startFreshJourney,
    appendMessage,
    mergeProfile,
    setRoadmap,
    approveRoadmap,
    updateStepStatus,
    applyRerouteProposal,
    toggleChecklistItem,
    addReminder,
    toggleReminder,
    deleteReminder,
  } = useJourneyStore();

  const [activeSection, setActiveSection] = useState<AppSection>("assistant");
  const [pendingRerouteStepId, setPendingRerouteStepId] = useState<string | null>(
    null
  );

  const handleLanguageChosen = (lang: LanguageCode) => {
    selectLanguage(lang);
    setActiveSection("assistant");
  };

  const handleLoadSample = (sampleId: string) => {
    loadSampleJourney(sampleId);
    setActiveSection("dashboard");
  };

  const handleStartFresh = () => {
    startFreshJourney(state.language);
    setActiveSection("assistant");
  };

  const handleJumpToReroute = (stepId: string) => {
    setPendingRerouteStepId(stepId);
    setActiveSection("roadmap");
  };

  return (
    <>
      <NeonBackground />
      {!state.hasSelectedLanguage ? (
        <LanguageSelector
          currentLanguage={state.language}
          onSelectLanguage={handleLanguageChosen}
          onLoadSample={handleLoadSample}
        />
      ) : (
        <AppShell
          activeSection={activeSection}
          onNavigate={setActiveSection}
          language={state.language}
          onChangeLanguage={reopenLanguageScreen}
          completionPercent={completionPercent}
          hasRoadmap={Boolean(state.roadmap)}
        >
          {activeSection === "dashboard" && (
            <DashboardView
              state={state}
              completedStepsCount={completedStepsCount}
              totalStepsCount={totalStepsCount}
              completionPercent={completionPercent}
              completedChecklistCount={completedChecklistCount}
              totalChecklistCount={checklist.length}
              onNavigate={setActiveSection}
              onLoadSample={handleLoadSample}
              onStartFresh={handleStartFresh}
            />
          )}

          {activeSection === "assistant" && (
            <VoiceAssistantView
              state={state}
              onAppendMessage={appendMessage}
              onMergeProfile={mergeProfile}
              onRoadmapGenerated={(rm) => {
                setRoadmap(rm);
              }}
              onNavigate={setActiveSection}
              onJumpToRerouteStep={handleJumpToReroute}
            />
          )}

          {activeSection === "roadmap" && (
            <RoadmapView
              state={state}
              completedStepsCount={completedStepsCount}
              totalStepsCount={totalStepsCount}
              completionPercent={completionPercent}
              initialRerouteStepId={pendingRerouteStepId}
              onClearInitialRerouteStep={() => setPendingRerouteStepId(null)}
              onApproveRoadmap={approveRoadmap}
              onUpdateStepStatus={updateStepStatus}
              onApplyReroute={applyRerouteProposal}
              onAddReminder={addReminder}
              onNavigate={setActiveSection}
              onLoadSample={handleLoadSample}
            />
          )}

          {activeSection === "opportunities" && (
            <OpportunityFinderView
              state={state}
              onToggleChecklistItem={toggleChecklistItem}
            />
          )}

          {activeSection === "progress" && (
            <ProgressTrackerView
              state={state}
              completedStepsCount={completedStepsCount}
              totalStepsCount={totalStepsCount}
              completionPercent={completionPercent}
              completedChecklistCount={completedChecklistCount}
              totalChecklistCount={checklist.length}
              onAddReminder={addReminder}
              onToggleReminder={toggleReminder}
              onDeleteReminder={deleteReminder}
              onResetJourney={handleStartFresh}
              onNavigate={setActiveSection}
            />
          )}
        </AppShell>
      )}
    </>
  );
}
