import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  OFFICIALS_NET_NODES, OFFICIAL_RELATIONS, FACTION_META, OfficialNetNode,
} from '../data/gameData';
import { useGame } from '../context/GameContext';

interface Props {
  onClose: () => void;
}

const SVG_W = 800;
const SVG_H = 500;
const NODE_R = 20;

// Check if an official is currently in the game (unlocked)
function useUnlockedIds(): Set<string> {
  const { officials } = useGame();
  return new Set(officials.map(o => o.id));
}

function StatBar({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div>
      <div className="flex justify-between mb-0.5">
        <span style={{ color: 'rgba(245,230,200,0.4)', fontSize: 9 }}>{label}</span>
        <span style={{ color, fontSize: 9, fontWeight: 700 }}>{value}</span>
      </div>
      <div className="h-1 rounded-full" style={{ background: 'rgba(255,255,255,0.07)' }}>
        <div
          className="h-full rounded-full"
          style={{ width: `${value}%`, background: color, transition: 'width 0.5s ease' }}
        />
      </div>
    </div>
  );
}

function OfficialDetailPanel({ node, unlocked, synergies, conflicts, onClose }:
  {
    node: OfficialNetNode;
    unlocked: boolean;
    synergies: string[];
    conflicts: string[];
    onClose: () => void;
  }
) {
  const meta = FACTION_META[node.faction];
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="rounded-xl overflow-hidden flex flex-col"
      style={{
        width: 220,
        background: unlocked ? `linear-gradient(160deg, rgba(10,5,20,0.98), rgba(18,8,32,0.98))` : 'rgba(10,5,20,0.95)',
        border: `1px solid ${node.color}${unlocked ? '55' : '22'}`,
        boxShadow: unlocked ? `0 0 24px ${node.color}15` : 'none',
        filter: unlocked ? 'none' : 'grayscale(0.6)',
      }}
    >
      {/* Top accent */}
      <div style={{ height: 3, background: `linear-gradient(to right, transparent, ${node.color}, transparent)` }} />

      <div className="p-3">
        {/* Avatar + name */}
        <div className="flex items-center gap-2.5 mb-3">
          <div
            className="flex items-center justify-center rounded-lg flex-shrink-0"
            style={{ width: 40, height: 40, background: `${node.color}22`, border: `1px solid ${node.color}66`, fontSize: 20 }}
          >
            🦞
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span style={{ color: '#f5e6c8', fontSize: 14, fontWeight: 700 }}>{node.name}</span>
              {!unlocked && (
                <span style={{ fontSize: 9, color: '#888', background: 'rgba(255,255,255,0.06)', padding: '1px 4px', borderRadius: 3 }}>🔒未解锁</span>
              )}
            </div>
            <div style={{ color: 'rgba(245,230,200,0.4)', fontSize: 10 }}>{node.title}</div>
            <div
              className="mt-1 px-1.5 py-0.5 rounded inline-block"
              style={{ background: `${meta.color}18`, border: `1px solid ${meta.color}33`, color: meta.color, fontSize: 9 }}
            >
              {meta.label}
            </div>
          </div>
        </div>

        <p style={{ color: 'rgba(245,230,200,0.5)', fontSize: 10, margin: '0 0 10px', lineHeight: 1.6 }}>
          {node.personality}
        </p>

        {/* Stats */}
        <div className="space-y-1.5 mb-3">
          <StatBar label="谋略" value={node.strategy}  color="#1abc9c" />
          <StatBar label="严苛" value={node.strictness} color="#9b59b6" />
          <StatBar label="执行" value={node.execution} color="#e74c3c" />
          <StatBar label="忠诚" value={node.loyalty}   color="#f39c12" />
          <StatBar label="创造" value={node.creativity} color="#2ecc71" />
          <StatBar label="外交" value={node.diplomacy} color="#3498db" />
        </div>

        {/* Relations */}
        {synergies.length > 0 && (
          <div className="mb-2">
            <div style={{ color: '#2ecc71', fontSize: 9, fontWeight: 700, marginBottom: 4 }}>● 强协作</div>
            <div className="flex flex-wrap gap-1">
              {synergies.map(n => (
                <span key={n} style={{ color: 'rgba(46,204,113,0.8)', fontSize: 9, background: 'rgba(46,204,113,0.1)', padding: '1px 5px', borderRadius: 3 }}>{n}</span>
              ))}
            </div>
          </div>
        )}
        {conflicts.length > 0 && (
          <div>
            <div style={{ color: '#e74c3c', fontSize: 9, fontWeight: 700, marginBottom: 4 }}>● 主要冲突</div>
            <div className="flex flex-wrap gap-1">
              {conflicts.map(n => (
                <span key={n} style={{ color: 'rgba(231,76,60,0.8)', fontSize: 9, background: 'rgba(231,76,60,0.1)', padding: '1px 5px', borderRadius: 3 }}>{n}</span>
              ))}
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}

export function FactionNetworkModal({ onClose }: Props) {
  const unlockedIds = useUnlockedIds();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showSynergy, setShowSynergy] = useState(true);
  const [showConflict, setShowConflict] = useState(true);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const nodeMap = Object.fromEntries(OFFICIALS_NET_NODES.map(n => [n.id, n]));

  const selectedNode = selectedId ? nodeMap[selectedId] : null;

  // Build relation lists for selected node
  const synergiesOf = useCallback((id: string) =>
    OFFICIAL_RELATIONS
      .filter(r => r.type === 'synergy' && (r.from === id || r.to === id))
      .map(r => r.from === id ? r.to : r.from)
      .map(otherId => nodeMap[otherId]?.name ?? otherId),
    [nodeMap]
  );

  const conflictsOf = useCallback((id: string) =>
    OFFICIAL_RELATIONS
      .filter(r => r.type === 'conflict' && (r.from === id || r.to === id))
      .map(r => r.from === id ? r.to : r.from)
      .map(otherId => nodeMap[otherId]?.name ?? otherId),
    [nodeMap]
  );

  // Determine which edges to highlight when a node is selected/hovered
  const focusId = hoveredId ?? selectedId;

  const isEdgeHighlighted = (r: typeof OFFICIAL_RELATIONS[0]) => {
    if (!focusId) return false;
    return r.from === focusId || r.to === focusId;
  };

  const isNodeConnected = (id: string) => {
    if (!focusId) return true;
    if (id === focusId) return true;
    return OFFICIAL_RELATIONS.some(r =>
      (r.from === focusId && r.to === id) || (r.to === focusId && r.from === id)
    );
  };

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
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.9, y: 20 }}
          transition={{ type: 'spring', stiffness: 260, damping: 24 }}
          className="relative rounded-2xl overflow-hidden flex flex-col"
          style={{
            width: 1060,
            maxHeight: '92vh',
            background: 'linear-gradient(135deg, rgba(8,3,16,0.99), rgba(14,6,24,0.99))',
            border: '1px solid rgba(212,160,23,0.3)',
            boxShadow: '0 24px 80px rgba(0,0,0,0.95)',
          }}
        >
          {/* Top border */}
          <div style={{ height: 3, background: 'linear-gradient(to right, transparent, #d4a017, #f0c040, #d4a017, transparent)', flexShrink: 0 }} />

          {/* Header */}
          <div
            className="px-6 py-3.5 flex items-center justify-between"
            style={{ borderBottom: '1px solid rgba(212,160,23,0.18)', flexShrink: 0 }}
          >
            <div className="flex items-center gap-3">
              <span style={{ fontSize: 20 }}>🕸️</span>
              <div>
                <h2 style={{ color: '#f5e6c8', margin: 0, fontSize: 16 }}>派系关系网络图</h2>
                <div style={{ color: 'rgba(245,230,200,0.35)', fontSize: 10, marginTop: 1 }}>
                  共 21 位官员 · 5 大派系 · 点击节点查看详情
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* Toggle controls */}
              <button
                onClick={() => setShowSynergy(v => !v)}
                className="flex items-center gap-1.5 px-3 py-1 rounded-lg"
                style={{
                  background: showSynergy ? 'rgba(46,204,113,0.12)' : 'rgba(255,255,255,0.04)',
                  border: `1px solid ${showSynergy ? 'rgba(46,204,113,0.4)' : 'rgba(255,255,255,0.08)'}`,
                  color: showSynergy ? '#2ecc71' : 'rgba(245,230,200,0.3)',
                  fontSize: 11,
                  cursor: 'pointer',
                }}
              >
                <span style={{ width: 8, height: 2, display: 'inline-block', background: showSynergy ? '#2ecc71' : '#555', borderRadius: 1 }} />
                协作
              </button>
              <button
                onClick={() => setShowConflict(v => !v)}
                className="flex items-center gap-1.5 px-3 py-1 rounded-lg"
                style={{
                  background: showConflict ? 'rgba(231,76,60,0.12)' : 'rgba(255,255,255,0.04)',
                  border: `1px solid ${showConflict ? 'rgba(231,76,60,0.4)' : 'rgba(255,255,255,0.08)'}`,
                  color: showConflict ? '#e74c3c' : 'rgba(245,230,200,0.3)',
                  fontSize: 11,
                  cursor: 'pointer',
                }}
              >
                <span style={{ width: 8, height: 2, display: 'inline-block', background: showConflict ? '#e74c3c' : '#555', borderRadius: 1, borderTop: showConflict ? '1px dashed #e74c3c' : 'none' }} />
                冲突
              </button>
              {selectedId && (
                <button
                  onClick={() => setSelectedId(null)}
                  className="px-2 py-1 rounded-lg"
                  style={{ background: 'rgba(255,255,255,0.05)', color: 'rgba(245,230,200,0.4)', fontSize: 10, border: '1px solid rgba(255,255,255,0.08)', cursor: 'pointer' }}
                >
                  清除选择
                </button>
              )}
              <button
                onClick={onClose}
                className="flex items-center justify-center rounded-lg"
                style={{ width: 32, height: 32, background: 'rgba(255,255,255,0.05)', color: 'rgba(245,230,200,0.5)', border: '1px solid rgba(255,255,255,0.1)', fontSize: 14, cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>
          </div>

          <div className="flex flex-1 overflow-hidden">
            {/* SVG Network */}
            <div className="flex-1 overflow-hidden relative">
              {/* Faction legend */}
              <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5">
                {Object.entries(FACTION_META).map(([key, meta]) => (
                  <div key={key} className="flex items-center gap-1.5">
                    <div style={{ width: 8, height: 8, borderRadius: '50%', background: meta.color, flexShrink: 0 }} />
                    <span style={{ color: 'rgba(245,230,200,0.55)', fontSize: 9 }}>{meta.label}</span>
                  </div>
                ))}
              </div>

              <svg
                width="100%"
                viewBox={`0 0 ${SVG_W} ${SVG_H}`}
                style={{ display: 'block', width: '100%', height: '100%' }}
              >
                {/* Faction background clusters */}
                {/* 中书策划派 */}
                <ellipse cx={110} cy={100} rx={90} ry={68} fill="rgba(26,188,156,0.04)" stroke="rgba(26,188,156,0.12)" strokeWidth={1} />
                {/* 门下审议派 */}
                <ellipse cx={695} cy={100} rx={85} ry={68} fill="rgba(155,89,182,0.04)" stroke="rgba(155,89,182,0.12)" strokeWidth={1} />
                {/* 尚书执行派 */}
                <ellipse cx={125} cy={350} rx={100} ry={118} fill="rgba(231,76,60,0.04)" stroke="rgba(231,76,60,0.12)" strokeWidth={1} />
                {/* 暗影机构派 */}
                <ellipse cx={710} cy={362} rx={78} ry={112} fill="rgba(52,152,219,0.04)" stroke="rgba(52,152,219,0.12)" strokeWidth={1} />
                {/* 六部治理派 — large center region */}
                <ellipse cx={423} cy={295} rx={215} ry={195} fill="rgba(243,156,18,0.025)" stroke="rgba(243,156,18,0.1)" strokeWidth={1} />

                {/* Edges */}
                {OFFICIAL_RELATIONS.map((rel, i) => {
                  if (rel.type === 'synergy' && !showSynergy) return null;
                  if (rel.type === 'conflict' && !showConflict) return null;
                  const from = nodeMap[rel.from];
                  const to = nodeMap[rel.to];
                  if (!from || !to) return null;

                  const isHigh = isEdgeHighlighted(rel);
                  const isSyn = rel.type === 'synergy';

                  const baseOpacity = focusId ? (isHigh ? 0.8 : 0.05) : 0.3;

                  return (
                    <line
                      key={i}
                      x1={from.x} y1={from.y}
                      x2={to.x} y2={to.y}
                      stroke={isSyn ? '#2ecc71' : '#e74c3c'}
                      strokeWidth={isHigh ? 2.5 : 1}
                      strokeOpacity={baseOpacity}
                      strokeDasharray={isSyn ? 'none' : '5,3'}
                    />
                  );
                })}

                {/* Nodes */}
                {OFFICIALS_NET_NODES.map(node => {
                  const isUnlocked = unlockedIds.has(node.id);
                  const isSelected = selectedId === node.id;
                  const isHovered = hoveredId === node.id;
                  const isFaded = focusId && !isNodeConnected(node.id);
                  const meta = FACTION_META[node.faction];

                  return (
                    <g
                      key={node.id}
                      style={{ cursor: 'pointer' }}
                      onClick={() => setSelectedId(prev => prev === node.id ? null : node.id)}
                      onMouseEnter={() => setHoveredId(node.id)}
                      onMouseLeave={() => setHoveredId(null)}
                    >
                      {/* Glow ring for selected */}
                      {(isSelected || isHovered) && (
                        <circle
                          cx={node.x} cy={node.y}
                          r={NODE_R + 7}
                          fill="none"
                          stroke={node.color}
                          strokeWidth={2}
                          strokeOpacity={0.5}
                        />
                      )}

                      {/* Main circle */}
                      <circle
                        cx={node.x} cy={node.y}
                        r={NODE_R}
                        fill={isUnlocked ? `${node.color}28` : 'rgba(40,40,40,0.5)'}
                        stroke={isUnlocked ? node.color : '#444'}
                        strokeWidth={isSelected ? 2.5 : 1.5}
                        strokeOpacity={isFaded ? 0.2 : isSelected ? 1 : 0.8}
                        fillOpacity={isFaded ? 0.3 : 1}
                        style={{ transition: 'all 0.2s' }}
                      />

                      {/* Lock icon for locked officials */}
                      {!isUnlocked && (
                        <text
                          x={node.x} y={node.y + 5}
                          textAnchor="middle"
                          fontSize={14}
                          opacity={isFaded ? 0.2 : 0.5}
                        >
                          🔒
                        </text>
                      )}

                      {/* Emoji for unlocked */}
                      {isUnlocked && (
                        <text
                          x={node.x} y={node.y + 5}
                          textAnchor="middle"
                          fontSize={14}
                          opacity={isFaded ? 0.3 : 1}
                        >
                          🦞
                        </text>
                      )}

                      {/* Name label */}
                      <text
                        x={node.x} y={node.y + NODE_R + 13}
                        textAnchor="middle"
                        fontSize={10}
                        fill={isUnlocked ? '#f5e6c8' : '#888'}
                        fillOpacity={isFaded ? 0.2 : 1}
                        style={{ userSelect: 'none' }}
                      >
                        {node.name}
                      </text>

                      {/* Dept sub-label */}
                      <text
                        x={node.x} y={node.y + NODE_R + 24}
                        textAnchor="middle"
                        fontSize={8}
                        fill={meta.color}
                        fillOpacity={isFaded ? 0.2 : 0.65}
                        style={{ userSelect: 'none' }}
                      >
                        {node.dept}
                      </text>
                    </g>
                  );
                })}
              </svg>

              {/* Bottom hint */}
              <div
                className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-4"
                style={{ pointerEvents: 'none' }}
              >
                <div className="flex items-center gap-1.5">
                  <div style={{ width: 20, height: 2, background: '#2ecc71', borderRadius: 1 }} />
                  <span style={{ color: 'rgba(245,230,200,0.3)', fontSize: 9 }}>协作加成 +8%</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div style={{ width: 20, height: 2, background: '#e74c3c', borderRadius: 1, borderTop: '1px dashed #e74c3c' }} />
                  <span style={{ color: 'rgba(245,230,200,0.3)', fontSize: 9 }}>冲突减益 +10%耗时</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div style={{ width: 8, height: 8, borderRadius: '50%', border: '1px solid #888', background: 'transparent' }} />
                  <span style={{ color: 'rgba(245,230,200,0.3)', fontSize: 9 }}>🔒 未解锁</span>
                </div>
              </div>
            </div>

            {/* Side panel */}
            <div
              className="flex flex-col"
              style={{
                width: selectedNode ? 236 : 0,
                overflow: 'hidden',
                transition: 'width 0.3s ease',
                borderLeft: selectedNode ? '1px solid rgba(212,160,23,0.15)' : 'none',
              }}
            >
              <AnimatePresence>
                {selectedNode && (
                  <div className="p-3 h-full overflow-y-auto" style={{ scrollbarWidth: 'thin', scrollbarColor: 'rgba(212,160,23,0.2) transparent' }}>
                    <OfficialDetailPanel
                      node={selectedNode}
                      unlocked={unlockedIds.has(selectedNode.id)}
                      synergies={synergiesOf(selectedNode.id)}
                      conflicts={conflictsOf(selectedNode.id)}
                      onClose={() => setSelectedId(null)}
                    />

                    {/* Faction description */}
                    <div
                      className="mt-3 p-3 rounded-xl"
                      style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(212,160,23,0.12)' }}
                    >
                      <div style={{ color: '#d4a017', fontSize: 10, fontWeight: 700, marginBottom: 6 }}>
                        {FACTION_META[selectedNode.faction].label}
                      </div>
                      <p style={{ color: 'rgba(245,230,200,0.4)', fontSize: 10, margin: 0, lineHeight: 1.6 }}>
                        {FACTION_META[selectedNode.faction].desc}
                      </p>
                    </div>

                    {/* Unlock status */}
                    <div
                      className="mt-3 p-3 rounded-xl text-center"
                      style={{
                        background: unlockedIds.has(selectedNode.id) ? 'rgba(46,204,113,0.08)' : 'rgba(255,255,255,0.04)',
                        border: `1px solid ${unlockedIds.has(selectedNode.id) ? 'rgba(46,204,113,0.25)' : 'rgba(255,255,255,0.08)'}`,
                      }}
                    >
                      {unlockedIds.has(selectedNode.id) ? (
                        <span style={{ color: '#2ecc71', fontSize: 11 }}>✅ 已在朝中任职</span>
                      ) : (
                        <span style={{ color: 'rgba(245,230,200,0.3)', fontSize: 11 }}>🔒 尚未解锁</span>
                      )}
                    </div>
                  </div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
