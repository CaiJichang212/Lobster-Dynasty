import { useState } from 'react';
import { useGame } from '../context/GameContext';
import { motion } from 'motion/react';
import { DynastyOverviewModal } from './DynastyOverviewModal';
import { FactionNetworkModal } from './FactionNetworkModal';
import { OfficialRosterModal } from './OfficialRosterModal';
import { AutomationModal } from './AutomationModal';

export function QuickActionsBar() {
  const {
    setShowBuildings, setShowMemorial, setShowEncyclopedia, memorials, buildings, openReplay, chapter,
    advanceDay, resources, automationRules,
  } = useGame();
  const [showOverview, setShowOverview] = useState(false);
  const [showFactionNet, setShowFactionNet] = useState(false);
  const [showRoster, setShowRoster] = useState(false);
  const [showAutomation, setShowAutomation] = useState(false);

  const enabledAutomation = automationRules.filter(r => r.enabled).length;

  const actions = [
    {
      icon: '🏯',
      label: '王朝总览',
      sublabel: '战略视图',
      onClick: () => setShowOverview(true),
      color: '#d4a017',
    },
    {
      icon: '📜',
      label: '花名册',
      sublabel: `${chapter > 2 ? '21' : chapter > 1 ? '13' : '6'} 位在朝`,
      onClick: () => setShowRoster(true),
      color: '#f5e6c8',
      badge: chapter === 2 || chapter === 3,
    },
    {
      icon: '🕸️',
      label: '派系网络',
      sublabel: `${chapter > 1 ? '21' : '6'} 位官员`,
      onClick: () => setShowFactionNet(true),
      color: '#9b59b6',
    },
    {
      icon: '🏛️',
      label: '建筑',
      sublabel: `${buildings.filter(b => b.unlocked).length}/${buildings.length} 已建`,
      onClick: () => setShowBuildings(true),
      color: '#3498db',
    },
    {
      icon: '📖',
      label: '图鉴',
      sublabel: '太史院',
      onClick: () => setShowEncyclopedia(true),
      color: '#1abc9c',
    },
    {
      icon: '📃',
      label: '奏折',
      sublabel: `${memorials.length} 份记录`,
      onClick: () => setShowMemorial(true),
      color: '#1abc9c',
      badge: memorials.length > 0,
    },
    {
      icon: '🔄',
      label: '政务回放',
      sublabel: memorials.length > 0 ? `${memorials.length} 份可回放` : '暂无记录',
      onClick: () => openReplay(),
      color: '#e67e22',
      badge: false,
      disabled: memorials.length === 0,
    },
    {
      icon: '⚙️',
      label: '自动化',
      sublabel: enabledAutomation > 0 ? `${enabledAutomation} 条启用` : '配置规则',
      onClick: () => setShowAutomation(true),
      color: '#1abc9c',
      badge: enabledAutomation > 0,
    },
    {
      icon: '🌅',
      label: '推进一日',
      sublabel: `第${resources.day}日`,
      onClick: advanceDay,
      color: '#9b59b6',
      badge: resources.decree === 0,
    },
  ];

  return (
    <>
      <div
        className="flex items-center gap-1 px-3 py-1.5"
        style={{
          background: 'linear-gradient(to top, rgba(8,3,15,0.98), rgba(12,5,20,0.95))',
          borderTop: '1px solid rgba(212,160,23,0.15)',
        }}
      >
        {actions.map((action) => (
          <motion.button
            key={action.label}
            whileHover={action.disabled ? {} : { scale: 1.05, y: -2 }}
            whileTap={action.disabled ? {} : { scale: 0.95 }}
            onClick={action.disabled ? undefined : action.onClick}
            className="relative flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-lg flex-1"
            style={{
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.06)',
              cursor: action.disabled ? 'not-allowed' : 'pointer',
              transition: 'all 0.15s',
              opacity: action.disabled ? 0.4 : 1,
              minWidth: 0,
            }}
            onMouseEnter={e => {
              if (action.disabled) return;
              e.currentTarget.style.background = `${action.color}11`;
              e.currentTarget.style.borderColor = `${action.color}33`;
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
              e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)';
            }}
          >
            {action.badge && (
              <div
                className="absolute -top-0.5 -right-0.5 rounded-full"
                style={{ width: 7, height: 7, background: '#e74c3c' }}
              />
            )}
            <span style={{ fontSize: '14px' }}>{action.icon}</span>
            <span style={{ color: 'rgba(245,230,200,0.7)', fontSize: '9px', fontWeight: 600, whiteSpace: 'nowrap' }}>{action.label}</span>
            <span style={{ color: 'rgba(245,230,200,0.3)', fontSize: '8px', whiteSpace: 'nowrap' }}>{action.sublabel}</span>
          </motion.button>
        ))}
      </div>

      {showOverview && <DynastyOverviewModal onClose={() => setShowOverview(false)} />}
      {showFactionNet && <FactionNetworkModal onClose={() => setShowFactionNet(false)} />}
      {showRoster && <OfficialRosterModal onClose={() => setShowRoster(false)} />}
      {showAutomation && <AutomationModal onClose={() => setShowAutomation(false)} />}
    </>
  );
}