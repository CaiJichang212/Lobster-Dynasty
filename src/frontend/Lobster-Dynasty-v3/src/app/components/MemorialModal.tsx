import { useGame } from '../context/GameContext';
import { motion, AnimatePresence } from 'motion/react';
import { GRADE_COLORS } from '../data/gameData';

export function MemorialModal() {
  const { showMemorial, setShowMemorial, memorials, resources, completedTaskCount, openReplay } = useGame();

  if (!showMemorial) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center"
        style={{ background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(4px)' }}
        onClick={e => { if (e.target === e.currentTarget) setShowMemorial(false); }}
      >
        <motion.div
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.9, y: 20 }}
          className="relative rounded-2xl overflow-hidden"
          style={{
            width: 600,
            maxHeight: '85vh',
            background: 'linear-gradient(135deg, rgba(12,6,22,0.99), rgba(18,8,30,0.99))',
            border: '1px solid rgba(26,188,156,0.3)',
            boxShadow: '0 20px 80px rgba(0,0,0,0.9)',
          }}
        >
          <div style={{ height: 3, background: 'linear-gradient(to right, transparent, #1abc9c, transparent)' }} />

          {/* Header */}
          <div className="px-6 py-4 flex items-center justify-between" style={{ borderBottom: '1px solid rgba(26,188,156,0.2)' }}>
            <div className="flex items-center gap-3">
              <span style={{ fontSize: '20px' }}>📜</span>
              <div>
                <h2 style={{ color: '#f5e6c8', margin: 0 }}>奏折档案</h2>
                <div style={{ color: 'rgba(245,230,200,0.4)', fontSize: '11px' }}>
                  共完成政务 {completedTaskCount} 件 · 当前国库 {resources.gold} 金
                </div>
              </div>
            </div>
            <button
              onClick={() => setShowMemorial(false)}
              className="flex items-center justify-center rounded-lg"
              style={{ width: 32, height: 32, background: 'rgba(255,255,255,0.05)', color: 'rgba(245,230,200,0.5)', border: '1px solid rgba(255,255,255,0.1)', fontSize: '14px' }}
            >
              ✕
            </button>
          </div>

          {/* Stats summary */}
          {memorials.length > 0 && (
            <div className="px-6 py-3 grid grid-cols-4 gap-3" style={{ borderBottom: '1px solid rgba(26,188,156,0.1)' }}>
              {[
                { label: 'S评级', count: memorials.filter(m => m.grade === 'S').length, color: '#ffd700' },
                { label: 'A评级', count: memorials.filter(m => m.grade === 'A').length, color: '#2ecc71' },
                { label: 'B评级', count: memorials.filter(m => m.grade === 'B').length, color: '#3498db' },
                { label: 'C/D评级', count: memorials.filter(m => m.grade === 'C' || m.grade === 'D').length, color: '#e74c3c' },
              ].map(stat => (
                <div key={stat.label} className="text-center py-2 rounded-lg" style={{ background: 'rgba(0,0,0,0.3)' }}>
                  <div style={{ color: stat.color, fontSize: '20px', fontWeight: 900 }}>{stat.count}</div>
                  <div style={{ color: 'rgba(245,230,200,0.4)', fontSize: '10px' }}>{stat.label}</div>
                </div>
              ))}
            </div>
          )}

          {/* List */}
          <div className="overflow-y-auto p-5 space-y-3" style={{ maxHeight: memorials.length > 0 ? 'calc(85vh - 180px)' : 'calc(85vh - 100px)', scrollbarWidth: 'thin', scrollbarColor: 'rgba(26,188,156,0.3) transparent' }}>
            {memorials.length === 0 ? (
              <div className="py-16 text-center">
                <div style={{ fontSize: '40px', marginBottom: 12 }}>📜</div>
                <div style={{ color: 'rgba(245,230,200,0.4)', fontSize: '13px' }}>尚无奏折记录</div>
                <div style={{ color: 'rgba(245,230,200,0.2)', fontSize: '11px', marginTop: 4 }}>完成政务后将在此留存档案</div>
              </div>
            ) : (
              memorials.map((m, i) => (
                <motion.div
                  key={m.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="p-4 rounded-xl"
                  style={{
                    background: 'rgba(0,0,0,0.35)',
                    border: `1px solid ${GRADE_COLORS[m.grade]}33`,
                  }}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <div style={{ color: '#f5e6c8', fontSize: '14px', fontWeight: 600 }}>{m.taskTitle}</div>
                      <div style={{ color: 'rgba(245,230,200,0.4)', fontSize: '10px', marginTop: 1 }}>
                        {m.timestamp} · {m.phase}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div style={{ color: GRADE_COLORS[m.grade], fontSize: '28px', fontWeight: 900, lineHeight: 1 }}>
                        {m.grade}
                      </div>
                      <div style={{ fontSize: '11px', color: 'rgba(245,230,200,0.5)', textAlign: 'right' }}>
                        <div style={{ color: '#f0c040' }}>+{m.goldChange}💰</div>
                        <div style={{ color: '#9b59b6' }}>+{m.prestigeChange}⭐</div>
                        <div>{m.score}分</div>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-end justify-between gap-2">
                    <p style={{ color: 'rgba(245,230,200,0.55)', fontSize: '11px', margin: 0, lineHeight: 1.7, borderLeft: `2px solid ${GRADE_COLORS[m.grade]}44`, paddingLeft: 10, flex: 1 }}>
                      {m.summary}
                    </p>
                    <motion.button
                      whileHover={{ scale: 1.06 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => { setShowMemorial(false); openReplay(m); }}
                      className="flex items-center gap-1 px-2 py-1 rounded-lg flex-shrink-0"
                      style={{
                        background: 'rgba(230,126,34,0.12)',
                        border: '1px solid rgba(230,126,34,0.3)',
                        color: '#e67e22',
                        fontSize: 10,
                        cursor: 'pointer',
                      }}
                    >
                      ▶ 回放
                    </motion.button>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}