import { useGame } from '../context/GameContext';
import { motion, AnimatePresence } from 'motion/react';

export function BuildingsModal() {
  const { showBuildings, setShowBuildings, buildings, upgradeBuilding, resources } = useGame();

  if (!showBuildings) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center"
        style={{ background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(4px)' }}
        onClick={e => { if (e.target === e.currentTarget) setShowBuildings(false); }}
      >
        <motion.div
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.9, y: 20 }}
          className="relative rounded-2xl overflow-hidden"
          style={{
            width: 700,
            maxHeight: '85vh',
            background: 'linear-gradient(135deg, rgba(12,6,22,0.99), rgba(18,8,30,0.99))',
            border: '1px solid rgba(52,152,219,0.3)',
            boxShadow: '0 20px 80px rgba(0,0,0,0.9)',
          }}
        >
          <div style={{ height: 3, background: 'linear-gradient(to right, transparent, #3498db, transparent)' }} />

          {/* Header */}
          <div className="px-6 py-4 flex items-center justify-between" style={{ borderBottom: '1px solid rgba(52,152,219,0.2)' }}>
            <div className="flex items-center gap-3">
              <span style={{ fontSize: '20px' }}>🏛️</span>
              <div>
                <h2 style={{ color: '#f5e6c8', margin: 0 }}>建筑管理</h2>
                <div style={{ color: 'rgba(245,230,200,0.4)', fontSize: '11px' }}>
                  已建 {buildings.filter(b => b.unlocked).length}/{buildings.length} · 资源：💰{resources.gold} · ⚗{resources.tech}
                </div>
              </div>
            </div>
            <button
              onClick={() => setShowBuildings(false)}
              className="flex items-center justify-center rounded-lg"
              style={{ width: 32, height: 32, background: 'rgba(255,255,255,0.05)', color: 'rgba(245,230,200,0.5)', border: '1px solid rgba(255,255,255,0.1)', fontSize: '14px' }}
            >
              ✕
            </button>
          </div>

          {/* Grid */}
          <div className="p-5 overflow-y-auto grid grid-cols-2 gap-4" style={{ maxHeight: 'calc(85vh - 100px)', scrollbarWidth: 'thin', scrollbarColor: 'rgba(52,152,219,0.3) transparent' }}>
            {buildings.map(building => {
              const upgradeCost = {
                gold: building.baseCost.gold * (building.level + 1),
                tech: building.baseCost.tech * (building.level + 1),
              };
              const canUpgrade = building.unlocked && building.level < building.maxLevel && resources.gold >= upgradeCost.gold && resources.tech >= upgradeCost.tech;
              const maxed = building.level >= building.maxLevel;

              return (
                <motion.div
                  key={building.id}
                  whileHover={building.unlocked ? { scale: 1.01 } : {}}
                  className="p-4 rounded-xl"
                  style={{
                    background: building.unlocked ? 'rgba(0,0,0,0.4)' : 'rgba(0,0,0,0.2)',
                    border: `1px solid ${building.unlocked ? 'rgba(52,152,219,0.3)' : 'rgba(255,255,255,0.06)'}`,
                    opacity: building.unlocked ? 1 : 0.5,
                  }}
                >
                  {/* Building header */}
                  <div className="flex items-start gap-3 mb-3">
                    <div
                      className="flex items-center justify-center rounded-lg flex-shrink-0"
                      style={{
                        width: 44,
                        height: 44,
                        background: building.unlocked ? 'rgba(52,152,219,0.15)' : 'rgba(255,255,255,0.05)',
                        border: '1px solid rgba(52,152,219,0.2)',
                        fontSize: '22px',
                        filter: building.unlocked ? 'none' : 'grayscale(1)',
                      }}
                    >
                      {building.icon}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span style={{ color: '#f5e6c8', fontSize: '14px', fontWeight: 600 }}>{building.name}</span>
                        {building.unlocked && (
                          <span style={{ color: '#3498db', fontSize: '10px', background: 'rgba(52,152,219,0.15)', padding: '1px 5px', borderRadius: 3 }}>
                            Lv{building.level}/{building.maxLevel}
                          </span>
                        )}
                        {!building.unlocked && (
                          <span style={{ color: 'rgba(245,230,200,0.3)', fontSize: '10px', background: 'rgba(255,255,255,0.05)', padding: '1px 5px', borderRadius: 3 }}>
                            未解锁
                          </span>
                        )}
                      </div>
                      <div style={{ color: 'rgba(245,230,200,0.5)', fontSize: '11px', lineHeight: 1.5, marginTop: 2 }}>
                        {building.description}
                      </div>
                    </div>
                  </div>

                  {/* Effect */}
                  <div
                    className="px-3 py-2 rounded-lg mb-3"
                    style={{ background: 'rgba(52,152,219,0.08)', border: '1px solid rgba(52,152,219,0.15)', fontSize: '11px', color: '#3498db' }}
                  >
                    ✦ {building.effect}
                  </div>

                  {/* Level bar */}
                  {building.unlocked && (
                    <div className="mb-3">
                      <div className="flex gap-1">
                        {Array.from({ length: building.maxLevel }).map((_, i) => (
                          <div
                            key={i}
                            className="flex-1 h-1.5 rounded-full"
                            style={{ background: i < building.level ? '#3498db' : 'rgba(255,255,255,0.08)' }}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Unlock condition */}
                  {!building.unlocked && (
                    <div style={{ color: 'rgba(245,230,200,0.3)', fontSize: '10px', marginBottom: 10 }}>
                      🔒 {building.unlockCond}
                    </div>
                  )}

                  {/* Upgrade button */}
                  {building.unlocked && !maxed && (
                    <button
                      onClick={() => upgradeBuilding(building.id)}
                      disabled={!canUpgrade}
                      className="w-full py-2 rounded-lg"
                      style={{
                        background: canUpgrade ? 'rgba(52,152,219,0.2)' : 'rgba(255,255,255,0.03)',
                        border: `1px solid ${canUpgrade ? 'rgba(52,152,219,0.4)' : 'rgba(255,255,255,0.08)'}`,
                        color: canUpgrade ? '#3498db' : 'rgba(245,230,200,0.2)',
                        fontSize: '12px',
                        fontWeight: 600,
                        cursor: canUpgrade ? 'pointer' : 'not-allowed',
                      }}
                    >
                      升级至 Lv{building.level + 1} · 💰{upgradeCost.gold} + ⚗{upgradeCost.tech}
                    </button>
                  )}
                  {building.unlocked && maxed && (
                    <div className="py-2 text-center" style={{ color: '#f0c040', fontSize: '12px' }}>
                      ✦ 已达最高等级
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
