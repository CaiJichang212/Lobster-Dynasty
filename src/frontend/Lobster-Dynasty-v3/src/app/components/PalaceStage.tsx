import { useGame } from '../context/GameContext';
import { motion, AnimatePresence } from 'motion/react';
import { useState, useEffect } from 'react';

const OFFICIALS_ON_STAGE = [
  { name: '玄墨', role: '中书令', color: '#1abc9c', icon: '🦞', dept: '中书省', pos: 'left' },
  { name: '霜钳', role: '门下侍中', color: '#9b59b6', icon: '🦞', dept: '门下省', pos: 'center' },
  { name: '赤潮', role: '尚书令', color: '#e74c3c', icon: '🦞', dept: '尚书省', pos: 'right' },
];

const PHASE_DESCRIPTIONS: Record<string, { text: string; color: string }> = {
  idle: { text: '朝廷安宁，静待圣旨', color: 'rgba(245,230,200,0.5)' },
  planning: { text: '中书省正在拆解任务方案…', color: '#1abc9c' },
  review: { text: '门下省审议中，请稍候…', color: '#9b59b6' },
  executing: { text: '尚书省已派工，六部协力运转！', color: '#e74c3c' },
  memorial: { text: '奏折已呈，请御览评定', color: '#d4a017' },
};

function Particle({ x, y, color, size = 6 }: { x: number; y: number; color: string; size?: number }) {
  const dx = (Math.random() - 0.5) * 80;
  const dy = -(20 + Math.random() * 60);
  return (
    <motion.div
      className="absolute pointer-events-none rounded-full"
      style={{ left: x, top: y, width: size, height: size, background: color }}
      initial={{ opacity: 1, scale: 1, x: 0, y: 0 }}
      animate={{ opacity: 0, scale: 0.3, x: dx, y: dy }}
      transition={{ duration: 1 + Math.random() * 0.5, ease: 'easeOut' }}
    />
  );
}

function SpeechBubble({ text, color }: { text: string; color: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.8, y: -10 }}
      className="absolute -top-12 left-1/2 rounded-lg px-2 py-1 whitespace-nowrap"
      style={{
        transform: 'translateX(-50%)',
        background: 'rgba(8,2,15,0.9)',
        border: `1px solid ${color}44`,
        color,
        fontSize: 10,
        fontStyle: 'italic',
        maxWidth: 160,
        whiteSpace: 'normal',
        textAlign: 'center',
        zIndex: 10,
      }}
    >
      「{text}」
      <div
        style={{
          position: 'absolute', bottom: -5, left: '50%', transform: 'translateX(-50%) rotate(45deg)',
          width: 8, height: 8, background: 'rgba(8,2,15,0.9)',
          borderRight: `1px solid ${color}44`, borderBottom: `1px solid ${color}44`,
        }}
      />
    </motion.div>
  );
}

// Idle dialogues for officials
const IDLE_DIALOGUES: Record<string, string[]> = {
  玄墨: ['臣以为，此事须先梳理脉络……', '臣已备好方案，请陛下示下', '计划须周全，方可出策'],
  霜钳: ['凡事须三思而后行！', '此事有风险，臣不敢轻易放行', '规矩不能破，否则朝纲何在？'],
  赤潮: ['随时待命，请陛下下旨！', '六部已就位，随时可动！', '时间就是战机！'],
};

function StageCharacter({ name, role, color, icon, busy, phase, delay, dept }: {
  name: string; role: string; color: string; icon: string;
  busy?: boolean; phase: string; delay: number; dept: string;
}) {
  const [showBubble, setShowBubble] = useState(false);
  const [bubbleText, setBubbleText] = useState('');

  useEffect(() => {
    if (phase === 'executing') {
      const t = setTimeout(() => {
        const dialogues = IDLE_DIALOGUES[name] || [];
        setBubbleText(dialogues[Math.floor(Math.random() * dialogues.length)] || '');
        setShowBubble(true);
        setTimeout(() => setShowBubble(false), 3000);
      }, delay * 800);
      return () => clearTimeout(t);
    }
  }, [phase, name, delay]);

  const isActive = (phase === 'planning' && name === '玄墨') ||
    (phase === 'review' && name === '霜钳') ||
    (phase === 'executing' && name === '赤潮');

  return (
    <motion.div
      className="flex flex-col items-center relative"
      initial={{ y: 30, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay, type: 'spring', stiffness: 200 }}
    >
      {/* Speech bubble */}
      <AnimatePresence>
        {showBubble && bubbleText && <SpeechBubble text={bubbleText} color={color} />}
      </AnimatePresence>

      {/* Character body */}
      <motion.div
        animate={
          isActive
            ? { y: [0, -6, 0], scale: [1, 1.05, 1] }
            : busy
            ? { y: [0, -3, 0] }
            : { y: [0, -2, 0] }
        }
        transition={{
          repeat: Infinity,
          duration: isActive ? 0.7 : busy ? 1 : 3,
          ease: 'easeInOut',
        }}
        className="relative"
      >
        {/* Glow ring for active */}
        {isActive && (
          <motion.div
            className="absolute inset-0 rounded-full"
            animate={{ opacity: [0.4, 0.8, 0.4], scale: [1, 1.2, 1] }}
            transition={{ repeat: Infinity, duration: 0.7 }}
            style={{
              background: `radial-gradient(circle, ${color}44, transparent)`,
              zIndex: -1,
              margin: -8,
            }}
          />
        )}

        <div
          className="flex items-center justify-center rounded-full relative"
          style={{
            width: 56,
            height: 56,
            background: `radial-gradient(circle, ${color}33, ${color}08)`,
            border: `2px solid ${isActive ? color : busy ? color + '88' : color + '44'}`,
            fontSize: 28,
            boxShadow: isActive
              ? `0 0 25px ${color}66, 0 0 50px ${color}22`
              : busy
              ? `0 0 15px ${color}44`
              : `0 0 6px ${color}22`,
            transition: 'box-shadow 0.3s ease, border-color 0.3s ease',
          }}
        >
          {icon}
          {(busy || isActive) && (
            <motion.div
              className="absolute -top-1.5 -right-1.5 rounded-full flex items-center justify-center"
              animate={{ scale: [1, 1.3, 1] }}
              transition={{ repeat: Infinity, duration: 0.6 }}
              style={{ width: 16, height: 16, background: isActive ? color : '#e67e22', fontSize: 8 }}
            >
              ⚡
            </motion.div>
          )}
        </div>
      </motion.div>

      {/* Name & role */}
      <div style={{ color: isActive ? '#f5e6c8' : 'rgba(245,230,200,0.7)', fontSize: 11, fontWeight: isActive ? 700 : 500, marginTop: 6 }}>{name}</div>
      <div style={{ color: color, fontSize: 9 }}>{role}</div>

      {/* Dept badge */}
      <div
        className="mt-1 px-2 py-0.5 rounded"
        style={{
          background: isActive ? `${color}22` : 'rgba(255,255,255,0.03)',
          border: `1px solid ${isActive ? color + '44' : 'rgba(255,255,255,0.06)'}`,
          color: isActive ? color : 'rgba(245,230,200,0.25)',
          fontSize: 8,
          transition: 'all 0.3s ease',
        }}
      >
        {dept}
      </div>
    </motion.div>
  );
}

export function PalaceStage() {
  const { activeTask, officials, completedTaskCount, resources } = useGame();
  const phase = activeTask?.phase || 'idle';
  const [particles, setParticles] = useState<{ id: number; x: number; y: number; color: string; size: number }[]>([]);
  const [particleId, setParticleId] = useState(0);
  const [announcement, setAnnouncement] = useState('');
  const [showShakeEffect, setShowShakeEffect] = useState(false);

  // Crisis shake effect
  useEffect(() => {
    if (resources.stability < 45) {
      const interval = setInterval(() => {
        setShowShakeEffect(true);
        setTimeout(() => setShowShakeEffect(false), 400);
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [resources.stability]);

  // Spawn particles on task completion
  useEffect(() => {
    if (phase === 'memorial') {
      const colors = ['#d4a017', '#f0c040', '#ffd700', '#ff6b35', '#ff9f43', '#fff'];
      const newParticles = Array.from({ length: 18 }, (_, i) => ({
        id: particleId + i,
        x: 80 + Math.random() * 340,
        y: 60 + Math.random() * 180,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: 4 + Math.floor(Math.random() * 6),
      }));
      setParticles(newParticles);
      setParticleId(p => p + 18);
      setTimeout(() => setParticles([]), 2000);
    }
  }, [phase]);

  // Rotating announcements
  const announcements = [
    '朝政清明，百废待兴',
    '圣恩浩荡，惠及四方',
    '皇威远播，威震八方',
    `已完成政务 ${completedTaskCount} 件`,
    `国库金：${resources.gold} · 威望：${resources.prestige}`,
    `稳定度 ${resources.stability}/100 · ${resources.stability > 65 ? '朝纲稳固' : resources.stability > 45 ? '局势微妙' : '危机四伏！'}`,
  ];

  useEffect(() => {
    const idx = Math.floor(Date.now() / 8000) % announcements.length;
    setAnnouncement(announcements[idx]);
    const interval = setInterval(() => {
      setAnnouncement(prev => {
        const i = announcements.indexOf(prev);
        return announcements[(i + 1) % announcements.length];
      });
    }, 8000);
    return () => clearInterval(interval);
  }, [completedTaskCount, resources.gold, resources.prestige, resources.stability]);

  const isCrisis = resources.stability < 45;
  const isBusy = phase === 'executing';
  const isMemorial = phase === 'memorial';
  const phaseInfo = PHASE_DESCRIPTIONS[phase] || PHASE_DESCRIPTIONS.idle;

  return (
    <motion.div
      className="flex-1 flex flex-col relative overflow-hidden"
      animate={showShakeEffect ? { x: [-3, 3, -2, 2, 0] } : { x: 0 }}
      transition={{ duration: 0.3 }}
      style={{
        background: isCrisis
          ? 'radial-gradient(ellipse at center, rgba(80,8,8,0.7) 0%, rgba(8,2,15,1) 65%)'
          : isBusy
          ? 'radial-gradient(ellipse at center, rgba(18,6,38,0.9) 0%, rgba(8,2,15,1) 65%)'
          : isMemorial
          ? 'radial-gradient(ellipse at center, rgba(20,14,4,0.8) 0%, rgba(8,2,15,1) 65%)'
          : 'radial-gradient(ellipse at center, rgba(12,4,28,0.7) 0%, rgba(8,2,15,1) 70%)',
      }}
    >
      {/* Crisis edge glow */}
      {isCrisis && (
        <motion.div
          className="absolute inset-0 pointer-events-none"
          animate={{ opacity: [0.3, 0.7, 0.3] }}
          transition={{ repeat: Infinity, duration: 1.2 }}
          style={{
            boxShadow: 'inset 0 0 60px rgba(231,76,60,0.4)',
            border: '2px solid rgba(231,76,60,0.3)',
          }}
        />
      )}

      {/* Memorial gold glow */}
      {isMemorial && (
        <motion.div
          className="absolute inset-0 pointer-events-none"
          animate={{ opacity: [0, 0.5, 0] }}
          transition={{ duration: 2, times: [0, 0.3, 1] }}
          style={{ background: 'radial-gradient(ellipse at center, rgba(212,160,23,0.15), transparent)' }}
        />
      )}

      {/* Background decorations */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Tiled imperial pattern */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: 'radial-gradient(circle at 25% 25%, rgba(212,160,23,0.025) 1px, transparent 1px)',
            backgroundSize: '32px 32px',
          }}
        />

        {/* Palace columns - left and right */}
        {[8, 92].map((pct, i) => (
          <div key={i}>
            <div
              className="absolute top-0 bottom-0"
              style={{
                left: `${pct}%`,
                width: 3,
                background: `linear-gradient(to bottom, rgba(212,160,23,${isCrisis ? '0.15' : '0.25'}), rgba(212,160,23,0.03))`,
              }}
            />
            <div
              className="absolute top-0"
              style={{
                left: `${pct}%`,
                transform: 'translateX(-50%)',
                width: 16, height: 16,
                background: `rgba(212,160,23,${isCrisis ? '0.15' : '0.2'})`,
                borderRadius: '0 0 4px 4px',
              }}
            />
          </div>
        ))}

        {/* Secondary columns */}
        {[22, 78].map((pct, i) => (
          <div
            key={i}
            className="absolute top-0 bottom-0"
            style={{
              left: `${pct}%`,
              width: 1,
              background: `linear-gradient(to bottom, rgba(212,160,23,0.08), transparent)`,
            }}
          />
        ))}

        {/* Ceiling beam */}
        <div
          className="absolute top-0 left-0 right-0"
          style={{
            height: 8,
            background: 'linear-gradient(to bottom, rgba(212,160,23,0.15), transparent)',
            borderBottom: '1px solid rgba(212,160,23,0.1)',
          }}
        />

        {/* Lanterns */}
        {[15, 38, 62, 85].map((pct, i) => (
          <motion.div
            key={i}
            className="absolute"
            style={{ left: `${pct}%`, top: 0, transform: 'translateX(-50%)', transformOrigin: 'top center' }}
            animate={{ rotate: [-5 + i * 2, 5 - i * 2, -5 + i * 2] }}
            transition={{ repeat: Infinity, duration: 3 + i * 0.7, ease: 'easeInOut' }}
          >
            <div style={{ width: 1, height: 20, background: 'rgba(212,160,23,0.2)', margin: '0 auto' }} />
            <div style={{
              fontSize: 18,
              filter: isCrisis
                ? 'drop-shadow(0 0 8px rgba(231,76,60,0.6))'
                : 'drop-shadow(0 0 8px rgba(255,120,50,0.5))',
            }}>
              🏮
            </div>
          </motion.div>
        ))}

        {/* Floor glow */}
        <div
          className="absolute bottom-10 left-0 right-0 h-20"
          style={{
            background: 'linear-gradient(to top, rgba(212,160,23,0.04), transparent)',
            borderTop: '1px solid rgba(212,160,23,0.08)',
          }}
        />

        {/* Decorative horizontal lines */}
        {[30, 70].map((pct, i) => (
          <div
            key={i}
            className="absolute left-0 right-0"
            style={{
              top: `${pct}%`,
              height: 1,
              background: `linear-gradient(to right, transparent, rgba(212,160,23,0.06), transparent)`,
            }}
          />
        ))}
      </div>

      {/* Main stage content */}
      <div className="flex-1 flex flex-col items-center justify-center relative px-4">
        {/* Particles */}
        {particles.map(p => <Particle key={p.id} x={p.x} y={p.y} color={p.color} size={p.size} />)}

        {/* Phase indicator */}
        <AnimatePresence mode="wait">
          <motion.div
            key={phase}
            initial={{ opacity: 0, y: -12, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            className="mb-5 px-5 py-1.5 rounded-full flex items-center gap-2"
            style={{
              background: 'rgba(0,0,0,0.55)',
              border: `1px solid ${phaseInfo.color}44`,
              backdropFilter: 'blur(4px)',
            }}
          >
            {phase !== 'idle' && (
              <motion.div
                animate={{ scale: [1, 1.3, 1], opacity: [1, 0.5, 1] }}
                transition={{ repeat: Infinity, duration: 0.8 }}
                style={{ width: 6, height: 6, borderRadius: '50%', background: phaseInfo.color, flexShrink: 0 }}
              />
            )}
            <span style={{ color: phaseInfo.color, fontSize: 11, letterSpacing: 0.5 }}>
              {phaseInfo.text}
            </span>
          </motion.div>
        </AnimatePresence>

        {/* Throne area */}
        <div className="relative flex flex-col items-center mb-8">
          {/* Throne backdrop */}
          <div
            className="absolute"
            style={{
              width: 120, height: 60,
              background: 'radial-gradient(ellipse at center, rgba(212,160,23,0.08), transparent)',
              borderRadius: '50%',
              top: '50%', left: '50%',
              transform: 'translate(-50%, -30%)',
              filter: 'blur(10px)',
            }}
          />

          <motion.div
            animate={{ scale: [1, 1.03, 1] }}
            transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
            style={{
              fontSize: 52,
              filter: isCrisis
                ? 'drop-shadow(0 0 20px rgba(231,76,60,0.5))'
                : 'drop-shadow(0 0 25px rgba(212,160,23,0.5))',
            }}
          >
            👑
          </motion.div>
          <div style={{ color: '#d4a017', fontSize: 12, fontWeight: 700, marginTop: 6, letterSpacing: 3 }}>
            龙虾皇帝御座
          </div>
          <div style={{ color: 'rgba(245,230,200,0.25)', fontSize: 9, letterSpacing: 2 }}>
            沧海云京 · 朱红宝殿
          </div>
        </div>

        {/* Three Officials */}
        <div className="flex items-end justify-center gap-16 mt-2">
          {OFFICIALS_ON_STAGE.map((official, i) => {
            const fullOfficial = officials.find(o => o.name === official.name);
            return (
              <StageCharacter
                key={official.name}
                name={official.name}
                role={official.role}
                color={official.color}
                icon={official.icon}
                dept={official.dept}
                busy={fullOfficial?.busy}
                phase={phase}
                delay={i * 0.15}
              />
            );
          })}
        </div>

        {/* Active task display */}
        <AnimatePresence>
          {activeTask && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
              className="mt-6 px-5 py-3 rounded-xl max-w-sm text-center relative overflow-hidden"
              style={{
                background: 'rgba(0,0,0,0.6)',
                border: `1px solid ${phaseInfo.color}33`,
                backdropFilter: 'blur(6px)',
              }}
            >
              <div
                className="absolute top-0 left-0 right-0"
                style={{ height: 2, background: `linear-gradient(to right, transparent, ${phaseInfo.color}, transparent)` }}
              />
              <div style={{ color: phaseInfo.color, fontSize: 10, letterSpacing: 1 }}>当前政务</div>
              <div style={{ color: '#f5e6c8', fontSize: 13, fontWeight: 600, marginTop: 2 }}>
                {activeTask.title}
              </div>
              {phase === 'executing' && (
                <div className="mt-3">
                  <div
                    className="h-1.5 rounded-full overflow-hidden"
                    style={{ background: 'rgba(255,255,255,0.08)' }}
                  >
                    <motion.div
                      className="h-full rounded-full"
                      style={{ background: `linear-gradient(to right, ${phaseInfo.color}88, ${phaseInfo.color})` }}
                      initial={{ width: '0%' }}
                      animate={{ width: '100%' }}
                      transition={{ duration: Math.min(activeTask.duration * 0.5, 8), ease: 'linear' }}
                    />
                  </div>
                  <div style={{ color: 'rgba(245,230,200,0.4)', fontSize: 9, marginTop: 4 }}>
                    ⚡ 六部全力运转中……
                  </div>
                </div>
              )}
              {phase === 'memorial' && activeTask.grade && (
                <div className="mt-2">
                  <span
                    style={{
                      fontSize: 24,
                      fontWeight: 900,
                      color: activeTask.grade === 'S' ? '#ffd700'
                        : activeTask.grade === 'A' ? '#2ecc71'
                        : activeTask.grade === 'B' ? '#3498db'
                        : activeTask.grade === 'C' ? '#f39c12' : '#e74c3c',
                    }}
                  >
                    {activeTask.grade}
                  </span>
                  <span style={{ color: 'rgba(245,230,200,0.4)', fontSize: 10, marginLeft: 6 }}>
                    {activeTask.score}分
                  </span>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Crisis warning banner */}
        <AnimatePresence>
          {isCrisis && !activeTask && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mt-4 px-5 py-2.5 rounded-xl flex items-center gap-2"
              style={{
                background: 'rgba(231,76,60,0.12)',
                border: '1px solid rgba(231,76,60,0.4)',
              }}
            >
              <motion.span
                animate={{ opacity: [1, 0.3, 1] }}
                transition={{ repeat: Infinity, duration: 0.7 }}
                style={{ fontSize: 16 }}
              >
                ⚠️
              </motion.span>
              <span style={{ color: '#e74c3c', fontSize: 11, fontWeight: 600 }}>
                朝纲危急！稳定度已跌至 {resources.stability}，请立即处理事件！
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom announcement ticker */}
      <div
        className="py-1.5 px-4 flex items-center gap-2 overflow-hidden"
        style={{
          background: 'rgba(0,0,0,0.55)',
          borderTop: '1px solid rgba(212,160,23,0.12)',
          backdropFilter: 'blur(4px)',
        }}
      >
        <motion.span
          animate={{ color: isCrisis ? ['#e74c3c', '#f39c12', '#e74c3c'] : ['#d4a017', '#f0c040', '#d4a017'] }}
          transition={{ repeat: Infinity, duration: 2 }}
          style={{ fontSize: 10, flexShrink: 0, fontWeight: 700 }}
        >
          {isCrisis ? '【急报】' : '【皇榜】'}
        </motion.span>
        <AnimatePresence mode="wait">
          <motion.span
            key={announcement}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.4 }}
            style={{ color: 'rgba(245,230,200,0.55)', fontSize: 10 }}
          >
            {announcement}
          </motion.span>
        </AnimatePresence>
      </div>
    </motion.div>
  );
}