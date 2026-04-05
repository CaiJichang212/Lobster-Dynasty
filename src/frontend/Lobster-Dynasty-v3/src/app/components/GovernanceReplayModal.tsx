import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useGame } from '../context/GameContext';
import { MemorialRecord } from '../context/GameContext';
import { GRADE_COLORS, generateReplaySteps, ReplayStep } from '../data/gameData';

const PHASE_ICONS: Record<string, string> = {
  '下旨': '📜',
  '规划': '🗺️',
  '审议': '🔍',
  '执行': '⚡',
  '结算': '🏆',
};

const PHASE_COLORS: Record<string, string> = {
  '下旨': '#d4a017',
  '规划': '#1abc9c',
  '审议': '#9b59b6',
  '执行': '#e74c3c',
  '结算': '#f0c040',
};

const TYPE_COLORS: Record<string, string> = {
  info:     'rgba(52,152,219,0.15)',
  success:  'rgba(46,204,113,0.15)',
  warning:  'rgba(231,76,60,0.15)',
  decision: 'rgba(212,160,23,0.15)',
};

const TYPE_BORDER: Record<string, string> = {
  info:     'rgba(52,152,219,0.3)',
  success:  'rgba(46,204,113,0.3)',
  warning:  'rgba(231,76,60,0.3)',
  decision: 'rgba(212,160,23,0.3)',
};

function StepCard({ step }: { step: ReplayStep }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -24 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      className="flex gap-3 items-start"
    >
      {/* Timeline dot + line */}
      <div className="flex flex-col items-center flex-shrink-0" style={{ width: 32 }}>
        <div
          className="flex items-center justify-center rounded-full"
          style={{
            width: 32, height: 32,
            background: `${PHASE_COLORS[step.phase] ?? '#888'}22`,
            border: `2px solid ${PHASE_COLORS[step.phase] ?? '#888'}88`,
            fontSize: 14,
            flexShrink: 0,
          }}
        >
          {PHASE_ICONS[step.phase]}
        </div>
        <div style={{ width: 2, flex: 1, background: 'rgba(255,255,255,0.06)', minHeight: 12 }} />
      </div>

      {/* Content */}
      <div
        className="flex-1 rounded-xl p-3 mb-2"
        style={{
          background: TYPE_COLORS[step.type],
          border: `1px solid ${TYPE_BORDER[step.type]}`,
        }}
      >
        <div className="flex items-center gap-2 mb-1">
          <span
            className="px-1.5 py-0.5 rounded text-xs"
            style={{
              background: `${PHASE_COLORS[step.phase]}22`,
              color: PHASE_COLORS[step.phase],
              border: `1px solid ${PHASE_COLORS[step.phase]}44`,
            }}
          >
            {step.phase}
          </span>
          <span style={{ color: '#d4a017', fontSize: 11, fontWeight: 600 }}>{step.actor}</span>
          <span style={{ color: 'rgba(245,230,200,0.4)', fontSize: 10 }}>· {step.action}</span>
        </div>
        <p style={{ color: 'rgba(245,230,200,0.75)', fontSize: 11, margin: 0, lineHeight: 1.7 }}>
          {step.detail}
        </p>
      </div>
    </motion.div>
  );
}

interface ReplayListViewProps {
  memorials: MemorialRecord[];
  onReplay: (m: MemorialRecord) => void;
}

function ReplayListView({ memorials, onReplay }: ReplayListViewProps) {
  if (memorials.length === 0) {
    return (
      <div className="py-16 flex flex-col items-center gap-3">
        <div style={{ fontSize: 40 }}>🔄</div>
        <div style={{ color: 'rgba(245,230,200,0.4)', fontSize: 13 }}>暂无可回放的政务记录</div>
        <div style={{ color: 'rgba(245,230,200,0.2)', fontSize: 11 }}>完成政务后将在此留存回放档案</div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {memorials.map((m, i) => (
        <motion.div
          key={m.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.04 }}
          className="flex items-center gap-3 p-3 rounded-xl"
          style={{
            background: 'rgba(0,0,0,0.35)',
            border: `1px solid ${GRADE_COLORS[m.grade]}33`,
          }}
        >
          {/* Grade badge */}
          <div
            className="flex items-center justify-center rounded-lg flex-shrink-0"
            style={{
              width: 42, height: 42,
              background: `${GRADE_COLORS[m.grade]}18`,
              border: `2px solid ${GRADE_COLORS[m.grade]}66`,
            }}
          >
            <span style={{ color: GRADE_COLORS[m.grade], fontSize: 20, fontWeight: 900 }}>{m.grade}</span>
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div style={{ color: '#f5e6c8', fontSize: 13, fontWeight: 600 }}>{m.taskTitle}</div>
            <div style={{ color: 'rgba(245,230,200,0.35)', fontSize: 10, marginTop: 2 }}>
              {m.timestamp} · 评分 {m.score}分 · +{m.goldChange}💰 +{m.prestigeChange}⭐
            </div>
          </div>

          {/* Replay button */}
          <motion.button
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onReplay(m)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg"
            style={{
              background: 'rgba(230,126,34,0.15)',
              border: '1px solid rgba(230,126,34,0.35)',
              color: '#e67e22',
              fontSize: 11,
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            <span>▶</span>
            <span>回放</span>
          </motion.button>
        </motion.div>
      ))}
    </div>
  );
}

interface ReplayPlaybackProps {
  memorial: MemorialRecord;
  onBack: () => void;
}

function ReplayPlayback({ memorial, onBack }: ReplayPlaybackProps) {
  const allSteps = generateReplaySteps(memorial.taskTitle, memorial.grade, memorial.score);
  const [visibleCount, setVisibleCount] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const scheduleNext = (count: number, spd: number) => {
    if (count >= allSteps.length) { setPlaying(false); return; }
    const prevDelay = allSteps[count - 1]?.delay ?? 0;
    const delay = (allSteps[count].delay - prevDelay) / spd;
    timerRef.current = setTimeout(() => {
      setVisibleCount(c => c + 1);
      scheduleNext(count + 1, spd);
    }, Math.max(300, delay));
  };

  useEffect(() => {
    setVisibleCount(0);
    setPlaying(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setVisibleCount(1);
      scheduleNext(1, speed);
    }, 400);
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [memorial.id]);

  const handleSpeed = (s: number) => {
    setSpeed(s);
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      scheduleNext(visibleCount, s);
    }
  };

  const handleSkipAll = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setVisibleCount(allSteps.length);
    setPlaying(false);
  };

  const handleRestart = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setVisibleCount(0);
    setPlaying(true);
    timerRef.current = setTimeout(() => {
      setVisibleCount(1);
      scheduleNext(1, speed);
    }, 400);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Playback header */}
      <div
        className="px-4 py-3 flex items-center gap-3"
        style={{ borderBottom: '1px solid rgba(212,160,23,0.15)' }}
      >
        <button
          onClick={onBack}
          className="flex items-center gap-1 px-2 py-1 rounded-lg"
          style={{ background: 'rgba(255,255,255,0.05)', color: 'rgba(245,230,200,0.5)', border: '1px solid rgba(255,255,255,0.08)', fontSize: 12, cursor: 'pointer' }}
        >
          ← 返回
        </button>
        <div className="flex-1 min-w-0">
          <div style={{ color: '#f5e6c8', fontSize: 13, fontWeight: 600 }}>
            {memorial.taskTitle}
          </div>
          <div style={{ color: 'rgba(245,230,200,0.35)', fontSize: 10 }}>
            政务回放 · 评级 <span style={{ color: GRADE_COLORS[memorial.grade] }}>{memorial.grade}</span> · {memorial.score}分
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2">
          {[1, 2, 3].map(s => (
            <button
              key={s}
              onClick={() => handleSpeed(s)}
              className="rounded px-2 py-0.5"
              style={{
                background: speed === s ? 'rgba(212,160,23,0.2)' : 'rgba(255,255,255,0.04)',
                border: `1px solid ${speed === s ? 'rgba(212,160,23,0.5)' : 'rgba(255,255,255,0.08)'}`,
                color: speed === s ? '#d4a017' : 'rgba(245,230,200,0.4)',
                fontSize: 10,
                cursor: 'pointer',
              }}
            >
              {s}x
            </button>
          ))}
          <button
            onClick={playing ? handleSkipAll : handleRestart}
            className="rounded-lg px-2.5 py-1"
            style={{
              background: 'rgba(230,126,34,0.15)',
              border: '1px solid rgba(230,126,34,0.3)',
              color: '#e67e22',
              fontSize: 10,
              cursor: 'pointer',
            }}
          >
            {playing ? '跳过' : '重播'}
          </button>
        </div>
      </div>

      {/* Progress bar */}
      <div style={{ height: 3, background: 'rgba(255,255,255,0.04)' }}>
        <motion.div
          style={{ height: '100%', background: 'linear-gradient(to right, #d4a017, #f0c040)' }}
          animate={{ width: `${(visibleCount / allSteps.length) * 100}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>

      {/* Steps */}
      <div
        className="flex-1 overflow-y-auto p-4"
        style={{ scrollbarWidth: 'thin', scrollbarColor: 'rgba(212,160,23,0.2) transparent' }}
      >
        <AnimatePresence>
          {allSteps.slice(0, visibleCount).map((step, i) => (
            <StepCard key={i} step={step} />
          ))}
        </AnimatePresence>

        {/* Final result card */}
        {visibleCount >= allSteps.length && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3, type: 'spring', stiffness: 280 }}
            className="mt-2 p-4 rounded-xl text-center"
            style={{
              background: `${GRADE_COLORS[memorial.grade]}10`,
              border: `2px solid ${GRADE_COLORS[memorial.grade]}55`,
              boxShadow: `0 0 24px ${GRADE_COLORS[memorial.grade]}20`,
            }}
          >
            <div style={{ fontSize: 40, fontWeight: 900, color: GRADE_COLORS[memorial.grade], lineHeight: 1 }}>
              {memorial.grade}
            </div>
            <div style={{ color: 'rgba(245,230,200,0.6)', fontSize: 11, marginTop: 6 }}>
              综合评分 <span style={{ color: GRADE_COLORS[memorial.grade], fontWeight: 700 }}>{memorial.score}</span> 分 ·
              获得 <span style={{ color: '#f0c040' }}>+{memorial.goldChange}💰</span> ·
              威望 <span style={{ color: '#9b59b6' }}>+{memorial.prestigeChange}⭐</span>
            </div>
            <p style={{ color: 'rgba(245,230,200,0.5)', fontSize: 10, margin: '8px 0 0', lineHeight: 1.6 }}>
              {memorial.summary}
            </p>
          </motion.div>
        )}
      </div>
    </div>
  );
}

export function GovernanceReplayModal() {
  const { showReplay, closeReplay, replayMemorial, memorials } = useGame();
  const [selected, setSelected] = useState<MemorialRecord | null>(null);

  useEffect(() => {
    if (replayMemorial) setSelected(replayMemorial);
  }, [replayMemorial]);

  if (!showReplay) return null;

  const handleClose = () => {
    setSelected(null);
    closeReplay();
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center"
        style={{ background: 'rgba(0,0,0,0.82)', backdropFilter: 'blur(5px)' }}
        onClick={e => { if (e.target === e.currentTarget) handleClose(); }}
      >
        <motion.div
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.9, y: 20 }}
          transition={{ type: 'spring', stiffness: 280, damping: 24 }}
          className="relative rounded-2xl overflow-hidden flex flex-col"
          style={{
            width: 560,
            maxHeight: '86vh',
            background: 'linear-gradient(135deg, rgba(10,5,18,0.99), rgba(16,7,26,0.99))',
            border: '1px solid rgba(230,126,34,0.35)',
            boxShadow: '0 24px 80px rgba(0,0,0,0.9), 0 0 40px rgba(230,126,34,0.08)',
          }}
        >
          {/* Top border */}
          <div style={{ height: 3, background: 'linear-gradient(to right, transparent, #e67e22, #f39c12, #e67e22, transparent)', flexShrink: 0 }} />

          {/* Header */}
          {!selected && (
            <div
              className="px-5 py-4 flex items-center justify-between"
              style={{ borderBottom: '1px solid rgba(230,126,34,0.18)', flexShrink: 0 }}
            >
              <div className="flex items-center gap-3">
                <span style={{ fontSize: 20 }}>🔄</span>
                <div>
                  <h2 style={{ color: '#f5e6c8', margin: 0, fontSize: 16 }}>政务回放</h2>
                  <div style={{ color: 'rgba(245,230,200,0.4)', fontSize: 11, marginTop: 2 }}>
                    共 {memorials.length} 份档案 · 选择回放
                  </div>
                </div>
              </div>
              <button
                onClick={handleClose}
                className="flex items-center justify-center rounded-lg"
                style={{ width: 32, height: 32, background: 'rgba(255,255,255,0.05)', color: 'rgba(245,230,200,0.5)', border: '1px solid rgba(255,255,255,0.1)', fontSize: 14, cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>
          )}

          {/* Content */}
          <div
            className="flex-1 overflow-y-auto"
            style={{ scrollbarWidth: 'thin', scrollbarColor: 'rgba(230,126,34,0.2) transparent', minHeight: 0 }}
          >
            {selected ? (
              <ReplayPlayback
                memorial={selected}
                onBack={() => setSelected(null)}
              />
            ) : (
              <div className="p-4">
                <ReplayListView
                  memorials={memorials}
                  onReplay={m => setSelected(m)}
                />
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}