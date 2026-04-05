import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface IntroScreenProps {
  onStart: () => void;
}

const LORE_LINES = [
  '沧海云京，龙虾帝国，自古以来便由爪甲贵族统治……',
  '先皇驾崩，朝政荒废，三省六部人心涣散……',
  '国库所余，不过三百金。威望岌岌，朝纲将倾。',
  '而今，龙虾皇位空悬，群臣翘首以待——',
  '传闻，有一新主将临，必能力挽狂澜，重振龙虾王朝！',
];

const CHAPTER_ONE = '第一章：残局登基';

export function IntroScreen({ onStart }: IntroScreenProps) {
  const [phase, setPhase] = useState<'title' | 'lore' | 'ready'>('title');
  const [loreIndex, setLoreIndex] = useState(0);
  const [showCursor, setShowCursor] = useState(true);

  // Title phase → lore phase after 2.5s
  useEffect(() => {
    const t = setTimeout(() => setPhase('lore'), 2500);
    return () => clearTimeout(t);
  }, []);

  // Advance lore lines
  useEffect(() => {
    if (phase !== 'lore') return;
    if (loreIndex < LORE_LINES.length - 1) {
      const t = setTimeout(() => setLoreIndex(i => i + 1), 2200);
      return () => clearTimeout(t);
    } else {
      const t = setTimeout(() => setPhase('ready'), 2200);
      return () => clearTimeout(t);
    }
  }, [phase, loreIndex]);

  // Cursor blink
  useEffect(() => {
    const interval = setInterval(() => setShowCursor(v => !v), 600);
    return () => clearInterval(interval);
  }, []);

  return (
    <div
      className="fixed inset-0 flex flex-col items-center justify-center overflow-hidden select-none"
      style={{
        background: 'radial-gradient(ellipse at 50% 40%, rgba(40,8,8,1) 0%, rgba(8,2,15,1) 60%, rgba(0,0,0,1) 100%)',
        fontFamily: '"Noto Serif SC", "SimSun", "STSong", serif',
        color: '#f5e6c8',
      }}
    >
      {/* Background decorative patterns */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Diagonal lines pattern */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: 'repeating-linear-gradient(45deg, rgba(212,160,23,0.015) 0, rgba(212,160,23,0.015) 1px, transparent 0, transparent 50%)',
            backgroundSize: '60px 60px',
          }}
        />
        {/* Vignette */}
        <div
          className="absolute inset-0"
          style={{
            background: 'radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.7) 100%)',
          }}
        />
        {/* Top columns */}
        {[10, 90].map((pct, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 + i * 0.3 }}
            className="absolute top-0 bottom-0"
            style={{
              left: `${pct}%`,
              width: 2,
              background: 'linear-gradient(to bottom, rgba(212,160,23,0.2), rgba(212,160,23,0.02))',
            }}
          />
        ))}
        {/* Decorative lanterns */}
        {[15, 50, 85].map((pct, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 + i * 0.2, type: 'spring' }}
            className="absolute top-0"
            style={{ left: `${pct}%`, transform: 'translateX(-50%)' }}
          >
            <motion.div
              animate={{ rotate: [-6, 6, -6] }}
              transition={{ repeat: Infinity, duration: 4 + i, ease: 'easeInOut' }}
              style={{ fontSize: 28, filter: 'drop-shadow(0 0 10px rgba(255,100,50,0.5))' }}
            >
              🏮
            </motion.div>
            <div
              style={{
                width: 1,
                height: 40,
                background: 'linear-gradient(to bottom, rgba(212,160,23,0.3), transparent)',
                margin: '0 auto',
              }}
            />
          </motion.div>
        ))}
        {/* Bottom horizontal line */}
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ delay: 1.2, duration: 1.5, ease: 'easeOut' }}
          className="absolute bottom-24"
          style={{
            left: '5%', right: '5%', height: 1,
            background: 'linear-gradient(to right, transparent, rgba(212,160,23,0.3), transparent)',
          }}
        />
      </div>

      {/* Title Phase */}
      <AnimatePresence mode="wait">
        {phase === 'title' && (
          <motion.div
            key="title"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="flex flex-col items-center text-center"
          >
            {/* Lobster icon */}
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
              style={{ fontSize: 72, filter: 'drop-shadow(0 0 30px rgba(192,57,43,0.6))' }}
            >
              🦞
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <div
                style={{
                  fontSize: 48,
                  fontWeight: 900,
                  letterSpacing: 12,
                  background: 'linear-gradient(135deg, #d4a017 0%, #f0c040 50%, #d4a017 100%)',
                  backgroundSize: '200% auto',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  textShadow: 'none',
                  filter: 'drop-shadow(0 0 20px rgba(212,160,23,0.3))',
                  marginTop: 16,
                }}
              >
                龙虾王朝
              </div>
              <div style={{ color: 'rgba(245,230,200,0.4)', fontSize: 13, letterSpacing: 4, marginTop: 8 }}>
                LOBSTER DYNASTY
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* Lore Phase */}
        {phase === 'lore' && (
          <motion.div
            key="lore"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center"
            style={{ maxWidth: 560, width: '90%' }}
          >
            {/* Chapter label */}
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-8 px-5 py-1.5 rounded-full"
              style={{
                background: 'rgba(192,57,43,0.15)',
                border: '1px solid rgba(192,57,43,0.4)',
                color: '#e74c3c',
                fontSize: 12,
                letterSpacing: 2,
                fontWeight: 700,
              }}
            >
              {CHAPTER_ONE}
            </motion.div>

            {/* Lore text lines */}
            <div
              className="text-center space-y-3"
              style={{
                minHeight: 160,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={loreIndex}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.5 }}
                  style={{
                    color: loreIndex === LORE_LINES.length - 1 ? '#f0c040' : 'rgba(245,230,200,0.8)',
                    fontSize: loreIndex === LORE_LINES.length - 1 ? 18 : 15,
                    lineHeight: 2,
                    letterSpacing: 1,
                    fontWeight: loreIndex === LORE_LINES.length - 1 ? 600 : 400,
                  }}
                >
                  {LORE_LINES[loreIndex]}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Progress dots */}
            <div className="flex gap-1.5 mt-8">
              {LORE_LINES.map((_, i) => (
                <div
                  key={i}
                  style={{
                    width: i === loreIndex ? 16 : 5,
                    height: 5,
                    borderRadius: 3,
                    background: i <= loreIndex ? '#d4a017' : 'rgba(255,255,255,0.1)',
                    transition: 'all 0.3s ease',
                  }}
                />
              ))}
            </div>
          </motion.div>
        )}

        {/* Ready Phase */}
        {phase === 'ready' && (
          <motion.div
            key="ready"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center text-center"
            style={{ maxWidth: 500, width: '90%' }}
          >
            {/* Glowing lobster */}
            <motion.div
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ repeat: Infinity, duration: 2.5, ease: 'easeInOut' }}
              style={{
                fontSize: 64,
                filter: 'drop-shadow(0 0 30px rgba(212,160,23,0.5)) drop-shadow(0 0 60px rgba(192,57,43,0.3))',
                marginBottom: 24,
              }}
            >
              👑
            </motion.div>

            <div
              style={{
                fontSize: 28,
                fontWeight: 900,
                letterSpacing: 6,
                background: 'linear-gradient(135deg, #d4a017, #f0c040, #d4a017)',
                backgroundSize: '200% auto',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                marginBottom: 12,
              }}
            >
              龙虾王朝
            </div>

            <div style={{ color: 'rgba(245,230,200,0.5)', fontSize: 13, marginBottom: 40, letterSpacing: 1, lineHeight: 1.8 }}>
              您不是在"使用AI工具"<br />
              而是在"经营一个会替您办事的龙虾朝廷"
            </div>

            {/* Buttons */}
            <div className="flex flex-col items-center gap-3 w-full" style={{ maxWidth: 280 }}>
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                onClick={onStart}
                className="w-full py-4 rounded-2xl"
                style={{
                  background: 'linear-gradient(135deg, #c0392b, #922b21)',
                  border: '1px solid rgba(192,57,43,0.6)',
                  color: '#f5e6c8',
                  fontSize: 16,
                  fontWeight: 700,
                  letterSpacing: 3,
                  cursor: 'pointer',
                  boxShadow: '0 8px 30px rgba(192,57,43,0.3)',
                  fontFamily: 'inherit',
                }}
              >
                ⚡ 接管朝廷
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={onStart}
                className="w-full py-3 rounded-2xl"
                style={{
                  background: 'rgba(212,160,23,0.08)',
                  border: '1px solid rgba(212,160,23,0.3)',
                  color: 'rgba(245,230,200,0.6)',
                  fontSize: 13,
                  fontWeight: 600,
                  letterSpacing: 2,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                }}
              >
                📖 查看残卷（跳过引导）
              </motion.button>
            </div>

            {/* Version info */}
            <div style={{ color: 'rgba(245,230,200,0.2)', fontSize: 10, marginTop: 40, letterSpacing: 1 }}>
              沧海云京 · 龙虾帝国 · MVP Alpha · 第一章
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom decorative border */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="absolute bottom-0 left-0 right-0 h-1"
        style={{
          background: 'linear-gradient(to right, transparent, rgba(212,160,23,0.4), rgba(192,57,43,0.4), rgba(212,160,23,0.4), transparent)',
        }}
      />
    </div>
  );
}
