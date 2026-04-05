import { useGame } from '../context/GameContext';
import { motion, AnimatePresence } from 'motion/react';

interface DynastyOverviewModalProps {
  onClose: () => void;
}

const STABILITY_STATUS = (v: number) => v > 65 ? { label: '朝纲稳固', color: '#2ecc71' } : v > 45 ? { label: '局势微妙', color: '#f39c12' } : { label: '危机四伏', color: '#e74c3c' };

function RadialProgress({ value, max, color, size = 60 }: { value: number; max: number; color: string; size?: number }) {
  const pct = Math.min(1, value / max);
  const r = (size - 8) / 2;
  const circ = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={4} />
      <circle
        cx={size / 2} cy={size / 2} r={r} fill="none"
        stroke={color} strokeWidth={4}
        strokeDasharray={circ}
        strokeDashoffset={circ * (1 - pct)}
        strokeLinecap="round"
        style={{ transition: 'stroke-dashoffset 1s ease' }}
      />
    </svg>
  );
}

function StatCard({ icon, label, value, max, color, warning }: {
  icon: string; label: string; value: number | string; max?: number; color: string; warning?: boolean;
}) {
  const numVal = Number(value);
  const pct = max ? Math.min(100, (numVal / max) * 100) : undefined;

  return (
    <div
      className="p-3 rounded-xl flex flex-col gap-2"
      style={{
        background: warning ? 'rgba(231,76,60,0.08)' : 'rgba(0,0,0,0.3)',
        border: `1px solid ${warning ? 'rgba(231,76,60,0.3)' : color + '33'}`,
        boxShadow: warning ? '0 0 12px rgba(231,76,60,0.1)' : 'none',
      }}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <span style={{ fontSize: 16 }}>{icon}</span>
          <span style={{ color: 'rgba(245,230,200,0.5)', fontSize: 11 }}>{label}</span>
        </div>
        <span style={{ color: warning ? '#e74c3c' : color, fontSize: 16, fontWeight: 700 }}>
          {max !== undefined ? `${value}/${max}` : value}
        </span>
      </div>
      {pct !== undefined && (
        <div className="h-1.5 rounded-full" style={{ background: 'rgba(255,255,255,0.07)' }}>
          <motion.div
            className="h-full rounded-full"
            style={{ background: warning ? '#e74c3c' : color }}
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
          />
        </div>
      )}
    </div>
  );
}

export function DynastyOverviewModal({ onClose }: DynastyOverviewModalProps) {
  const { resources, officials, memorials, completedTaskCount, chapter, buildings } = useGame();
  const stability = STABILITY_STATUS(resources.stability);

  const gradeCount = {
    S: memorials.filter(m => m.grade === 'S').length,
    A: memorials.filter(m => m.grade === 'A').length,
    B: memorials.filter(m => m.grade === 'B').length,
    CD: memorials.filter(m => m.grade === 'C' || m.grade === 'D').length,
  };

  const avgScore = memorials.length
    ? Math.round(memorials.reduce((acc, m) => acc + m.score, 0) / memorials.length)
    : 0;

  const totalGold = memorials.reduce((acc, m) => acc + m.goldChange, 0);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center"
        style={{ background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(6px)' }}
        onClick={e => { if (e.target === e.currentTarget) onClose(); }}
      >
        <motion.div
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.9, y: 20 }}
          transition={{ type: 'spring', stiffness: 280, damping: 24 }}
          className="relative rounded-2xl overflow-hidden flex flex-col"
          style={{
            width: 780,
            maxHeight: '88vh',
            background: 'linear-gradient(135deg, rgba(12,6,22,0.99), rgba(18,8,30,0.99))',
            border: '1px solid rgba(212,160,23,0.3)',
            boxShadow: '0 24px 80px rgba(0,0,0,0.9), 0 0 40px rgba(212,160,23,0.08)',
          }}
        >
          {/* Top gold border */}
          <div style={{ height: 3, background: 'linear-gradient(to right, transparent, #d4a017, #f0c040, #d4a017, transparent)', flexShrink: 0 }} />

          {/* Header */}
          <div
            className="px-6 py-4 flex items-center justify-between"
            style={{ borderBottom: '1px solid rgba(212,160,23,0.2)', flexShrink: 0 }}
          >
            <div className="flex items-center gap-3">
              <span style={{ fontSize: 22 }}>🏯</span>
              <div>
                <h2 style={{ color: '#f5e6c8', margin: 0, fontSize: 18 }}>龙虾王朝 · 战略总览</h2>
                <div style={{ color: 'rgba(245,230,200,0.4)', fontSize: 11, marginTop: 2 }}>
                  第{chapter}章 · 沧海云京 · 已完成政务 {completedTaskCount} 件
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div
                className="px-3 py-1 rounded-full"
                style={{
                  background: `${stability.color}18`,
                  border: `1px solid ${stability.color}44`,
                  color: stability.color,
                  fontSize: 11,
                  fontWeight: 700,
                }}
              >
                ● {stability.label}
              </div>
              <button
                onClick={onClose}
                className="flex items-center justify-center rounded-lg"
                style={{ width: 32, height: 32, background: 'rgba(255,255,255,0.05)', color: 'rgba(245,230,200,0.5)', border: '1px solid rgba(255,255,255,0.1)', fontSize: 14 }}
              >
                ✕
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto" style={{ scrollbarWidth: 'thin', scrollbarColor: 'rgba(212,160,23,0.3) transparent' }}>
            <div className="p-6 space-y-6">

              {/* Resources Section */}
              <div>
                <div style={{ color: '#d4a017', fontSize: 12, fontWeight: 700, letterSpacing: 2, marginBottom: 12 }}>
                  ▸ 国库资源
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <StatCard icon="💰" label="国库金" value={resources.gold} color="#f0c040" warning={resources.gold < 150} />
                  <StatCard icon="📜" label="政令值" value={resources.decree} max={resources.maxDecree} color="#1abc9c" warning={resources.decree === 0} />
                  <StatCard icon="⭐" label="威望" value={resources.prestige} color="#9b59b6" warning={resources.prestige < 10} />
                  <StatCard icon="⚗️" label="科技点" value={resources.tech} color="#3498db" />
                  <StatCard icon="🌾" label="军粮补给" value={resources.supply} color="#e67e22" warning={resources.supply < 15} />
                  <StatCard icon="🏛️" label="稳定度" value={resources.stability} max={100} color={stability.color} warning={resources.stability < 45} />
                </div>
              </div>

              {/* Stability gauge + Chapter progress */}
              <div className="grid grid-cols-2 gap-4">
                {/* Stability Gauge */}
                <div
                  className="p-4 rounded-xl"
                  style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(212,160,23,0.15)' }}
                >
                  <div style={{ color: '#d4a017', fontSize: 12, fontWeight: 700, letterSpacing: 1, marginBottom: 12 }}>
                    朝纲健康度
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="relative" style={{ width: 80, height: 80 }}>
                      <RadialProgress value={resources.stability} max={100} color={stability.color} size={80} />
                      <div
                        className="absolute inset-0 flex flex-col items-center justify-center"
                        style={{ fontSize: 18, fontWeight: 900, color: stability.color }}
                      >
                        {resources.stability}
                      </div>
                    </div>
                    <div>
                      <div style={{ color: stability.color, fontSize: 14, fontWeight: 700 }}>{stability.label}</div>
                      <div style={{ color: 'rgba(245,230,200,0.4)', fontSize: 10, lineHeight: 1.8, marginTop: 4 }}>
                        {resources.stability > 65 ? '朝政清明，百废待兴' :
                          resources.stability > 45 ? '局势尚可，需谨慎行事' :
                          '危机四伏！请立即处理突发事件'}
                      </div>
                      <div className="flex gap-1.5 mt-3">
                        {[
                          { label: '安全', threshold: 65, color: '#2ecc71' },
                          { label: '警戒', threshold: 45, color: '#f39c12' },
                          { label: '危机', threshold: 0, color: '#e74c3c' },
                        ].map(zone => (
                          <div
                            key={zone.label}
                            className="px-2 py-0.5 rounded"
                            style={{
                              background: resources.stability > zone.threshold ? `${zone.color}22` : 'rgba(255,255,255,0.04)',
                              border: `1px solid ${resources.stability > zone.threshold ? zone.color + '44' : 'rgba(255,255,255,0.06)'}`,
                              color: resources.stability > zone.threshold ? zone.color : 'rgba(245,230,200,0.2)',
                              fontSize: 9,
                            }}
                          >
                            {zone.label}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Chapter Progress */}
                <div
                  className="p-4 rounded-xl"
                  style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(212,160,23,0.15)' }}
                >
                  <div style={{ color: '#d4a017', fontSize: 12, fontWeight: 700, letterSpacing: 1, marginBottom: 12 }}>
                    章节进度
                  </div>
                  <div className="space-y-2.5">
                    {[
                      { ch: 1, title: '残局登基', done: chapter > 1, active: chapter === 1 },
                      { ch: 2, title: '六部初成', done: chapter > 2, active: chapter === 2 },
                      { ch: 3, title: '朝堂风波', done: chapter > 3, active: chapter === 3 },
                      { ch: 4, title: '制度改革', done: chapter > 4, active: chapter === 4 },
                      { ch: 5, title: '王朝分流', done: chapter > 5, active: chapter === 5 },
                    ].map(c => (
                      <div key={c.ch} className="flex items-center gap-2.5">
                        <div
                          className="flex items-center justify-center rounded-full flex-shrink-0"
                          style={{
                            width: 22, height: 22,
                            background: c.done ? '#d4a017' : c.active ? 'rgba(212,160,23,0.2)' : 'rgba(255,255,255,0.05)',
                            border: `2px solid ${c.done ? '#d4a017' : c.active ? '#d4a017' : 'rgba(255,255,255,0.1)'}`,
                            color: c.done ? '#000' : c.active ? '#d4a017' : 'rgba(245,230,200,0.2)',
                            fontSize: 10, fontWeight: 700,
                          }}
                        >
                          {c.done ? '✓' : c.ch}
                        </div>
                        <span style={{
                          color: c.active ? '#f5e6c8' : c.done ? 'rgba(245,230,200,0.5)' : 'rgba(245,230,200,0.2)',
                          fontSize: 11, fontWeight: c.active ? 600 : 400,
                        }}>
                          第{c.ch}章：{c.title}
                        </span>
                        {c.active && (
                          <span style={{ color: '#d4a017', fontSize: 9, background: 'rgba(212,160,23,0.15)', padding: '1px 5px', borderRadius: 3 }}>
                            进行中
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Officials Grid */}
              <div>
                <div style={{ color: '#d4a017', fontSize: 12, fontWeight: 700, letterSpacing: 2, marginBottom: 12 }}>
                  ▸ 官员状态
                </div>
                <div className="grid grid-cols-3 gap-3">
                  {officials.map(o => {
                    const staminaPct = (o.stamina / o.maxStamina) * 100;
                    const expPct = (o.exp / o.maxExp) * 100;
                    return (
                      <div
                        key={o.id}
                        className="p-3 rounded-xl"
                        style={{
                          background: o.busy ? `${o.color}11` : 'rgba(0,0,0,0.3)',
                          border: `1px solid ${o.busy ? o.color + '55' : o.color + '22'}`,
                          boxShadow: o.busy ? `0 0 12px ${o.color}22` : 'none',
                        }}
                      >
                        <div className="flex items-center gap-2 mb-2">
                          <div
                            className="flex items-center justify-center rounded-lg flex-shrink-0"
                            style={{ width: 36, height: 36, background: `${o.color}22`, border: `1px solid ${o.color}55`, fontSize: 18 }}
                          >
                            {o.avatar}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span style={{ color: '#f5e6c8', fontSize: 12, fontWeight: 600 }}>{o.name}</span>
                              <span style={{ color: o.color, fontSize: 9, background: `${o.color}22`, padding: '1px 4px', borderRadius: 3 }}>
                                Lv{o.level}
                              </span>
                              {o.busy && (
                                <span style={{ color: '#e67e22', fontSize: 9 }}>⚡忙</span>
                              )}
                            </div>
                            <div style={{ color: 'rgba(245,230,200,0.4)', fontSize: 9 }}>{o.title}</div>
                          </div>
                        </div>
                        {/* Stamina */}
                        <div className="mb-1.5">
                          <div className="flex justify-between mb-0.5">
                            <span style={{ color: 'rgba(245,230,200,0.3)', fontSize: 9 }}>体力</span>
                            <span style={{ color: 'rgba(245,230,200,0.4)', fontSize: 9 }}>{o.stamina}/{o.maxStamina}</span>
                          </div>
                          <div className="h-1 rounded-full" style={{ background: 'rgba(255,255,255,0.06)' }}>
                            <div className="h-full rounded-full" style={{ width: `${staminaPct}%`, background: staminaPct > 60 ? '#2ecc71' : staminaPct > 30 ? '#f39c12' : '#e74c3c' }} />
                          </div>
                        </div>
                        {/* EXP */}
                        <div>
                          <div className="flex justify-between mb-0.5">
                            <span style={{ color: 'rgba(245,230,200,0.3)', fontSize: 9 }}>经验</span>
                            <span style={{ color: 'rgba(245,230,200,0.4)', fontSize: 9 }}>{o.exp}/{o.maxExp}</span>
                          </div>
                          <div className="h-1 rounded-full" style={{ background: 'rgba(255,255,255,0.06)' }}>
                            <div className="h-full rounded-full" style={{ width: `${expPct}%`, background: o.color, opacity: 0.7 }} />
                          </div>
                        </div>
                        {/* Top stats */}
                        <div className="flex gap-1.5 mt-2">
                          {[
                            { k: '策', v: o.planning },
                            { k: '审', v: o.review },
                            { k: '执', v: o.execution },
                          ].map(attr => (
                            <div key={attr.k} className="flex-1 text-center rounded" style={{ background: 'rgba(255,255,255,0.04)', padding: '2px 0' }}>
                              <div style={{ color: 'rgba(245,230,200,0.3)', fontSize: 8 }}>{attr.k}</div>
                              <div style={{ color: attr.v >= 70 ? '#2ecc71' : attr.v >= 50 ? '#f39c12' : '#95a5a6', fontSize: 11, fontWeight: 700 }}>{attr.v}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Buildings */}
              <div>
                <div style={{ color: '#d4a017', fontSize: 12, fontWeight: 700, letterSpacing: 2, marginBottom: 12 }}>
                  ▸ 建筑设施 ({buildings.filter(b => b.unlocked).length}/{buildings.length} 已建)
                </div>
                <div className="grid grid-cols-3 gap-3">
                  {buildings.map(b => (
                    <div
                      key={b.id}
                      className="p-3 rounded-xl flex items-center gap-2.5"
                      style={{
                        background: b.unlocked ? 'rgba(0,0,0,0.3)' : 'rgba(0,0,0,0.15)',
                        border: `1px solid ${b.unlocked ? 'rgba(52,152,219,0.3)' : 'rgba(255,255,255,0.06)'}`,
                        opacity: b.unlocked ? 1 : 0.4,
                      }}
                    >
                      <span style={{ fontSize: 22, filter: b.unlocked ? 'none' : 'grayscale(1)' }}>{b.icon}</span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span style={{ color: '#f5e6c8', fontSize: 11, fontWeight: 600 }}>{b.name}</span>
                          {b.unlocked && (
                            <span style={{ color: '#3498db', fontSize: 9, background: 'rgba(52,152,219,0.15)', padding: '1px 4px', borderRadius: 3 }}>
                              Lv{b.level}
                            </span>
                          )}
                        </div>
                        <div style={{ color: 'rgba(245,230,200,0.4)', fontSize: 10, lineHeight: 1.4, marginTop: 1 }}>
                          {b.unlocked ? b.effect : `🔒 ${b.unlockCond}`}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Achievement Stats */}
              <div>
                <div style={{ color: '#d4a017', fontSize: 12, fontWeight: 700, letterSpacing: 2, marginBottom: 12 }}>
                  ▸ 政绩统计
                </div>
                <div className="grid grid-cols-4 gap-3">
                  {[
                    { label: '已完成政务', value: completedTaskCount, icon: '📋', color: '#1abc9c' },
                    { label: '累计收益', value: `${totalGold}💰`, icon: '💹', color: '#f0c040' },
                    { label: '平均评分', value: avgScore || '—', icon: '📊', color: '#9b59b6' },
                    { label: 'S级奏折', value: gradeCount.S, icon: '🏆', color: '#ffd700' },
                  ].map(item => (
                    <div
                      key={item.label}
                      className="p-3 rounded-xl text-center"
                      style={{ background: 'rgba(0,0,0,0.3)', border: `1px solid ${item.color}22` }}
                    >
                      <div style={{ fontSize: 22 }}>{item.icon}</div>
                      <div style={{ color: item.color, fontSize: 18, fontWeight: 900, marginTop: 4 }}>{item.value}</div>
                      <div style={{ color: 'rgba(245,230,200,0.4)', fontSize: 10, marginTop: 2 }}>{item.label}</div>
                    </div>
                  ))}
                </div>

                {/* Grade breakdown */}
                {memorials.length > 0 && (
                  <div className="mt-3 p-3 rounded-xl" style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.06)' }}>
                    <div style={{ color: 'rgba(245,230,200,0.3)', fontSize: 10, marginBottom: 8 }}>评级分布</div>
                    <div className="flex gap-2 items-end" style={{ height: 40 }}>
                      {[
                        { grade: 'S', count: gradeCount.S, color: '#ffd700' },
                        { grade: 'A', count: gradeCount.A, color: '#2ecc71' },
                        { grade: 'B', count: gradeCount.B, color: '#3498db' },
                        { grade: 'C/D', count: gradeCount.CD, color: '#e74c3c' },
                      ].map(g => {
                        const maxCount = Math.max(gradeCount.S, gradeCount.A, gradeCount.B, gradeCount.CD, 1);
                        const h = Math.max(4, (g.count / maxCount) * 36);
                        return (
                          <div key={g.grade} className="flex flex-col items-center gap-1 flex-1">
                            <span style={{ color: g.color, fontSize: 11, fontWeight: 700 }}>{g.count}</span>
                            <motion.div
                              initial={{ height: 0 }}
                              animate={{ height: h }}
                              transition={{ duration: 0.8, ease: 'easeOut' }}
                              style={{ width: '100%', background: `${g.color}55`, borderRadius: 3, border: `1px solid ${g.color}44` }}
                            />
                            <span style={{ color: g.color, fontSize: 9, fontWeight: 700 }}>{g.grade}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
