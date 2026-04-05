import { AnimatePresence } from 'motion/react';
import { ResourceBar } from '../components/ResourceBar';
import { OfficerPanel, OfficerDetailModal } from '../components/OfficerPanel';
import { PalaceStage } from '../components/PalaceStage';
import { TaskPanel } from '../components/TaskPanel';
import { EdictInput } from '../components/EdictInput';
import { QuickActionsBar } from '../components/QuickActionsBar';
import { TaskFlowModal } from '../components/TaskFlowModal';
import { EventModal } from '../components/EventModal';
import { NotificationToast } from '../components/NotificationToast';
import { BuildingsModal } from '../components/BuildingsModal';
import { MemorialModal } from '../components/MemorialModal';
import { EncyclopediaModal } from '../components/EncyclopediaModal';
import { GovernanceReplayModal } from '../components/GovernanceReplayModal';
import { ChapterUnlockModal } from '../components/ChapterUnlockModal';
import { useGame } from '../context/GameContext';

export function MainPage() {
  const { selectedOfficial, chapter } = useGame();

  return (
    <div
      className="flex flex-col h-screen overflow-hidden select-none"
      style={{
        background: '#080210',
        fontFamily: '"Noto Serif SC", "SimSun", "STSong", serif',
        color: '#f5e6c8',
      }}
    >
      {/* Scanline overlay */}
      <div
        className="pointer-events-none fixed inset-0 z-10"
        style={{
          backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.02) 2px, rgba(0,0,0,0.02) 4px)',
          mixBlendMode: 'overlay',
        }}
      />

      {/* Top Resource Bar */}
      <ResourceBar />

      {/* Main content area */}
      <div className="flex flex-1 overflow-hidden relative">
        {/* Left officer panel */}
        <OfficerPanel />

        {/* Officer detail popup */}
        <AnimatePresence>
          {selectedOfficial && <OfficerDetailModal />}
        </AnimatePresence>

        {/* Center stage */}
        <PalaceStage />

        {/* Right task panel */}
        <TaskPanel />
      </div>

      {/* Bottom area */}
      <EdictInput />
      <QuickActionsBar />

      {/* Core Modals */}
      <TaskFlowModal />
      <EventModal />
      <BuildingsModal />
      <MemorialModal />
      <EncyclopediaModal />

      {/* New Feature Modals */}
      <GovernanceReplayModal />
      <ChapterUnlockModal targetChapter={chapter + 1} />

      {/* Notifications */}
      <NotificationToast />
    </div>
  );
}