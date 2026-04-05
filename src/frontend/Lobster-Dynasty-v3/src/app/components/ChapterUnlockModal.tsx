import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useGame } from '../context/GameContext';
import { CHAPTER_CONFIGS, CHAPTER2_OFFICIALS, CHAPTER3_OFFICIALS, Official } from '../data/gameData';

const BUILDING_INFO: Record<string, { icon: string; name: string; effect: string }> = {
  gongzaosi: { icon: '🔧', name: '工造司', effect: '工程类任务质量 +8%' },
  jinyisuo: { icon: '🕵️', name: '锦衣所', effect: '危机预警概率 +15%' },
  sitianjian: { icon: '🔭', name: '司天监', effect: '事件预知概率 +20%' },
  shiboxi: { icon: '⚓', name: '市舶司', effect: '贸易收益 +15%' },
  neige: { icon: '🏛️', name: '内阁', effect: '自动化规则解锁' },
};

interface ChapterUnlockModalProps {
  targetChapter?: number;
}

export function ChapterUnlockModal({ targetChapter = 2 }: ChapterUnlockModalProps) {
  const { showChapterUnlock, advanceChapter, setShowChapterUnlock, chapter } = useGame();
  const [stage, setStage] = useState(0);
  const [officialRevealIdx, setOfficialRevealIdx] = useState(-1);
  const [buildingRevealIdx, setBuildingRevealIdx] = useState(-1);
  const [showFinal, setShowFinal] = useState(false);

  const chapterConfig = CHAPTER_CONFIGS.find(c => c.id === targetChapter);
  const officials: Official[] = targetChapter === 2 ? CHAPTER2_OFFICIALS : targetChapter === 3 ? CHAPTER3_OFFICIALS : [];
  const buildings = chapterConfig?.unlocks.buildings.map(id => BUILDING_INFO[id]).filter(Boolean) || [];
  const narrative = chapterConfig?.narrative || [];

  useEffect(() => {
    if (!showChapterUnlock) {
      setStage(0);
      setOfficialRevealIdx(-1);
      setBuildingRevealIdx(-1);
      setShowFinal(false);
      return;
    }

    const timers: ReturnType<typeof setTimeout>[] = [];
    
    // Stage progression
    narrative.forEach((_, i) => {
      timers.push(setTimeout(() => setStage(i), i * 900));
    });

    // Reveal officials one by one
    officials.forEach((_, i) => {
      timers.push(setTimeout(() => setOfficialRevealIdx(i), 1800 + i * 400));
    });

    // Reveal buildings
    buildings.forEach((_, i) => {
      timers.push(setTimeout(() => setBuildingRevealIdx(i), 1800 + officials.length * 400 + i * 500));
    });

    // Show final confirm
    timers.push(setTimeout(() => setShowFinal(true), 1800 + officials.length * 400 + buildings.length * 500 + 600));

    return () => timers.forEach(clearTimeout);
  }, [showChapterUnlock, narrative, officials.length, buildings.length]);

  if (!showChapterUnlock || !chapterConfig) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[60] flex items-center justify-center overflow-hidden"
        style={{ background: 'rgba(0,0,0,0.92)' }}
      >
        {/* Animated background particles */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {Array.from({ length: 24 }).map((_, i) => (
            <motion.div
              key={i}
              className="absolute rounded-full"
              style={{
                width: 4 + (i % 4) * 2,
                height: 4 + (i % 4) * 2,
                background: i % 3 === 0 ? '#d4a017' : i % 3 === 1 ? '#9b59b6' : '#1abc9c',
                left: `${(i * 37 + 10) % 95}%`,
                top: `${(i * 59 + 5) % 90}%`,
                opacity: 0.3,
              }}
              animate={{ y: [-20, 20, -20], opacity: [0.2, 0.5, 0.2] }}
              transition={{ duration: 3 + (i % 3), repeat: Infinity, delay: i * 0.2 }}
            />
          ))}
        </div>

        <motion.div
          initial={{ scale: 0.85, y: 30 }}
          animate={{ scale: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 220, damping: 20 }}
          className="relative rounded-2xl overflow-hidden flex flex-col"
          style={{
            width: 660,
            maxHeight: '92vh',
            background: 'linear-gradient(160deg, rgba(10,4,20,0.99) 0%, rgba(22,10,40,0.99) 50%, rgba(10,4,20,0.99) 100%)',
            border: '1px solid rgba(212,160,23,0.5)',
            boxShadow: '0 0 80px rgba(212,160,23,0.15), 0 24px 100px rgba(0,0,0,0.95)',
          }}
        >
          {/* Top ornate border */}
          <div style={{ height: 4, background: 'linear-gradient(to right, transparent, #9b59b6, #d4a017, #f0c040, #d4a017, #9b59b6, transparent)', flexShrink: 0 }} />

          <div
            className="overflow-y-auto flex-1"
            style={{ scrollbarWidth: 'thin', scrollbarColor: 'rgba(212,160,23,0.2) transparent' }}
          >
            <div className="p-7">
              {/* Chapter announcement */}
              <div className="text-center mb-8">
                <motion.div
                  initial={{ scale: 0, rotate: -10 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 16, delay: 0.2 }}
                  style={{ fontSize: 56 }}
                >
                  {targetChapter === 5 ? '⚔️' : targetChapter === 4 ? '📜' : targetChapter === 3 ? '🏰' : '🏯'}
                </motion.div>
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                  style={{
                    color: '#f0c040',
                    fontSize: 11,
                    letterSpacing: 6,
                    marginTop: 12,
                    marginBottom: 6,
                    opacity: 0.7,
                  }}
                >
                  ▸ 诏曰 ◂
                </motion.div>
                <motion.h1
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.7, type: 'spring' }}
                  style={{
                    color: '#f5e6c8',
                    fontSize: 26,
                    fontWeight: 900,
                    margin: 0,
                    letterSpacing: 4,
                    textShadow: '0 0 30px rgba(212,160,23,0.4)',
                  }}
                >
                  第{targetChapter}章 · {chapterConfig.title}
                </motion.h1>
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1.1 }}
                  style={{ color: 'rgba(245,230,200,0.45)', fontSize: 12, marginTop: 8, letterSpacing: 1 }}
                >
                  {chapterConfig.subtitle} · {chapterConfig.description.slice(0, 30)}...
                </motion.p>
              </div>

              {/* Stage progress */}
              <div className="mb-6 space-y-2">
                {narrative.map((s, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: stage >= i ? 1 : 0, x: stage >= i ? 0 : -20 }}
                    transition={{ duration: 0.4 }}
                    className="flex items-center gap-3"
                  >
                    <div
                      className="flex items-center justify-center rounded-full flex-shrink-0"
                      style={{
                        width: 22, height: 22,
                        background: stage > i ? '#d4a017' : stage === i ? 'rgba(212,160,23,0.2)' : 'transparent',
                        border: `2px solid ${stage >= i ? '#d4a017' : 'rgba(255,255,255,0.1)'}`,
                        fontSize: 10, fontWeight: 700,
                        color: stage > i ? '#000' : stage === i ? '#d4a017' : 'transparent',
                      }}
                    >
                      {stage > i ? '✓' : i + 1}
                    </div>
                    <span
                      style={{
                        color: stage === i ? '#f5e6c8' : stage > i ? 'rgba(245,230,200,0.45)' : 'rgba(245,230,200,0.2)',
                        fontSize: 12,
                        fontWeight: stage === i ? 600 : 400,
                      }}
                    >
                      {s}
                    </span>
                    {stage === i && (
                      <motion.div
                        animate={{ opacity: [1, 0.3, 1] }}
                        transition={{ repeat: Infinity, duration: 1 }}
                        style={{ width: 6, height: 6, borderRadius: '50%', background: '#d4a017', flexShrink: 0 }}
                      />
                    )}
                  </motion.div>
                ))}
              </div>

              {/* New officials */}
              {officials.length > 0 && (
                <div className="mb-5">
                  <div
                    style={{ color: '#d4a017', fontSize: 11, fontWeight: 700, letterSpacing: 3, marginBottom: 12 }}
                  >
                    ▸ 新官入朝
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {officials.map((o, i) => (
                      <AnimatePresence key={o.id}>
                        {officialRevealIdx >= i && (
                          <motion.div
                            initial={{ opacity: 0, scale: 0.8, y: 12 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            transition={{ type: 'spring', stiffness: 280, damping: 20 }}
                            className="flex items-center gap-2.5 p-2.5 rounded-xl"
                            style={{
                              background: `${o.color}10`,
                              border: `1px solid ${o.color}44`,
                              boxShadow: `0 0 12px ${o.color}15`,
                            }}
                          >
                            <div
                              className="flex items-center justify-center rounded-lg flex-shrink-0"
                              style={{
                                width: 36, height: 36,
                                background: `${o.color}22`,
                                border: `1px solid ${o.color}55`,
                                fontSize: 18,
                              }}
                            >
                              {o.avatar}
                            </div>
                            <div>
                              <div className="flex items-center gap-1.5">
                                <span style={{ color: '#f5e6c8', fontSize: 13, fontWeight: 600 }}>{o.name}</span>
                                <span
                                  style={{
                                    color: o.color, fontSize: 9, background: `${o.color}20`,
                                    padding: '1px 4px', borderRadius: 3,
                                    border: `1px solid ${o.color}33`,
                                  }}
                                >
                                  新
                                </span>
                              </div>
                              <div style={{ color: 'rgba(245,230,200,0.45)', fontSize: 10 }}>
                                {o.title} · {o.dept}
                              </div>
                              <div style={{ color: 'rgba(245,230,200,0.3)', fontSize: 9, marginTop: 1 }}>
                                {o.personality}
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    ))}
                  </div>
                </div>
              )}

              {/* New buildings */}
              {buildings.length > 0 && (
                <div className="mb-6">
                  <div
                    style={{ color: '#3498db', fontSize: 11, fontWeight: 700, letterSpacing: 3, marginBottom: 12 }}
                  >
                    ▸ 新建筑落成
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {buildings.map((b, i) => (
                      <AnimatePresence key={b.name}>
                        {buildingRevealIdx >= i && (
                          <motion.div
                            initial={{ opacity: 0, scale: 0.8, y: 12 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            transition={{ type: 'spring', stiffness: 280, damping: 20 }}
                            className="flex items-center gap-3 p-3 rounded-xl"
                            style={{
                              background: 'rgba(52,152,219,0.1)',
                              border: '1px solid rgba(52,152,219,0.35)',
                            }}
                          >
                            <span style={{ fontSize: 26 }}>{b.icon}</span>
                            <div>
                              <div style={{ color: '#f5e6c8', fontSize: 12, fontWeight: 600 }}>{b.name}</div>
                              <div style={{ color: 'rgba(52,152,219,0.8)', fontSize: 10, marginTop: 2 }}>
                                {b.effect}
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    ))}
                  </div>
                </div>
              )}

              {/* New features */}
              {chapterConfig.unlocks.features.length > 0 && (
                <div className="mb-6">
                  <div
                    style={{ color: '#9b59b6', fontSize: 11, fontWeight: 700, letterSpacing: 3, marginBottom: 12 }}
                  >
                    ▸ 新功能解锁
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {chapterConfig.unlocks.features.map((feature, i) => (
                      <motion.div
                        key={feature}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.5 + i * 0.1 }}
                        className="px-3 py-1.5 rounded-lg"
                        style={{
                          background: 'rgba(155,89,182,0.15)',
                          border: '1px solid rgba(155,89,182,0.4)',
                          color: '#f5e6c8',
                          fontSize: 11,
                        }}
                      >
                        {feature === 'basic_task_flow' && '📋 基础任务流程'}
                        {feature === 'multi_dept_collab' && '🤝 多部门协作'}
                        {feature === 'resource_pressure' && '⚖️ 资源压力系统'}
                        {feature === 'faction_system' && '⚔️ 派系系统'}
                        {feature === 'official_relations' && '👥 官员关系网'}
                        {feature === 'automation_rules' && '🤖 自动化规则'}
                        {feature === 'high_risk_events' && '⚠️ 高风险事件'}
                        {feature === 'decision_branches' && '🔀 决策分支'}
                        {feature === 'route_branches' && '🛤️ 路线分支'}
                        {feature === 'multiple_endings' && '🎭 多结局系统'}
                        {feature === 'final_challenges' && '🏆 最终挑战'}
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}

              {/* Confirm button */}
              <AnimatePresence>
                {showFinal && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ type: 'spring', stiffness: 260 }}
                    className="text-center"
                  >
                    <div
                      style={{
                        color: 'rgba(245,230,200,0.4)',
                        fontSize: 11,
                        marginBottom: 16,
                        padding: '12px 20px',
                        background: 'rgba(212,160,23,0.06)',
                        borderRadius: 10,
                        border: '1px solid rgba(212,160,23,0.15)',
                        lineHeight: 1.8,
                      }}
                    >
                      {targetChapter === 5 
                        ? '王朝走到了十字路口，皇帝必须做出最终抉择。集权、共治、还是放权？'
                        : targetChapter === 4
                        ? '朝廷派系矛盾日益尖锐，改革派与保守派针锋相对。内阁制度开始酝酿...'
                        : '朝纲初立，百废俱兴。新官入朝，请陛下善加调度，引领龙虾王朝走向鼎盛！'}
                    </div>
                    <motion.button
                      whileHover={{ scale: 1.03, boxShadow: '0 0 24px rgba(212,160,23,0.4)' }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => advanceChapter(targetChapter)}
                      className="px-10 py-3 rounded-xl"
                      style={{
                        background: 'linear-gradient(135deg, #b8860b, #d4a017, #f0c040)',
                        color: '#1a0a00',
                        fontSize: 15,
                        fontWeight: 900,
                        letterSpacing: 3,
                        border: 'none',
                        cursor: 'pointer',
                        boxShadow: '0 4px 20px rgba(212,160,23,0.3)',
                      }}
                    >
                      {targetChapter === 5 ? '开启最终篇章' : targetChapter === 4 ? '推行改革' : '朕已知晓，开始新篇章'}
                    </motion.button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Bottom border */}
          <div style={{ height: 4, background: 'linear-gradient(to right, transparent, #9b59b6, #d4a017, #f0c040, #d4a017, #9b59b6, transparent)', flexShrink: 0 }} />
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
