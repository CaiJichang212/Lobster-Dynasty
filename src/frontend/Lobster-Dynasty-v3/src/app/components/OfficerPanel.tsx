import { useGame } from '../context/GameContext';
import { Official } from '../data/gameData';
import { motion, AnimatePresence } from 'motion/react';
import { useState } from 'react';

const ROLE_LABEL: Record<string, string> = {
  zhongshu: '中书省',
  menxia: '门下省',
  shangshu: '尚书省',
  hubu: '户部',
  gongbu: '工部',
  xingbu: '刑部',
  libu: '吏部',
  rebu: '礼部',
  bingbu: '兵部',
  sitiangjian: '司天监',
  jinyiwei: '锦衣卫',
  shiboxi: '市舶司',
};

const FACTION_LABEL: Record<string, string> = {
  conservative: '保守派',
  reform: '改革派',
  neutral: '中立派',
};

const FACTION_COLOR: Record<string, string> = {
  conservative: '#3498db',
  reform: '#e74c3c',
  neutral: '#95a5a6',
};

function OfficerCard({ official, onClick }: { official: Official; onClick: () => void }) {
  const staminaPct = (official.stamina / official.maxStamina) * 100;
  const expPct = (official.exp / official.maxExp) * 100;

  return (
    <motion.div
      layout
      whileHover={{ scale: 1.02, x: 4 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="cursor-pointer rounded-lg overflow-hidden mb-2"
      style={{
        background: official.busy
          ? `linear-gradient(135deg, rgba(0,0,0,0.6), rgba(${official.color.replace('#', '').match(/.{2}/g)?.map(h => parseInt(h, 16)).join(',')},0.2))`
          : 'rgba(0,0,0,0.4)',
        border: `1px solid ${official.busy ? official.color : 'rgba(212,160,23,0.2)'}`,
        boxShadow: official.busy ? `0 0 12px ${official.color}40` : 'none',
      }}
    >
      <div className="p-2.5 flex items-center gap-2.5">
        {/* Avatar */}
        <div
          className="relative flex-shrink-0 flex items-center justify-center rounded-lg"
          style={{
            width: 40,
            height: 40,
            background: `linear-gradient(135deg, ${official.color}33, ${official.color}11)`,
            border: `1px solid ${official.color}66`,
            fontSize: 20,
          }}
        >
          {official.avatar}
          {official.busy && (
            <div
              className="absolute -top-1 -right-1 rounded-full flex items-center justify-center"
              style={{ width: 14, height: 14, background: '#e67e22', fontSize: 8 }}
            >
              ⚡
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <span style={{ color: '#f5e6c8', fontSize: '13px', fontWeight: 600 }}>{official.name}</span>
            <span style={{ color: official.color, fontSize: '10px', background: `${official.color}22`, padding: '1px 5px', borderRadius: 4 }}>
              Lv{official.level}
            </span>
          </div>
          <div style={{ color: 'rgba(245,230,200,0.5)', fontSize: '10px' }}>
            {official.title} · {ROLE_LABEL[official.role] ?? official.dept}
          </div>
          {/* Stamina */}
          <div className="flex items-center gap-1 mt-1">
            <div className="flex-1 h-1 rounded-full" style={{ background: 'rgba(255,255,255,0.1)' }}>
              <div
                className="h-full rounded-full"
                style={{
                  width: `${staminaPct}%`,
                  background: staminaPct > 60 ? '#2ecc71' : staminaPct > 30 ? '#e67e22' : '#e74c3c',
                }}
              />
            </div>
            <span style={{ color: 'rgba(245,230,200,0.4)', fontSize: '9px' }}>{official.stamina}</span>
          </div>
        </div>
      </div>

      {/* EXP bar */}
      <div className="h-0.5" style={{ background: 'rgba(255,255,255,0.05)' }}>
        <div className="h-full" style={{ width: `${expPct}%`, background: official.color, opacity: 0.6 }} />
      </div>

      {/* Status badge */}
      {official.busy && (
        <div className="px-2.5 py-1" style={{ background: 'rgba(230,126,34,0.1)' }}>
          <span style={{ color: '#e67e22', fontSize: '10px' }}>⚡ 执行中…</span>
        </div>
      )}
    </motion.div>
  );
}

export function OfficerPanel() {
  const { officials, selectOfficial, selectedOfficial } = useGame();

  return (
    <div
      className="flex flex-col h-full"
      style={{
        background: 'linear-gradient(to bottom, rgba(10,4,20,0.95), rgba(8,2,15,0.9))',
        borderRight: '2px solid rgba(212,160,23,0.2)',
        width: 180,
        flexShrink: 0,
      }}
    >
      {/* Header */}
      <div
        className="px-3 py-2.5 flex items-center gap-2"
        style={{ borderBottom: '1px solid rgba(212,160,23,0.2)' }}
      >
        <span style={{ fontSize: 14 }}>👥</span>
        <span style={{ color: '#d4a017', fontSize: '12px', fontWeight: 700, letterSpacing: 1 }}>官员侍从</span>
        <span
          className="ml-auto"
          style={{
            color: officials.filter(o => !o.busy).length > 0 ? '#2ecc71' : '#e67e22',
            fontSize: '10px',
            background: officials.filter(o => !o.busy).length > 0 ? 'rgba(39,174,96,0.15)' : 'rgba(230,126,34,0.15)',
            padding: '1px 5px',
            borderRadius: 4,
          }}
        >
          {officials.filter(o => !o.busy).length}/{officials.length} 待命
        </span>
      </div>

      {/* Officials list */}
      <div className="flex-1 overflow-y-auto p-2" style={{ scrollbarWidth: 'thin', scrollbarColor: 'rgba(212,160,23,0.3) transparent' }}>
        <AnimatePresence>
          {officials.map(official => (
            <OfficerCard
              key={official.id}
              official={official}
              onClick={() => selectOfficial(selectedOfficial?.id === official.id ? null : official)}
            />
          ))}
        </AnimatePresence>
      </div>

      {/* Footer hint */}
      <div className="p-2" style={{ borderTop: '1px solid rgba(212,160,23,0.1)' }}>
        <div style={{ color: 'rgba(245,230,200,0.3)', fontSize: '9px', textAlign: 'center' }}>
          点击官员查看详情
        </div>
      </div>
    </div>
  );
}

export function OfficerDetailModal() {
  const { selectedOfficial, selectOfficial } = useGame();
  if (!selectedOfficial) return null;

  const o = selectedOfficial;
  // Pick a stable random dialogue (won't change on re-render)
  const [dialogueIdx] = useState(() => Math.floor(Math.random() * o.dialogue.length));
  const dialogue = o.dialogue[Math.min(dialogueIdx, o.dialogue.length - 1)];

  const StatBar = ({ label, value, color }: { label: string; value: number; color?: string }) => (
    <div className="flex items-center gap-2 mb-1.5">
      <span style={{ color: 'rgba(245,230,200,0.5)', fontSize: '11px', width: 48, flexShrink: 0 }}>{label}</span>
      <div className="flex-1 h-1.5 rounded-full" style={{ background: 'rgba(255,255,255,0.08)' }}>
        <div
          className="h-full rounded-full"
          style={{ width: `${value}%`, background: color || o.color }}
        />
      </div>
      <span style={{ color: '#f5e6c8', fontSize: '11px', width: 24, textAlign: 'right' }}>{value}</span>
    </div>
  );

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="absolute left-48 top-16 z-50 rounded-xl overflow-hidden"
      style={{
        width: 280,
        background: 'linear-gradient(135deg, rgba(10,4,20,0.98), rgba(20,8,35,0.98))',
        border: `1px solid ${o.color}44`,
        boxShadow: `0 8px 40px rgba(0,0,0,0.8), 0 0 30px ${o.color}22`,
      }}
    >
      {/* Header */}
      <div
        className="p-4 relative"
        style={{ background: `linear-gradient(135deg, ${o.color}22, transparent)`, borderBottom: `1px solid ${o.color}33` }}
      >
        <button
          onClick={() => selectOfficial(null)}
          className="absolute top-2 right-2 w-6 h-6 rounded flex items-center justify-center"
          style={{ background: 'rgba(255,255,255,0.1)', color: 'rgba(245,230,200,0.5)', fontSize: 12 }}
        >
          ✕
        </button>
        <div className="flex items-center gap-3">
          <div
            className="flex items-center justify-center rounded-xl"
            style={{ width: 52, height: 52, background: `${o.color}22`, border: `2px solid ${o.color}`, fontSize: 26 }}
          >
            {o.avatar}
          </div>
          <div>
            <div style={{ color: '#f5e6c8', fontSize: '16px', fontWeight: 700 }}>{o.name}</div>
            <div style={{ color: o.color, fontSize: '12px' }}>{o.title}</div>
            <div className="flex items-center gap-1.5 mt-1">
              <span style={{ color: 'rgba(245,230,200,0.4)', fontSize: '10px', background: 'rgba(255,255,255,0.05)', padding: '1px 5px', borderRadius: 3 }}>
                {FACTION_LABEL[o.faction]}
              </span>
              <span style={{ color: '#d4a017', fontSize: '10px' }}>Lv{o.level}</span>
              <span style={{ color: 'rgba(245,230,200,0.3)', fontSize: '10px' }}>
                EXP {o.exp}/{o.maxExp}
              </span>
            </div>
          </div>
        </div>
        <p style={{ color: 'rgba(245,230,200,0.55)', fontSize: '11px', marginTop: 10, lineHeight: 1.6 }}>
          {o.description}
        </p>
      </div>

      <div className="p-4">
        {/* Abilities */}
        <div style={{ color: '#d4a017', fontSize: '11px', marginBottom: 8, letterSpacing: 1 }}>能力属性</div>
        <StatBar label="策划" value={o.planning} color="#1abc9c" />
        <StatBar label="审核" value={o.review} color="#9b59b6" />
        <StatBar label="执行" value={o.execution} color="#e74c3c" />
        <StatBar label="风控" value={o.riskControl} color="#3498db" />
        <StatBar label="工程" value={o.engineering} color="#2ecc71" />
        <StatBar label="外交" value={o.diplomacy} color="#f39c12" />

        {/* Personality */}
        <div style={{ color: '#d4a017', fontSize: '11px', margin: '12px 0 8px', letterSpacing: 1 }}>人格参数</div>
        <div className="grid grid-cols-2 gap-x-4">
          <StatBar label="严苛" value={o.strictness} />
          <StatBar label="冒险" value={o.risk} />
          <StatBar label="忠诚" value={o.loyalty} />
          <StatBar label="创造" value={o.creativity} />
          <StatBar label="纪律" value={o.discipline} />
          <StatBar label="效率" value={o.efficiency} />
        </div>

        {/* Emperor relation */}
        <div style={{ color: '#d4a017', fontSize: '11px', margin: '12px 0 8px', letterSpacing: 1 }}>皇帝好感度</div>
        <div className="flex items-center gap-2">
          <div className="flex-1 h-2 rounded-full" style={{ background: 'rgba(255,255,255,0.08)' }}>
            <div
              className="h-full rounded-full"
              style={{
                width: `${o.emperorRelation}%`,
                background: o.emperorRelation > 60 ? '#2ecc71' : o.emperorRelation > 40 ? '#f39c12' : '#e74c3c',
              }}
            />
          </div>
          <span style={{ color: '#f5e6c8', fontSize: '12px' }}>{o.emperorRelation}</span>
          <span style={{
            color: o.emperorRelation > 60 ? '#2ecc71' : o.emperorRelation > 40 ? '#f39c12' : '#e74c3c',
            fontSize: '10px',
          }}>
            {o.emperorRelation > 60 ? '默契' : o.emperorRelation > 40 ? '良好' : o.emperorRelation > 20 ? '冷淡' : '紧张'}
          </span>
        </div>

        {/* Dialogue */}
        <div style={{ color: '#d4a017', fontSize: '11px', margin: '12px 0 8px', letterSpacing: 1 }}>官员语录</div>
        <div
          className="p-2 rounded"
          style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(212,160,23,0.15)', fontSize: '11px', color: 'rgba(245,230,200,0.7)', lineHeight: 1.7 }}
        >
          「{dialogue}」
        </div>
      </div>
    </motion.div>
  );
}