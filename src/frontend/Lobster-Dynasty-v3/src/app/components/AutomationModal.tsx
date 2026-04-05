import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useGame } from '../context/GameContext';
import { AutomationRule } from '../data/gameData';

const CATEGORY_COLORS: Record<AutomationRule['category'], string> = {
  '任务分配': '#1abc9c',
  '风险管理': '#e74c3c',
  '资源管理': '#f39c12',
  '通报机制': '#3498db',
};

const CATEGORY_ICONS: Record<AutomationRule['category'], string> = {
  '任务分配': '📋',
  '风险管理': '🛡️',
  '资源管理': '💼',
  '通报机制': '📣',
};

interface Props {
  onClose: () => void;
}

export function AutomationModal({ onClose }: Props) {
  const { automationRules, resources, toggleAutomationRule, unlockAutomationRule } = useGame();
  const [activeCategory, setActiveCategory] = useState<AutomationRule['category'] | 'all'>('all');

  const categories: (AutomationRule['category'] | 'all')[] = ['all', '任务分配', '风险管理', '资源管理', '通报机制'];
  const filtered = activeCategory === 'all' ? automationRules : automationRules.filter(r => r.category === activeCategory);

  const enabledCount = automationRules.filter(r => r.enabled).length;
  const unlockedCount = automationRules.filter(r => r.unlocked).length;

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
          className="relative rounded-2xl overflow-hidden flex flex-col"
          style={{
            width: 760,
            maxHeight: '88vh',
            background: 'linear-gradient(135deg, rgba(8,4,18,0.99), rgba(14,6,28,0.99))',
            border: '1px solid rgba(26,188,156,0.3)',
            boxShadow: '0 20px 80px rgba(0,0,0,0.9), 0 0 40px rgba(26,188,156,0.05)',
          }}
        >
          {/* Top accent */}
          <div style={{ height: 3, background: 'linear-gradient(to right, transparent, #1abc9c, #3498db, transparent)', flexShrink: 0 }} />

          {/* Header */}
          <div
            className="px-6 py-4 flex items-start justify-between"
            style={{ borderBottom: '1px solid rgba(26,188,156,0.15)', flexShrink: 0 }}
          >
            <div className="flex items-center gap-3">
              <motion.span
                animate={{ rotate: [0, 360] }}
                transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
                style={{ fontSize: 22 }}
              >⚙️</motion.span>
              <div>
                <h2 style={{ color: '#f5e6c8', margin: 0, letterSpacing: 2 }}>自动化规则</h2>
                <div style={{ color: 'rgba(245,230,200,0.4)', fontSize: 11, marginTop: 2 }}>
                  {unlockedCount}/{automationRules.length} 已解锁 · {enabledCount} 条启用 · 科技点 {resources.tech}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {/* Status summary */}
              <div
                className="px-3 py-1.5 rounded-lg flex items-center gap-1.5"
                style={{ background: enabledCount > 0 ? 'rgba(26,188,156,0.1)' : 'rgba(255,255,255,0.04)', border: `1px solid ${enabledCount > 0 ? 'rgba(26,188,156,0.3)' : 'rgba(255,255,255,0.08)'}` }}
              >
                <div style={{ width: 6, height: 6, borderRadius: '50%', background: enabledCount > 0 ? '#1abc9c' : '#666' }} />
                <span style={{ color: enabledCount > 0 ? '#1abc9c' : 'rgba(245,230,200,0.3)', fontSize: 11 }}>
                  {enabledCount > 0 ? `${enabledCount} 条运行中` : '暂无启用'}
                </span>
              </div>
              <button
                onClick={onClose}
                className="flex items-center justify-center rounded-lg"
                style={{ width: 32, height: 32, background: 'rgba(255,255,255,0.05)', color: 'rgba(245,230,200,0.5)', border: '1px solid rgba(255,255,255,0.1)' }}
              >✕</button>
            </div>
          </div>

          {/* Category tabs */}
          <div className="flex items-center gap-1 px-6 pt-3 pb-0" style={{ flexShrink: 0 }}>
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className="px-3 py-1.5 rounded-lg flex items-center gap-1.5"
                style={{
                  background: activeCategory === cat ? 'rgba(26,188,156,0.15)' : 'rgba(255,255,255,0.03)',
                  border: `1px solid ${activeCategory === cat ? 'rgba(26,188,156,0.4)' : 'rgba(255,255,255,0.06)'}`,
                  color: activeCategory === cat ? '#1abc9c' : 'rgba(245,230,200,0.4)',
                  fontSize: 11,
                  cursor: 'pointer',
                }}
              >
                {cat !== 'all' && <span>{CATEGORY_ICONS[cat as AutomationRule['category']]}</span>}
                {cat === 'all' ? '全部' : cat}
              </button>
            ))}
          </div>

          {/* Rules List */}
          <div className="flex-1 overflow-y-auto p-6 space-y-3" style={{ scrollbarWidth: 'thin', scrollbarColor: 'rgba(26,188,156,0.3) transparent' }}>
            {filtered.map((rule, i) => (
              <AutomationRuleCard
                key={rule.id}
                rule={rule}
                index={i}
                techPoints={resources.tech}
                onToggle={() => toggleAutomationRule(rule.id)}
                onUnlock={() => unlockAutomationRule(rule.id)}
              />
            ))}
          </div>

          {/* Footer hint */}
          <div
            className="px-6 py-3 flex items-center gap-3"
            style={{ borderTop: '1px solid rgba(26,188,156,0.1)', flexShrink: 0 }}
          >
            <span style={{ fontSize: 12 }}>💡</span>
            <span style={{ color: 'rgba(245,230,200,0.3)', fontSize: 11 }}>
              已解锁的规则可随时开启或关闭。部分规则需消耗科技点解锁，完成工程类政务可获取科技点。
            </span>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

function AutomationRuleCard({
  rule, index, techPoints, onToggle, onUnlock
}: {
  rule: AutomationRule;
  index: number;
  techPoints: number;
  onToggle: () => void;
  onUnlock: () => void;
}) {
  const catColor = CATEGORY_COLORS[rule.category];
  const canAfford = techPoints >= rule.cost;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04 }}
      className="rounded-xl overflow-hidden"
      style={{
        background: rule.enabled
          ? `linear-gradient(135deg, ${catColor}18, rgba(0,0,0,0.4))`
          : 'rgba(0,0,0,0.35)',
        border: `1px solid ${rule.enabled ? catColor + '44' : rule.unlocked ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.04)'}`,
        opacity: !rule.unlocked ? 0.75 : 1,
        boxShadow: rule.enabled ? `0 0 16px ${catColor}18` : 'none',
        transition: 'all 0.3s ease',
      }}
    >
      <div className="p-4 flex items-start gap-4">
        {/* Icon */}
        <div
          className="flex items-center justify-center rounded-xl flex-shrink-0"
          style={{
            width: 44,
            height: 44,
            background: rule.enabled ? `${catColor}22` : 'rgba(255,255,255,0.05)',
            border: `1px solid ${rule.enabled ? catColor + '44' : 'rgba(255,255,255,0.08)'}`,
            fontSize: 20,
            transition: 'all 0.3s ease',
          }}
        >
          {rule.icon}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span style={{ color: '#f5e6c8', fontSize: 13, fontWeight: 600 }}>{rule.name}</span>
            <span
              className="px-2 py-0.5 rounded"
              style={{ background: `${catColor}18`, color: catColor, fontSize: 9, border: `1px solid ${catColor}33` }}
            >
              {rule.category}
            </span>
            {rule.enabled && (
              <motion.span
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="px-2 py-0.5 rounded"
                style={{ background: 'rgba(26,188,156,0.15)', color: '#1abc9c', fontSize: 9, border: '1px solid rgba(26,188,156,0.3)' }}
              >
                ● 运行中
              </motion.span>
            )}
          </div>
          <p style={{ color: 'rgba(245,230,200,0.5)', fontSize: 11, margin: '0 0 8px', lineHeight: 1.6 }}>
            {rule.description}
          </p>
          <div
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}
          >
            <span style={{ color: '#f39c12', fontSize: 9 }}>效果：</span>
            <span style={{ color: 'rgba(245,230,200,0.6)', fontSize: 9 }}>{rule.effect}</span>
          </div>
        </div>

        {/* Action */}
        <div className="flex-shrink-0">
          {!rule.unlocked ? (
            <button
              onClick={onUnlock}
              className="flex flex-col items-center gap-1 px-3 py-2 rounded-xl"
              style={{
                background: canAfford ? 'rgba(52,152,219,0.15)' : 'rgba(255,255,255,0.04)',
                border: `1px solid ${canAfford ? 'rgba(52,152,219,0.4)' : 'rgba(255,255,255,0.08)'}`,
                cursor: canAfford ? 'pointer' : 'not-allowed',
                opacity: canAfford ? 1 : 0.5,
              }}
            >
              <span style={{ fontSize: 16 }}>🔒</span>
              <span style={{ color: canAfford ? '#3498db' : 'rgba(245,230,200,0.3)', fontSize: 9 }}>
                {rule.cost} 科技
              </span>
            </button>
          ) : (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onToggle}
              className="flex flex-col items-center gap-1 rounded-xl overflow-hidden"
              style={{
                width: 64,
                height: 52,
                background: rule.enabled ? `${catColor}22` : 'rgba(255,255,255,0.06)',
                border: `1px solid ${rule.enabled ? catColor + '55' : 'rgba(255,255,255,0.12)'}`,
                cursor: 'pointer',
                position: 'relative',
                transition: 'all 0.3s ease',
              }}
            >
              {/* Toggle track */}
              <div
                className="absolute"
                style={{
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  width: 38,
                  height: 22,
                  borderRadius: 11,
                  background: rule.enabled ? catColor : 'rgba(255,255,255,0.1)',
                  transition: 'background 0.3s ease',
                  border: `1px solid ${rule.enabled ? catColor : 'rgba(255,255,255,0.15)'}`,
                }}
              >
                <motion.div
                  animate={{ x: rule.enabled ? 16 : 2 }}
                  transition={{ duration: 0.2 }}
                  style={{
                    position: 'absolute',
                    top: 2,
                    width: 16,
                    height: 16,
                    borderRadius: '50%',
                    background: '#fff',
                    boxShadow: '0 1px 4px rgba(0,0,0,0.4)',
                  }}
                />
              </div>
            </motion.button>
          )}
        </div>
      </div>
    </motion.div>
  );
}
