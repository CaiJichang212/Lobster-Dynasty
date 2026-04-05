import { useGame } from '../context/GameContext';
import { motion, AnimatePresence } from 'motion/react';
import { useState, useEffect } from 'react';
import { LoginModal } from './LoginModal';

function ResourceItem({
  icon, label, value, max, color, warning, pulse
}: {
  icon: string; label: string; value: number | string; max?: number; color: string; warning?: boolean; pulse?: boolean;
}) {
  const pct = max !== undefined ? Math.min(100, (Number(value) / max) * 100) : undefined;

  return (
    <motion.div
      animate={warning && pulse ? { boxShadow: ['0 0 0px rgba(231,76,60,0)', '0 0 10px rgba(231,76,60,0.4)', '0 0 0px rgba(231,76,60,0)'] } : {}}
      transition={{ repeat: Infinity, duration: 1.5 }}
      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg"
      style={{
        background: warning ? 'rgba(231,76,60,0.1)' : 'rgba(0,0,0,0.35)',
        border: `1px solid ${warning ? 'rgba(231,76,60,0.4)' : color + '33'}`,
        transition: 'border-color 0.3s',
        minWidth: 80,
      }}
    >
      <span style={{ fontSize: 13 }}>{icon}</span>
      <div className="flex flex-col leading-none">
        <span style={{ color: 'rgba(245,230,200,0.45)', fontSize: 9, letterSpacing: 0.5 }}>{label}</span>
        <span style={{ color: warning ? '#e74c3c' : color, fontSize: 12, fontWeight: 700, marginTop: 1 }}>
          {max !== undefined ? `${value}/${max}` : value}
        </span>
      </div>
      {pct !== undefined && (
        <div className="w-10 h-1 rounded-full ml-1 overflow-hidden" style={{ background: 'rgba(255,255,255,0.08)' }}>
          <motion.div
            className="h-full rounded-full"
            style={{ background: warning ? '#e74c3c' : color }}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
          />
        </div>
      )}
    </motion.div>
  );
}

const HOURS = ['子时', '丑时', '寅时', '卯时', '辰时', '巳时', '午时', '未时', '申时', '酉时', '戌时', '亥时'];

export function ResourceBar() {
  const { resources, chapter, completedTaskCount, advanceDay, auth, isSyncing } = useGame();
  const [tick, setTick] = useState(0);
  const [dayPulse, setDayPulse] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);

  // Simulate time passing
  useEffect(() => {
    const interval = setInterval(() => setTick(t => t + 1), 30000);
    return () => clearInterval(interval);
  }, []);

  const hourIndex = (Math.floor(Date.now() / 30000) + 2) % 12;
  const currentHour = HOURS[hourIndex % 12];

  const handleAdvanceDay = () => {
    setDayPulse(true);
    advanceDay();
    setTimeout(() => setDayPulse(false), 800);
  };

  return (
    <div
      className="flex items-center justify-between px-4 py-2 select-none"
      style={{
        background: 'linear-gradient(to bottom, rgba(18,4,4,0.98), rgba(12,3,3,0.95))',
        borderBottom: '2px solid rgba(212,160,23,0.35)',
        boxShadow: '0 2px 24px rgba(0,0,0,0.6)',
        position: 'relative',
        zIndex: 10,
      }}
    >
      {/* Decorative top line */}
      <div
        className="absolute top-0 left-0 right-0"
        style={{ height: 1, background: 'linear-gradient(to right, transparent, rgba(212,160,23,0.3), transparent)' }}
      />

      {/* Left: Brand */}
      <div className="flex items-center gap-3 flex-shrink-0">
        <motion.div
          animate={{ rotate: [0, 5, 0, -5, 0] }}
          transition={{ repeat: Infinity, duration: 6, ease: 'easeInOut' }}
          style={{ fontSize: 22, filter: 'drop-shadow(0 0 8px rgba(192,57,43,0.5))' }}
        >
          🦞
        </motion.div>
        <div>
          <div style={{ color: '#d4a017', fontSize: 14, fontWeight: 700, letterSpacing: 3 }}>龙虾王朝</div>
          <div style={{ color: 'rgba(245,230,200,0.4)', fontSize: 9, letterSpacing: 1 }}>
            第{chapter}章 · {resources.season}·第{resources.day}日 · {currentHour}
          </div>
        </div>
        <div
          className="ml-1 px-2 py-0.5 rounded"
          style={{ background: 'rgba(192,57,43,0.12)', border: '1px solid rgba(192,57,43,0.25)', color: 'rgba(192,57,43,0.7)', fontSize: 9 }}
        >
          政务 {completedTaskCount} 件
        </div>
      </div>

      {/* Center: Resources */}
      <div className="flex items-center gap-1.5 flex-wrap justify-center flex-1 mx-4">
        <ResourceItem icon="💰" label="国库金" value={resources.gold} color="#f0c040" warning={resources.gold < 150} pulse />
        <ResourceItem icon="📜" label="政令值" value={resources.decree} max={resources.maxDecree} color="#1abc9c" warning={resources.decree === 0} pulse />
        <ResourceItem icon="⭐" label="威望" value={resources.prestige} color="#9b59b6" warning={resources.prestige < 10} />
        <ResourceItem icon="⚗️" label="科技点" value={resources.tech} color="#3498db" />
        <ResourceItem icon="🌾" label="军粮" value={resources.supply} color="#e67e22" warning={resources.supply < 15} pulse />
        <ResourceItem icon="🏛️" label="稳定度" value={resources.stability} max={100} color={resources.stability > 65 ? '#2ecc71' : resources.stability > 45 ? '#f39c12' : '#e74c3c'} warning={resources.stability < 45} pulse />
      </div>

      {/* Right: Status + Day advance + Login */}
      <div className="flex items-center gap-2 flex-shrink-0">
        {/* Sync indicator */}
        {isSyncing && (
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
            style={{ fontSize: 14 }}
          >
            ⏳
          </motion.div>
        )}
        
        {/* Login/User button */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.92 }}
          onClick={() => setShowLoginModal(true)}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg"
          style={{
            background: auth.isLoggedIn ? 'rgba(39,174,96,0.15)' : 'rgba(212,160,23,0.1)',
            border: auth.isLoggedIn ? '1px solid rgba(39,174,96,0.4)' : '1px solid rgba(212,160,23,0.3)',
            cursor: 'pointer',
          }}
          title={auth.isLoggedIn ? '账户管理' : '登录同步'}
        >
          <span style={{ fontSize: 12 }}>{auth.isLoggedIn ? '☁️' : '👤'}</span>
          <span style={{ 
            color: auth.isLoggedIn ? '#2ecc71' : 'rgba(245,230,200,0.6)', 
            fontSize: 10, 
            fontWeight: 600 
          }}>
            {auth.isLoggedIn ? '已登录' : '登录'}
          </span>
        </motion.button>

        <AnimatePresence mode="wait">
          <motion.div
            key={resources.stability > 65 ? 'stable' : resources.stability > 45 ? 'caution' : 'crisis'}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="px-3 py-1.5 rounded-lg flex items-center gap-1.5"
            style={{
              background: resources.stability > 65
                ? 'rgba(39,174,96,0.1)'
                : resources.stability > 45
                ? 'rgba(243,156,18,0.1)'
                : 'rgba(231,76,60,0.1)',
              border: `1px solid ${resources.stability > 65 ? 'rgba(39,174,96,0.3)' : resources.stability > 45 ? 'rgba(243,156,18,0.3)' : 'rgba(231,76,60,0.4)'}`,
            }}
          >
            <motion.div
              animate={resources.stability < 45 ? { scale: [1, 1.3, 1] } : {}}
              transition={{ repeat: Infinity, duration: 0.8 }}
              style={{
                width: 6, height: 6, borderRadius: '50%',
                background: resources.stability > 65 ? '#2ecc71' : resources.stability > 45 ? '#f39c12' : '#e74c3c',
              }}
            />
            <span style={{
              color: resources.stability > 65 ? '#2ecc71' : resources.stability > 45 ? '#f39c12' : '#e74c3c',
              fontSize: 10, fontWeight: 700,
            }}>
              {resources.stability > 65 ? '朝纲稳固' : resources.stability > 45 ? '局势微妙' : '危机四伏'}
            </span>
          </motion.div>
        </AnimatePresence>

        {/* Day advance button */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.92 }}
          animate={dayPulse ? { scale: [1, 1.2, 1] } : {}}
          onClick={handleAdvanceDay}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg"
          style={{
            background: resources.decree === 0 ? 'rgba(155,89,182,0.2)' : 'rgba(255,255,255,0.05)',
            border: `1px solid ${resources.decree === 0 ? 'rgba(155,89,182,0.5)' : 'rgba(255,255,255,0.08)'}`,
            cursor: 'pointer',
          }}
          title="推进一日（补满政令值）"
        >
          <span style={{ fontSize: 12 }}>🌅</span>
          <div className="flex flex-col leading-none">
            <span style={{ color: resources.decree === 0 ? '#9b59b6' : 'rgba(245,230,200,0.5)', fontSize: 9, fontWeight: 600 }}>
              推进一日
            </span>
            {resources.decree === 0 && (
              <span style={{ color: 'rgba(155,89,182,0.7)', fontSize: 8 }}>政令已空</span>
            )}
          </div>
        </motion.button>
      </div>
      
      <LoginModal isOpen={showLoginModal} onClose={() => setShowLoginModal(false)} />
    </div>
  );
}