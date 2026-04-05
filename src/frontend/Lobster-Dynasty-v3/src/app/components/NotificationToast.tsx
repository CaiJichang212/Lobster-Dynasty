import { useGame } from '../context/GameContext';
import { motion, AnimatePresence } from 'motion/react';

const TYPE_COLORS = {
  success: '#2ecc71',
  warning: '#f39c12',
  error: '#e74c3c',
  info: '#3498db',
};

const TYPE_BG = {
  success: 'rgba(39,174,96,0.15)',
  warning: 'rgba(243,156,18,0.15)',
  error: 'rgba(231,76,60,0.15)',
  info: 'rgba(52,152,219,0.15)',
};

export function NotificationToast() {
  const { notifications, dismissNotification } = useGame();

  return (
    <div className="fixed top-20 right-4 z-50 space-y-2 pointer-events-none" style={{ maxWidth: 320 }}>
      <AnimatePresence>
        {notifications.map(n => (
          <motion.div
            key={n.id}
            initial={{ opacity: 0, x: 40, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 40, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            className="pointer-events-auto flex items-start gap-2.5 px-3 py-2.5 rounded-xl cursor-pointer"
            style={{
              background: TYPE_BG[n.type],
              border: `1px solid ${TYPE_COLORS[n.type]}44`,
              boxShadow: `0 4px 20px rgba(0,0,0,0.4), 0 0 15px ${TYPE_COLORS[n.type]}11`,
              backdropFilter: 'blur(10px)',
            }}
            onClick={() => dismissNotification(n.id)}
          >
            {n.icon && <span style={{ fontSize: '14px', flexShrink: 0 }}>{n.icon}</span>}
            <span style={{ color: '#f5e6c8', fontSize: '11px', lineHeight: 1.5 }}>{n.message}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
