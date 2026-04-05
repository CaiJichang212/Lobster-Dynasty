import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useGame } from '../context/GameContext';
import { OFFICIALS_NET_NODES, OFFICIAL_RELATIONS, FACTION_META, OfficialNetNode } from '../data/gameData';

interface Props {
  onClose: () => void;
}

type FactionFilter = 'all' | OfficialNetNode['faction'];

const FACTION_ORDER: OfficialNetNode['faction'][] = [
  'zhongshu_plan', 'menxia_review', 'shangshu_exec', 'sixdept_gov', 'extended',
];

function StatHex({ values, color }: { values: number[]; color: string }) {
  const size = 48;
  const cx = size / 2;
  const cy = size / 2;
  const maxR = 20;
  const labels = ['谋', '苛', '执', '忠', '创', '交'];
  const n = 6;

  const points = values.map((v, i) => {
    const angle = (Math.PI * 2 * i) / n - Math.PI / 2;
    const r = (v / 100) * maxR;
    return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
  });

  const gridPoints = (r: number) => Array.from({ length: n }, (_, i) => {
    const angle = (Math.PI * 2 * i) / n - Math.PI / 2;
    return `${cx + r * Math.cos(angle)},${cy + r * Math.sin(angle)}`;
  }).join(' ');

  const shapePoints = points.map(p => `${p.x},${p.y}`).join(' ');

  const labelPositions = Array.from({ length: n }, (_, i) => {
    const angle = (Math.PI * 2 * i) / n - Math.PI / 2;
    return { x: cx + 23 * Math.cos(angle), y: cy + 23 * Math.sin(angle) };
  });

  return (
    <svg width={size} height={size} style={{ flexShrink: 0 }}>
      {[0.25, 0.5, 0.75, 1].map(f => (
        <polygon key={f} points={gridPoints(maxR * f)} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={0.5} />
      ))}
      {Array.from({ length: n }, (_, i) => {
        const angle = (Math.PI * 2 * i) / n - Math.PI / 2;
        return (
          <line key={i}
            x1={cx} y1={cy}
            x2={cx + maxR * Math.cos(angle)} y2={cy + maxR * Math.sin(angle)}
            stroke="rgba(255,255,255,0.06)" strokeWidth={0.5}
          />
        );
      })}
      <polygon points={shapePoints} fill={color + '30'} stroke={color} strokeWidth={1} />
      {labelPositions.map((lp, i) => (
        <text key={i} x={lp.x} y={lp.y + 1.5} textAnchor="middle" dominantBaseline="middle"
          style={{ fontSize: 5, fill: 'rgba(245,230,200,0.5)' }}>
          {labels[i]}
        </text>
      ))}
    </svg>
  );
}

function OfficialCard({
  node, unlocked, onClick, selected,
}: {
  node: OfficialNetNode;
  unlocked: boolean;
  onClick: () => void;
  selected: boolean;
}) {
  const meta = FACTION_META[node.faction];
  const values = [node.strategy, node.strictness, node.execution, node.loyalty, node.creativity, node.diplomacy];
  const topStat = Math.max(...values);

  return (
    <motion.div
      whileHover={unlocked ? { scale: 1.02, y: -2 } : {}}
      whileTap={unlocked ? { scale: 0.98 } : {}}
      onClick={onClick}
      className="rounded-xl cursor-pointer overflow-hidden"
      style={{
        background: selected
          ? `linear-gradient(135deg, ${node.color}22, rgba(0,0,0,0.5))`
          : unlocked ? 'rgba(0,0,0,0.4)' : 'rgba(0,0,0,0.25)',
        border: `1px solid ${selected ? node.color + '66' : unlocked ? node.color + '22' : 'rgba(255,255,255,0.04)'}`,
        boxShadow: selected ? `0 0 20px ${node.color}30` : 'none',
        opacity: unlocked ? 1 : 0.45,
        transition: 'all 0.25s ease',
        filter: unlocked ? 'none' : 'grayscale(0.8)',
        position: 'relative',
      }}
    >
      {/* Locked overlay */}
      {!unlocked && (
        <div className="absolute inset-0 flex items-center justify-center z-10" style={{ background: 'rgba(0,0,0,0.4)' }}>
          <span style={{ fontSize: 18, opacity: 0.6 }}>🔒</span>
        </div>
      )}

      <div className="p-3 flex items-start gap-2.5">
        {/* Avatar + hex */}
        <div className="flex flex-col items-center gap-1 flex-shrink-0">
          <div
            className="flex items-center justify-center rounded-xl"
            style={{ width: 36, height: 36, background: `${node.color}22`, border: `1px solid ${node.color}55`, fontSize: 18 }}
          >
            🦞
          </div>
          <StatHex values={values} color={node.color} />
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 mb-0.5">
            <span style={{ color: '#f5e6c8', fontSize: 12, fontWeight: 700 }}>{node.name}</span>
            <span style={{ color: node.color, fontSize: 9, background: `${node.color}18`, padding: '1px 4px', borderRadius: 3 }}>
              {node.title}
            </span>
          </div>
          <div style={{ color: 'rgba(245,230,200,0.35)', fontSize: 9, marginBottom: 4 }}>{node.dept}</div>
          <div style={{ color: 'rgba(245,230,200,0.5)', fontSize: 9, lineHeight: 1.5 }}>{node.personality}</div>

          {/* Top stat */}
          <div className="flex items-center gap-1 mt-2">
            {[
              { l: '谋', v: node.strategy },
              { l: '执', v: node.execution },
              { l: '交', v: node.diplomacy },
            ].map(s => (
              <div key={s.l} className="flex items-center gap-0.5 px-1.5 py-0.5 rounded" style={{ background: 'rgba(255,255,255,0.04)' }}>
                <span style={{ color: 'rgba(245,230,200,0.35)', fontSize: 8 }}>{s.l}</span>
                <span style={{
                  color: s.v >= 90 ? '#ffd700' : s.v >= 75 ? '#2ecc71' : s.v >= 60 ? '#3498db' : 'rgba(245,230,200,0.4)',
                  fontSize: 9, fontWeight: 700
                }}>{s.v}</span>
              </div>
            ))}
          </div>

          {/* Faction tag */}
          <div className="mt-1.5">
            <span
              className="px-1.5 py-0.5 rounded"
              style={{ background: `${meta.color}15`, color: meta.color, fontSize: 8, border: `1px solid ${meta.color}25` }}
            >
              {meta.label}
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function OfficialDetailPane({ node, unlocked }: { node: OfficialNetNode; unlocked: boolean }) {
  const meta = FACTION_META[node.faction];
  const synergies = OFFICIAL_RELATIONS
    .filter(r => (r.from === node.id || r.to === node.id) && r.type === 'synergy')
    .map(r => r.from === node.id ? r.to : r.from);
  const conflicts = OFFICIAL_RELATIONS
    .filter(r => (r.from === node.id || r.to === node.id) && r.type === 'conflict')
    .map(r => r.from === node.id ? r.to : r.from);

  const getNodeById = (id: string) => OFFICIALS_NET_NODES.find(n => n.id === id);

  const statsData = [
    { label: '谋略', key: 'strategy', value: node.strategy, color: '#1abc9c', icon: '🧠' },
    { label: '严苛', key: 'strictness', value: node.strictness, color: '#9b59b6', icon: '⚖️' },
    { label: '执行', key: 'execution', value: node.execution, color: '#e74c3c', icon: '⚡' },
    { label: '忠诚', key: 'loyalty', value: node.loyalty, color: '#f39c12', icon: '🛡️' },
    { label: '创造', key: 'creativity', value: node.creativity, color: '#2ecc71', icon: '✨' },
    { label: '外交', key: 'diplomacy', value: node.diplomacy, color: '#3498db', icon: '🌐' },
  ];

  return (
    <div className="h-full overflow-y-auto" style={{ scrollbarWidth: 'thin', scrollbarColor: `${node.color}33 transparent` }}>
      {/* Header */}
      <div
        className="p-5 sticky top-0 z-10"
        style={{ background: `linear-gradient(135deg, ${node.color}18, rgba(14,6,28,0.98))`, borderBottom: `1px solid ${node.color}22` }}
      >
        <div className="flex items-center gap-3">
          <div
            className="flex items-center justify-center rounded-2xl"
            style={{ width: 56, height: 56, background: `${node.color}22`, border: `2px solid ${node.color}77`, fontSize: 28 }}
          >
            {unlocked ? '🦞' : '🔒'}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span style={{ color: '#f5e6c8', fontSize: 18, fontWeight: 700 }}>{node.name}</span>
              {!unlocked && <span style={{ color: '#e74c3c', fontSize: 10, background: 'rgba(231,76,60,0.15)', padding: '1px 6px', borderRadius: 4 }}>未解锁</span>}
            </div>
            <div style={{ color: node.color, fontSize: 12 }}>{node.title} · {node.dept}</div>
            <div
              className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded"
              style={{ background: `${meta.color}18`, border: `1px solid ${meta.color}33` }}
            >
              <span style={{ color: meta.color, fontSize: 10 }}>{meta.label}</span>
            </div>
          </div>
        </div>
        <p style={{ color: 'rgba(245,230,200,0.6)', fontSize: 11, marginTop: 10, lineHeight: 1.7, margin: '10px 0 0' }}>
          {node.personality}
        </p>
      </div>

      <div className="p-4 space-y-4">
        {/* 6D stats */}
        <div>
          <div style={{ color: '#d4a017', fontSize: 11, fontWeight: 700, marginBottom: 8, letterSpacing: 1 }}>六维人格参数</div>
          <div className="space-y-2">
            {statsData.map(stat => (
              <div key={stat.key} className="flex items-center gap-2">
                <span style={{ fontSize: 12 }}>{stat.icon}</span>
                <span style={{ color: 'rgba(245,230,200,0.5)', fontSize: 10, width: 28, flexShrink: 0 }}>{stat.label}</span>
                <div className="flex-1 h-1.5 rounded-full" style={{ background: 'rgba(255,255,255,0.07)' }}>
                  <motion.div
                    className="h-full rounded-full"
                    style={{ background: stat.color }}
                    initial={{ width: 0 }}
                    animate={{ width: `${stat.value}%` }}
                    transition={{ duration: 0.6, delay: statsData.indexOf(stat) * 0.05 }}
                  />
                </div>
                <span style={{
                  color: stat.value >= 90 ? '#ffd700' : stat.value >= 75 ? stat.color : 'rgba(245,230,200,0.5)',
                  fontSize: 11, fontWeight: 700, width: 24, textAlign: 'right'
                }}>{stat.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Synergies */}
        {synergies.length > 0 && (
          <div>
            <div style={{ color: '#2ecc71', fontSize: 11, fontWeight: 700, marginBottom: 6, letterSpacing: 1 }}>强协作 (+8% 成功率)</div>
            <div className="flex flex-wrap gap-1.5">
              {synergies.map(id => {
                const n2 = getNodeById(id);
                if (!n2) return null;
                return (
                  <span key={id} className="px-2 py-1 rounded-lg flex items-center gap-1"
                    style={{ background: `${n2.color}18`, border: `1px solid ${n2.color}33`, fontSize: 10 }}>
                    <span style={{ color: n2.color }}>🦞</span>
                    <span style={{ color: '#f5e6c8' }}>{n2.name}</span>
                    <span style={{ color: 'rgba(245,230,200,0.35)', fontSize: 9 }}>{n2.title}</span>
                  </span>
                );
              })}
            </div>
          </div>
        )}

        {/* Conflicts */}
        {conflicts.length > 0 && (
          <div>
            <div style={{ color: '#e74c3c', fontSize: 11, fontWeight: 700, marginBottom: 6, letterSpacing: 1 }}>主要冲突 (+10% 耗时)</div>
            <div className="flex flex-wrap gap-1.5">
              {conflicts.map(id => {
                const n2 = getNodeById(id);
                if (!n2) return null;
                return (
                  <span key={id} className="px-2 py-1 rounded-lg flex items-center gap-1"
                    style={{ background: 'rgba(231,76,60,0.1)', border: '1px solid rgba(231,76,60,0.2)', fontSize: 10 }}>
                    <span>🦞</span>
                    <span style={{ color: 'rgba(245,230,200,0.7)' }}>{n2.name}</span>
                    <span style={{ color: 'rgba(245,230,200,0.35)', fontSize: 9 }}>{n2.title}</span>
                  </span>
                );
              })}
            </div>
          </div>
        )}

        {/* Faction bonus */}
        <div className="p-3 rounded-xl" style={{ background: `${meta.color}0e`, border: `1px solid ${meta.color}25` }}>
          <div style={{ color: meta.color, fontSize: 11, fontWeight: 700, marginBottom: 4 }}>
            {meta.label} · 派系加成
          </div>
          <div style={{ color: 'rgba(245,230,200,0.6)', fontSize: 11 }}>{meta.desc}</div>
        </div>
      </div>
    </div>
  );
}

export function OfficialRosterModal({ onClose }: Props) {
  const { officials } = useGame();
  const unlockedIds = new Set(officials.map(o => o.id));

  const [factionFilter, setFactionFilter] = useState<FactionFilter>('all');
  const [selectedId, setSelectedId] = useState<string>(OFFICIALS_NET_NODES[0].id);
  const [search, setSearch] = useState('');

  const filtered = OFFICIALS_NET_NODES.filter(n => {
    if (factionFilter !== 'all' && n.faction !== factionFilter) return false;
    if (search && !n.name.includes(search) && !n.title.includes(search) && !n.dept.includes(search)) return false;
    return true;
  });

  const selectedNode = OFFICIALS_NET_NODES.find(n => n.id === selectedId) ?? OFFICIALS_NET_NODES[0];
  const unlockedCount = OFFICIALS_NET_NODES.filter(n => unlockedIds.has(n.id)).length;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center"
        style={{ background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(6px)' }}
        onClick={e => { if (e.target === e.currentTarget) onClose(); }}
      >
        <motion.div
          initial={{ scale: 0.92, y: 16 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.92, y: 16 }}
          className="relative rounded-2xl overflow-hidden flex flex-col"
          style={{
            width: 980,
            height: '90vh',
            background: 'linear-gradient(135deg, rgba(8,4,18,0.99), rgba(14,6,28,0.99))',
            border: '1px solid rgba(212,160,23,0.25)',
            boxShadow: '0 24px 100px rgba(0,0,0,0.9)',
          }}
        >
          {/* Top accent */}
          <div style={{ height: 3, background: 'linear-gradient(to right, transparent, #d4a017, #1abc9c, #9b59b6, transparent)', flexShrink: 0 }} />

          {/* Header */}
          <div
            className="px-6 py-3.5 flex items-center justify-between"
            style={{ borderBottom: '1px solid rgba(212,160,23,0.15)', flexShrink: 0 }}
          >
            <div className="flex items-center gap-3">
              <span style={{ fontSize: 20 }}>📜</span>
              <div>
                <h2 style={{ color: '#f5e6c8', margin: 0, letterSpacing: 2 }}>官员花名册</h2>
                <div style={{ color: 'rgba(245,230,200,0.35)', fontSize: 11, marginTop: 1 }}>
                  {unlockedCount}/{OFFICIALS_NET_NODES.length} 位官员在朝 · 五大派系 · 21位编制
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {/* Search */}
              <div className="relative">
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="搜索官员…"
                  style={{
                    background: 'rgba(255,255,255,0.04)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    borderRadius: 8,
                    padding: '5px 10px',
                    color: '#f5e6c8',
                    fontSize: 11,
                    width: 120,
                    outline: 'none',
                  }}
                />
              </div>
              <button
                onClick={onClose}
                className="flex items-center justify-center rounded-lg"
                style={{ width: 32, height: 32, background: 'rgba(255,255,255,0.05)', color: 'rgba(245,230,200,0.5)', border: '1px solid rgba(255,255,255,0.1)' }}
              >✕</button>
            </div>
          </div>

          {/* Faction filter */}
          <div className="flex items-center gap-1 px-6 py-2" style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', flexShrink: 0, overflowX: 'auto' }}>
            <button
              onClick={() => setFactionFilter('all')}
              className="px-3 py-1 rounded-lg flex-shrink-0"
              style={{
                background: factionFilter === 'all' ? 'rgba(212,160,23,0.15)' : 'rgba(255,255,255,0.03)',
                border: `1px solid ${factionFilter === 'all' ? 'rgba(212,160,23,0.4)' : 'rgba(255,255,255,0.06)'}`,
                color: factionFilter === 'all' ? '#d4a017' : 'rgba(245,230,200,0.4)',
                fontSize: 10,
                cursor: 'pointer',
              }}
            >全部 ({OFFICIALS_NET_NODES.length})</button>
            {FACTION_ORDER.map(f => {
              const meta = FACTION_META[f];
              const count = OFFICIALS_NET_NODES.filter(n => n.faction === f).length;
              const active = factionFilter === f;
              return (
                <button
                  key={f}
                  onClick={() => setFactionFilter(f)}
                  className="px-3 py-1 rounded-lg flex-shrink-0"
                  style={{
                    background: active ? `${meta.color}22` : 'rgba(255,255,255,0.03)',
                    border: `1px solid ${active ? meta.color + '55' : 'rgba(255,255,255,0.06)'}`,
                    color: active ? meta.color : 'rgba(245,230,200,0.4)',
                    fontSize: 10,
                    cursor: 'pointer',
                  }}
                >
                  {meta.label} ({count})
                </button>
              );
            })}
          </div>

          {/* Main content */}
          <div className="flex flex-1 overflow-hidden">
            {/* Left: grid */}
            <div
              className="overflow-y-auto p-3"
              style={{
                width: 580,
                flexShrink: 0,
                scrollbarWidth: 'thin',
                scrollbarColor: 'rgba(212,160,23,0.3) transparent',
                borderRight: '1px solid rgba(255,255,255,0.04)',
              }}
            >
              <div className="grid grid-cols-3 gap-2">
                {filtered.map((node, i) => (
                  <motion.div key={node.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.02 }}>
                    <OfficialCard
                      node={node}
                      unlocked={unlockedIds.has(node.id)}
                      selected={selectedId === node.id}
                      onClick={() => setSelectedId(node.id)}
                    />
                  </motion.div>
                ))}
                {filtered.length === 0 && (
                  <div className="col-span-3 flex flex-col items-center justify-center py-12" style={{ color: 'rgba(245,230,200,0.3)' }}>
                    <span style={{ fontSize: 32, marginBottom: 8 }}>🔍</span>
                    <span style={{ fontSize: 13 }}>未找到匹配官员</span>
                  </div>
                )}
              </div>
            </div>

            {/* Right: detail */}
            <div className="flex-1 overflow-hidden">
              <OfficialDetailPane node={selectedNode} unlocked={unlockedIds.has(selectedNode.id)} />
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
