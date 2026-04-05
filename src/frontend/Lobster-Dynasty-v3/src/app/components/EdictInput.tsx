import { useState } from 'react';
import { useGame } from '../context/GameContext';
import { motion, AnimatePresence } from 'motion/react';

const EDICT_TEMPLATES = [
  '整顿朝纲，选拔贤才',
  '修缮城墙，加固防御',
  '开辟海贸，扩充财源',
  '刺探敌情，收集情报',
  '救济灾民，稳定民心',
  '研发新法，推进改革',
];

export function EdictInput() {
  const { issueEdict, resources, openTaskFlow, tasks } = useGame();
  const [edictText, setEdictText] = useState('');
  const [showTemplates, setShowTemplates] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!edictText.trim() || resources.decree <= 0 || isSubmitting) return;
    setIsSubmitting(true);
    issueEdict(edictText);
    setEdictText('');
    setTimeout(() => setIsSubmitting(false), 1000);
  };

  const handleTemplate = (template: string) => {
    setEdictText(template);
    setShowTemplates(false);
  };

  const canSubmit = edictText.trim().length > 0 && resources.decree > 0 && !isSubmitting;

  return (
    <div
      className="px-4 py-3"
      style={{
        background: 'linear-gradient(to top, rgba(15,5,5,0.98), rgba(10,4,15,0.95))',
        borderTop: '2px solid rgba(212,160,23,0.3)',
        boxShadow: '0 -4px 30px rgba(0,0,0,0.5)',
      }}
    >
      {/* Templates dropdown */}
      <AnimatePresence>
        {showTemplates && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="mb-2 p-2 rounded-xl flex flex-wrap gap-1.5"
            style={{ background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(212,160,23,0.2)' }}
          >
            {EDICT_TEMPLATES.map(t => (
              <button
                key={t}
                onClick={() => handleTemplate(t)}
                className="px-2.5 py-1 rounded-lg"
                style={{
                  background: 'rgba(212,160,23,0.1)',
                  border: '1px solid rgba(212,160,23,0.25)',
                  color: 'rgba(245,230,200,0.7)',
                  fontSize: '11px',
                  cursor: 'pointer',
                  transition: 'all 0.15s',
                }}
                onMouseEnter={e => (e.currentTarget.style.background = 'rgba(212,160,23,0.2)')}
                onMouseLeave={e => (e.currentTarget.style.background = 'rgba(212,160,23,0.1)')}
              >
                {t}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Input row */}
      <div className="flex items-center gap-3">
        {/* Edict label */}
        <div className="flex items-center gap-1.5 flex-shrink-0">
          <span style={{ fontSize: '16px' }}>📜</span>
          <span style={{ color: '#d4a017', fontSize: '12px', fontWeight: 700, letterSpacing: 1 }}>圣旨</span>
        </div>

        {/* Input */}
        <div className="flex-1 relative">
          <input
            value={edictText}
            onChange={e => setEdictText(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSubmit()}
            placeholder="请拟定旨意，告知中书省……"
            className="w-full px-4 py-2.5 rounded-xl outline-none"
            style={{
              background: 'rgba(0,0,0,0.5)',
              border: `1px solid ${edictText ? 'rgba(212,160,23,0.5)' : 'rgba(212,160,23,0.2)'}`,
              color: '#f5e6c8',
              fontSize: '13px',
              transition: 'border-color 0.2s',
            }}
            disabled={resources.decree <= 0}
          />
          {edictText && (
            <button
              onClick={() => setEdictText('')}
              className="absolute right-3 top-1/2 -translate-y-1/2"
              style={{ color: 'rgba(245,230,200,0.3)', fontSize: '12px', background: 'none', border: 'none', cursor: 'pointer' }}
            >
              ✕
            </button>
          )}
        </div>

        {/* Template button */}
        <button
          onClick={() => setShowTemplates(!showTemplates)}
          className="px-3 py-2.5 rounded-xl flex-shrink-0"
          style={{
            background: showTemplates ? 'rgba(212,160,23,0.2)' : 'rgba(255,255,255,0.05)',
            border: `1px solid ${showTemplates ? 'rgba(212,160,23,0.4)' : 'rgba(255,255,255,0.1)'}`,
            color: showTemplates ? '#d4a017' : 'rgba(245,230,200,0.4)',
            fontSize: '12px',
            cursor: 'pointer',
          }}
        >
          模板
        </button>

        {/* Decree count */}
        <div
          className="px-2 py-1 rounded-lg flex-shrink-0"
          style={{
            background: 'rgba(0,0,0,0.4)',
            border: `1px solid ${resources.decree > 0 ? 'rgba(26,188,156,0.3)' : 'rgba(231,76,60,0.3)'}`,
            fontSize: '11px',
            color: resources.decree > 0 ? '#1abc9c' : '#e74c3c',
          }}
        >
          {resources.decree}/{resources.maxDecree} 令
        </div>

        {/* Submit button */}
        <motion.button
          whileHover={canSubmit ? { scale: 1.03 } : {}}
          whileTap={canSubmit ? { scale: 0.97 } : {}}
          onClick={handleSubmit}
          disabled={!canSubmit}
          className="px-5 py-2.5 rounded-xl flex-shrink-0 flex items-center gap-2"
          style={{
            background: canSubmit
              ? 'linear-gradient(135deg, #c0392b, #9b1b12)'
              : 'rgba(255,255,255,0.05)',
            border: canSubmit ? '1px solid rgba(231,76,60,0.5)' : '1px solid rgba(255,255,255,0.1)',
            color: canSubmit ? '#f5e6c8' : 'rgba(245,230,200,0.25)',
            fontSize: '13px',
            fontWeight: 700,
            cursor: canSubmit ? 'pointer' : 'not-allowed',
            boxShadow: canSubmit ? '0 4px 15px rgba(192,57,43,0.3)' : 'none',
          }}
        >
          {isSubmitting ? (
            <motion.span animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}>
              ⚙
            </motion.span>
          ) : (
            <span>⚡</span>
          )}
          发旨
        </motion.button>
      </div>

      {/* Bottom info */}
      <div className="flex items-center justify-between mt-2">
        <div style={{ color: 'rgba(245,230,200,0.3)', fontSize: '10px' }}>
          按 Enter 快速发布 · 每日政令有限，请善用
        </div>
        {resources.decree === 0 && (
          <div style={{ color: '#e74c3c', fontSize: '10px' }}>
            今日政令已用尽，明日重置
          </div>
        )}
      </div>
    </div>
  );
}
