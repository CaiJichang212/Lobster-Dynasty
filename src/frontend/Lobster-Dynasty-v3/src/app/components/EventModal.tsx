import { useGame } from '../context/GameContext';
import { motion, AnimatePresence } from 'motion/react';

export function EventModal() {
  const { activeEvent, handleEventOption } = useGame();

  if (!activeEvent) return null;

  const typeColors: Record<string, string> = {
    tutorial: '#1abc9c',
    resource: '#f39c12',
    relation: '#9b59b6',
    crisis: '#e74c3c',
    positive: '#2ecc71',
  };

  const typeLabels: Record<string, string> = {
    tutorial: '教学事件',
    resource: '资源波动',
    relation: '官员关系',
    crisis: '危机事件',
    positive: '喜讯',
  };

  const color = typeColors[activeEvent.type] || '#d4a017';

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-60 flex items-center justify-center"
        style={{ background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(6px)' }}
      >
        <motion.div
          initial={{ scale: 0.85, y: 30 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.85, y: 30 }}
          transition={{ type: 'spring', stiffness: 300, damping: 25 }}
          className="relative rounded-2xl overflow-hidden"
          style={{
            width: 480,
            background: 'linear-gradient(135deg, rgba(12,6,22,0.99), rgba(20,8,35,0.99))',
            border: `1px solid ${color}44`,
            boxShadow: `0 20px 80px rgba(0,0,0,0.9), 0 0 40px ${color}22`,
          }}
        >
          {/* Top accent */}
          <div style={{ height: 3, background: `linear-gradient(to right, transparent, ${color}, transparent)` }} />

          {/* Type badge */}
          <div className="px-6 pt-5 pb-2">
            <div className="flex items-center gap-2 mb-3">
              <span
                style={{
                  color: color,
                  fontSize: '10px',
                  background: `${color}22`,
                  padding: '2px 8px',
                  borderRadius: 4,
                  fontWeight: 700,
                  letterSpacing: 1,
                  border: `1px solid ${color}33`,
                }}
              >
                {typeLabels[activeEvent.type]}
              </span>
              {activeEvent.type === 'crisis' && (
                <motion.span
                  animate={{ opacity: [1, 0, 1] }}
                  transition={{ repeat: Infinity, duration: 0.6 }}
                  style={{ color: '#e74c3c', fontSize: '10px' }}
                >
                  ● 紧急
                </motion.span>
              )}
            </div>

            {/* Icon & Title */}
            <div className="flex items-start gap-4 mb-4">
              <motion.div
                animate={activeEvent.type === 'crisis' ? { scale: [1, 1.1, 1] } : {}}
                transition={{ repeat: Infinity, duration: 1 }}
                style={{ fontSize: 40, lineHeight: 1 }}
              >
                {activeEvent.icon}
              </motion.div>
              <div>
                <h2 style={{ color: '#f5e6c8', margin: '0 0 8px 0' }}>{activeEvent.title}</h2>
                <p style={{ color: 'rgba(245,230,200,0.65)', fontSize: '12px', margin: 0, lineHeight: 1.7 }}>
                  {activeEvent.description}
                </p>
              </div>
            </div>
          </div>

          {/* Options */}
          <div className="px-6 pb-6 space-y-2.5">
            <div style={{ color: 'rgba(245,230,200,0.4)', fontSize: '11px', marginBottom: 8, letterSpacing: 1 }}>
              请陛下定夺：
            </div>
            {activeEvent.options.map((option, i) => {
              const fx = option.effects;
              const hasPositive = (fx.gold && fx.gold > 0) || (fx.prestige && fx.prestige > 0) || (fx.stability && fx.stability > 0);
              const hasNegative = (fx.gold && fx.gold < 0) || (fx.prestige && fx.prestige < 0) || (fx.stability && fx.stability < 0);

              return (
                <motion.button
                  key={i}
                  whileHover={{ scale: 1.02, x: 3 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleEventOption(i)}
                  className="w-full p-4 rounded-xl text-left"
                  style={{
                    background: 'rgba(0,0,0,0.35)',
                    border: `1px solid ${color}33`,
                    cursor: 'pointer',
                    transition: 'all 0.15s',
                  }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      <div
                        className="flex items-center justify-center rounded-full flex-shrink-0 mt-0.5"
                        style={{
                          width: 22,
                          height: 22,
                          background: `${color}22`,
                          border: `1px solid ${color}55`,
                          color: color,
                          fontSize: '11px',
                          fontWeight: 700,
                        }}
                      >
                        {String.fromCharCode(65 + i)}
                      </div>
                      <div>
                        <div style={{ color: '#f5e6c8', fontSize: '13px', fontWeight: 600, marginBottom: 2 }}>
                          {option.label}
                        </div>
                        <div style={{ color: 'rgba(245,230,200,0.55)', fontSize: '11px', lineHeight: 1.5 }}>
                          {option.description}
                        </div>
                      </div>
                    </div>

                    {/* Effects preview */}
                    <div className="flex flex-col items-end gap-1 flex-shrink-0">
                      {fx.gold !== undefined && fx.gold !== 0 && (
                        <span style={{ color: fx.gold > 0 ? '#f0c040' : '#e74c3c', fontSize: '10px', fontWeight: 600 }}>
                          {fx.gold > 0 ? '+' : ''}{fx.gold}💰
                        </span>
                      )}
                      {fx.prestige !== undefined && fx.prestige !== 0 && (
                        <span style={{ color: fx.prestige > 0 ? '#9b59b6' : '#e74c3c', fontSize: '10px' }}>
                          {fx.prestige > 0 ? '+' : ''}{fx.prestige}⭐
                        </span>
                      )}
                      {fx.stability !== undefined && fx.stability !== 0 && (
                        <span style={{ color: fx.stability > 0 ? '#2ecc71' : '#e74c3c', fontSize: '10px' }}>
                          {fx.stability > 0 ? '+' : ''}{fx.stability}🏛
                        </span>
                      )}
                      {fx.supply !== undefined && fx.supply !== 0 && (
                        <span style={{ color: fx.supply > 0 ? '#e67e22' : '#e74c3c', fontSize: '10px' }}>
                          {fx.supply > 0 ? '+' : ''}{fx.supply}🌾
                        </span>
                      )}
                      {fx.tech !== undefined && fx.tech !== 0 && (
                        <span style={{ color: fx.tech > 0 ? '#3498db' : '#e74c3c', fontSize: '10px' }}>
                          {fx.tech > 0 ? '+' : ''}{fx.tech}⚗
                        </span>
                      )}
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
