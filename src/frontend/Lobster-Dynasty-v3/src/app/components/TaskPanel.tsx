import { useGame } from '../context/GameContext';
import { Task, PRIORITY_LABELS, PRIORITY_COLORS } from '../data/gameData';
import { motion, AnimatePresence } from 'motion/react';

const RISK_LABELS = ['', '低', '低中', '中', '中高', '高'];
const RISK_COLORS = ['', '#2ecc71', '#1abc9c', '#f39c12', '#e67e22', '#e74c3c'];

function TaskCard({ task, onSelect }: { task: Task; onSelect: () => void }) {
  const priorityColor = PRIORITY_COLORS[task.priority];

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      whileHover={{ scale: 1.01, x: -2 }}
      whileTap={{ scale: 0.99 }}
      onClick={onSelect}
      className="cursor-pointer rounded-lg overflow-hidden mb-2"
      style={{
        background: 'rgba(0,0,0,0.4)',
        border: `1px solid ${priorityColor}44`,
        boxShadow: task.priority === 'urgent' || task.priority === 'national' ? `0 0 10px ${priorityColor}22` : 'none',
      }}
    >
      {/* Priority stripe */}
      <div style={{ height: 2, background: `linear-gradient(to right, ${priorityColor}, transparent)` }} />

      <div className="p-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1">
            <div className="flex items-center gap-1.5 mb-1">
              <span
                style={{
                  color: priorityColor,
                  fontSize: '9px',
                  background: `${priorityColor}22`,
                  padding: '1px 5px',
                  borderRadius: 3,
                  fontWeight: 600,
                }}
              >
                {PRIORITY_LABELS[task.priority]}
              </span>
              {(task.priority === 'urgent' || task.priority === 'national') && (
                <motion.span
                  animate={{ opacity: [1, 0.4, 1] }}
                  transition={{ repeat: Infinity, duration: 1 }}
                  style={{ color: priorityColor, fontSize: '9px' }}
                >
                  ●
                </motion.span>
              )}
            </div>
            <div style={{ color: '#f5e6c8', fontSize: '12px', fontWeight: 600 }}>{task.title}</div>
            <div style={{ color: 'rgba(245,230,200,0.5)', fontSize: '10px', marginTop: 2, lineHeight: 1.4 }}>
              {task.description.slice(0, 50)}…
            </div>
          </div>
        </div>

        {/* Stats row */}
        <div className="flex items-center gap-3 mt-2.5">
          <div className="flex items-center gap-1">
            <span style={{ color: 'rgba(245,230,200,0.4)', fontSize: '9px' }}>复杂度</span>
            <div className="flex gap-0.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  style={{
                    width: 5,
                    height: 5,
                    borderRadius: '50%',
                    background: i < task.complexity ? '#d4a017' : 'rgba(255,255,255,0.1)',
                  }}
                />
              ))}
            </div>
          </div>
          <div className="flex items-center gap-1">
            <span style={{ color: 'rgba(245,230,200,0.4)', fontSize: '9px' }}>风险</span>
            <span style={{ color: RISK_COLORS[task.riskLevel], fontSize: '9px' }}>{RISK_LABELS[task.riskLevel]}</span>
          </div>
          <div className="flex items-center gap-1 ml-auto">
            <span style={{ color: '#f0c040', fontSize: '9px' }}>+{task.goldReward}💰</span>
          </div>
        </div>

        {/* Action button */}
        <button
          className="mt-2.5 w-full py-1.5 rounded text-center"
          style={{
            background: `linear-gradient(135deg, ${priorityColor}22, ${priorityColor}11)`,
            border: `1px solid ${priorityColor}44`,
            color: priorityColor,
            fontSize: '11px',
            fontWeight: 600,
          }}
        >
          发布圣旨 →
        </button>
      </div>
    </motion.div>
  );
}

function EventNotice({ event, onClick }: { event: any; onClick: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="rounded-lg overflow-hidden mb-2 cursor-pointer"
      onClick={onClick}
      style={{
        background: 'rgba(180,20,20,0.15)',
        border: '1px solid rgba(231,76,60,0.5)',
        boxShadow: '0 0 15px rgba(231,76,60,0.2)',
      }}
    >
      <motion.div
        style={{ height: 2, background: 'linear-gradient(to right, #e74c3c, #c0392b)' }}
        animate={{ opacity: [1, 0.5, 1] }}
        transition={{ repeat: Infinity, duration: 1 }}
      />
      <div className="p-3">
        <div className="flex items-center gap-2 mb-1.5">
          <span style={{ fontSize: 16 }}>{event.icon}</span>
          <span style={{ color: '#e74c3c', fontSize: '12px', fontWeight: 700 }}>突发事件</span>
          <motion.span
            animate={{ opacity: [1, 0, 1] }}
            transition={{ repeat: Infinity, duration: 0.8 }}
            style={{ color: '#e74c3c', fontSize: '11px', marginLeft: 'auto' }}
          >
            ● 需处理
          </motion.span>
        </div>
        <div style={{ color: '#f5e6c8', fontSize: '12px', fontWeight: 600 }}>{event.title}</div>
        <div style={{ color: 'rgba(245,230,200,0.6)', fontSize: '10px', marginTop: 2 }}>
          {event.description.slice(0, 60)}…
        </div>
        <button
          className="mt-2 w-full py-1.5 rounded text-center"
          style={{
            background: 'rgba(231,76,60,0.2)',
            border: '1px solid rgba(231,76,60,0.4)',
            color: '#e74c3c',
            fontSize: '11px',
            fontWeight: 600,
          }}
        >
          立即处理 →
        </button>
      </div>
    </motion.div>
  );
}

export function TaskPanel() {
  const { tasks, openTaskFlow, activeEvent, activeTask, memorials } = useGame();

  return (
    <div
      className="flex flex-col h-full"
      style={{
        background: 'linear-gradient(to bottom, rgba(10,4,20,0.95), rgba(8,2,15,0.9))',
        borderLeft: '2px solid rgba(212,160,23,0.2)',
        width: 220,
        flexShrink: 0,
      }}
    >
      {/* Header */}
      <div
        className="px-3 py-2.5 flex items-center gap-2"
        style={{ borderBottom: '1px solid rgba(212,160,23,0.2)' }}
      >
        <span style={{ fontSize: 14 }}>📋</span>
        <span style={{ color: '#d4a017', fontSize: '12px', fontWeight: 700, letterSpacing: 1 }}>政务事件</span>
        {activeEvent && (
          <motion.span
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ repeat: Infinity, duration: 0.8 }}
            className="ml-auto"
            style={{
              color: '#e74c3c',
              fontSize: '10px',
              background: 'rgba(231,76,60,0.2)',
              padding: '1px 5px',
              borderRadius: 4,
            }}
          >
            ⚠ 急报
          </motion.span>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-2" style={{ scrollbarWidth: 'thin', scrollbarColor: 'rgba(212,160,23,0.3) transparent' }}>
        {/* Active event */}
        {activeEvent && (
          <div>
            <div style={{ color: '#e74c3c', fontSize: '10px', marginBottom: 6, letterSpacing: 1 }}>⚠ 突发事件</div>
            <EventNotice event={activeEvent} onClick={() => {}} />
          </div>
        )}

        {/* Current task */}
        {activeTask && (
          <div className="mb-3">
            <div style={{ color: 'rgba(245,230,200,0.4)', fontSize: '10px', marginBottom: 6, letterSpacing: 1 }}>
              当前政务
            </div>
            <div
              className="p-3 rounded-lg"
              style={{
                background: 'rgba(212,160,23,0.08)',
                border: '1px solid rgba(212,160,23,0.3)',
              }}
            >
              <div style={{ color: '#d4a017', fontSize: '10px', marginBottom: 2 }}>
                {activeTask.phase === 'planning' ? '📋 规划中' :
                  activeTask.phase === 'review' ? '🔍 审议中' :
                  activeTask.phase === 'executing' ? '⚡ 执行中' :
                  activeTask.phase === 'memorial' ? '📜 已完成' : '待处理'}
              </div>
              <div style={{ color: '#f5e6c8', fontSize: '12px', fontWeight: 600 }}>{activeTask.title}</div>
              <div className="flex items-center gap-2 mt-1.5">
                {activeTask.phase === 'executing' && (
                  <motion.div
                    className="flex-1 h-1 rounded-full"
                    style={{ background: 'rgba(255,255,255,0.1)' }}
                  >
                    <motion.div
                      className="h-full rounded-full"
                      style={{ background: '#e74c3c' }}
                      initial={{ width: '0%' }}
                      animate={{ width: '100%' }}
                      transition={{ duration: Math.min(activeTask.duration * 0.5, 8), ease: 'linear' }}
                    />
                  </motion.div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Pending tasks */}
        <div style={{ color: 'rgba(245,230,200,0.4)', fontSize: '10px', marginBottom: 6, letterSpacing: 1 }}>
          待办政务
        </div>
        <AnimatePresence>
          {tasks.map(task => (
            <TaskCard
              key={task.id}
              task={task}
              onSelect={() => openTaskFlow(task)}
            />
          ))}
        </AnimatePresence>

        {tasks.length === 0 && !activeTask && (
          <div
            className="py-6 text-center rounded-lg"
            style={{ border: '1px dashed rgba(212,160,23,0.2)', color: 'rgba(245,230,200,0.3)', fontSize: '11px' }}
          >
            暂无待办政务
            <br />
            <span style={{ fontSize: '20px', display: 'block', marginTop: 4 }}>🦞</span>
          </div>
        )}

        {/* Recent memorials */}
        {memorials.length > 0 && (
          <div className="mt-3">
            <div style={{ color: 'rgba(245,230,200,0.4)', fontSize: '10px', marginBottom: 6, letterSpacing: 1 }}>
              近期奏折
            </div>
            {memorials.slice(0, 3).map(m => (
              <div
                key={m.id}
                className="p-2 rounded mb-1.5"
                style={{
                  background: 'rgba(0,0,0,0.3)',
                  border: '1px solid rgba(212,160,23,0.1)',
                  fontSize: '10px',
                }}
              >
                <div className="flex items-center justify-between">
                  <span style={{ color: '#f5e6c8' }}>{m.taskTitle}</span>
                  <span style={{
                    color: m.grade === 'S' ? '#ffd700' : m.grade === 'A' ? '#2ecc71' : m.grade === 'B' ? '#3498db' : m.grade === 'C' ? '#f39c12' : '#e74c3c',
                    fontWeight: 700,
                    fontSize: '12px',
                  }}>{m.grade}</span>
                </div>
                <div style={{ color: 'rgba(245,230,200,0.4)', marginTop: 1 }}>
                  +{m.goldChange}💰 +{m.prestigeChange}⭐
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
