import { useState, useEffect } from "react";
import { useGame } from "../context/GameContext";
import { motion, AnimatePresence } from "motion/react";
import { Official } from "../data/gameData";
import {
  GRADE_COLORS,
  PRIORITY_LABELS,
  PRIORITY_COLORS,
} from "../data/gameData";

const PHASE_STEPS = ["规划", "审议", "执行", "奏折"];
const PHASE_ORDER: Record<string, number> = {
  planning: 0,
  review: 1,
  executing: 2,
  memorial: 3,
};

// Rarity star display
function RarityStars({
  rarity,
  color,
}: {
  rarity: number;
  color: string;
}) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: rarity }).map((_, i) => (
        <span key={i} style={{ color, fontSize: "8px" }}>
          ★
        </span>
      ))}
    </div>
  );
}

// Official card for selection
function OfficialCard({
  official,
  statKey,
  statLabel,
  isSelected,
  onSelect,
}: {
  official: Official;
  statKey: "planning" | "review" | "execution";
  statLabel: string;
  isSelected: boolean;
  onSelect: (id: string) => void;
}) {
  const stat = official[statKey] as number;
  const isBusy = official.busy;

  return (
    <motion.div
      whileHover={!isBusy ? { scale: 1.02, y: -1 } : {}}
      whileTap={!isBusy ? { scale: 0.98 } : {}}
      onClick={() => !isBusy && onSelect(official.id)}
      className="relative rounded-xl cursor-pointer overflow-hidden"
      style={{
        background: isBusy
          ? "rgba(0,0,0,0.2)"
          : isSelected
            ? `linear-gradient(135deg, ${official.color}22, ${official.color}0a)`
            : "rgba(0,0,0,0.3)",
        border: `1.5px solid ${isBusy ? "rgba(255,255,255,0.05)" : isSelected ? official.color : "rgba(255,255,255,0.08)"}`,
        boxShadow: isSelected
          ? `0 0 16px ${official.color}33`
          : "none",
        opacity: isBusy ? 0.45 : 1,
        cursor: isBusy ? "not-allowed" : "pointer",
        padding: "10px 12px",
        minWidth: 0,
      }}
    >
      {/* Selected indicator */}
      {isSelected && !isBusy && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute top-2 right-2 flex items-center justify-center rounded-full"
          style={{
            width: 16,
            height: 16,
            background: official.color,
            fontSize: "9px",
            color: "#000",
            fontWeight: 700,
          }}
        >
          ✓
        </motion.div>
      )}

      {/* Busy badge */}
      {isBusy && (
        <div
          className="absolute top-2 right-2 rounded px-1.5 py-0.5"
          style={{
            background: "rgba(255,100,100,0.15)",
            border: "1px solid rgba(255,100,100,0.3)",
            fontSize: "9px",
            color: "#e74c3c",
          }}
        >
          占用中
        </div>
      )}

      {/* Avatar + Info */}
      <div className="flex items-start gap-2.5">
        <div
          className="flex items-center justify-center rounded-lg flex-shrink-0"
          style={{
            width: 38,
            height: 38,
            background: `${official.color}18`,
            border: `1px solid ${official.color}44`,
            fontSize: "22px",
          }}
        >
          {official.avatar}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 mb-0.5">
            <span
              style={{
                color: isBusy
                  ? "rgba(245,230,200,0.35)"
                  : "#f5e6c8",
                fontSize: "13px",
                fontWeight: 600,
              }}
            >
              {official.name}
            </span>
            <span
              className="px-1.5 py-0.5 rounded"
              style={{
                background: `${official.color}18`,
                color: official.color,
                fontSize: "9px",
                fontWeight: 600,
                opacity: isBusy ? 0.5 : 1,
              }}
            >
              Lv{official.level}
            </span>
          </div>
          <div
            style={{
              color: "rgba(245,230,200,0.45)",
              fontSize: "10px",
              marginBottom: 4,
            }}
          >
            {official.title} · {official.dept}
          </div>
          <RarityStars
            rarity={official.rarity}
            color={isBusy ? "#555" : official.color}
          />
        </div>
      </div>

      {/* Stat bar */}
      <div className="mt-2.5">
        <div className="flex items-center justify-between mb-1">
          <span
            style={{
              color: "rgba(245,230,200,0.45)",
              fontSize: "9px",
            }}
          >
            {statLabel}
          </span>
          <span
            style={{
              color: isBusy
                ? "rgba(245,230,200,0.25)"
                : official.color,
              fontSize: "11px",
              fontWeight: 700,
            }}
          >
            {stat}
          </span>
        </div>
        <div
          className="h-1 rounded-full"
          style={{ background: "rgba(255,255,255,0.08)" }}
        >
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${stat}%` }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="h-full rounded-full"
            style={{
              background: isBusy
                ? "rgba(255,255,255,0.15)"
                : official.color,
            }}
          />
        </div>
      </div>

      {/* Personality tag */}
      <div
        className="mt-2 px-2 py-1 rounded text-center"
        style={{
          background: "rgba(255,255,255,0.03)",
          fontSize: "9px",
          color: "rgba(245,230,200,0.35)",
        }}
      >
        {official.personality}
      </div>
    </motion.div>
  );
}

// Official selector section
function OfficialSelector({
  title,
  subtitle,
  officials,
  statKey,
  statLabel,
  selectedId,
  onSelect,
  accentColor,
  stepIcon,
}: {
  title: string;
  subtitle: string;
  officials: Official[];
  statKey: "planning" | "review" | "execution";
  statLabel: string;
  selectedId: string | null;
  onSelect: (id: string) => void;
  accentColor: string;
  stepIcon: string;
}) {
  const selectedOfficial = officials.find(
    (o) => o.id === selectedId,
  );
  const available = officials.filter((o) => !o.busy);

  return (
    <div
      className="rounded-xl p-4 mb-4"
      style={{
        background: `${accentColor}08`,
        border: `1px solid ${accentColor}25`,
      }}
    >
      {/* Header */}
      <div className="flex items-center gap-2 mb-3">
        <span style={{ fontSize: "15px" }}>{stepIcon}</span>
        <div>
          <div
            style={{
              color: accentColor,
              fontSize: "12px",
              fontWeight: 700,
            }}
          >
            {title}
          </div>
          <div
            style={{
              color: "rgba(245,230,200,0.4)",
              fontSize: "10px",
            }}
          >
            {subtitle}
          </div>
        </div>
        {selectedOfficial && (
          <motion.div
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            className="ml-auto flex items-center gap-1.5 px-2.5 py-1 rounded-lg"
            style={{
              background: `${selectedOfficial.color}18`,
              border: `1px solid ${selectedOfficial.color}44`,
            }}
          >
            <span style={{ fontSize: "12px" }}>
              {selectedOfficial.avatar}
            </span>
            <span
              style={{
                color: selectedOfficial.color,
                fontSize: "11px",
                fontWeight: 600,
              }}
            >
              {selectedOfficial.name}
            </span>
            <span
              style={{
                color: "rgba(245,230,200,0.4)",
                fontSize: "9px",
              }}
            >
              已选
            </span>
          </motion.div>
        )}
      </div>

      {available.length === 0 ? (
        <div
          className="text-center py-3 rounded-lg"
          style={{
            background: "rgba(0,0,0,0.3)",
            color: "rgba(245,230,200,0.3)",
            fontSize: "11px",
          }}
        >
          ⚠ 暂无可用官员，所有人均已出勤
        </div>
      ) : (
        <div
          className="grid gap-2"
          style={{
            gridTemplateColumns: `repeat(${Math.min(officials.length, 3)}, 1fr)`,
          }}
        >
          {officials.map((official) => (
            <OfficialCard
              key={official.id}
              official={official}
              statKey={statKey}
              statLabel={statLabel}
              isSelected={selectedId === official.id}
              onSelect={onSelect}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function TaskFlowModal() {
  const {
    activeTask,
    showTaskFlow,
    closeTaskFlow,
    submitPlan,
    approveReview,
    rejectReview,
    startExecution,
    approveExecution,
    skipToIdle,
    resources,
    officials,
    officialAssignments,
  } = useGame();

  const [selectedPlan, setSelectedPlan] = useState<
    number | null
  >(null);
  const [selectedPlanningId, setSelectedPlanningId] = useState<
    string | null
  >(null);
  const [selectedReviewId, setSelectedReviewId] = useState<
    string | null
  >(null);
  const [selectedExecutionId, setSelectedExecutionId] =
    useState<string | null>(null);
  const [executionStarted, setExecutionStarted] =
    useState(false);

  // Reset local selections whenever a new task is loaded
  useEffect(() => {
    setSelectedPlan(null);
    setSelectedPlanningId(null);
    setSelectedReviewId(null);
    setSelectedExecutionId(null);
    setExecutionStarted(false);
  }, [activeTask?.id]);

  if (!showTaskFlow || !activeTask) return null;

  const phase = activeTask.phase;
  const currentStep = PHASE_ORDER[phase] ?? 0;

  // Filter officials by role
  const zhongshuOfficials = officials.filter(
    (o) => o.role === "zhongshu",
  );
  const menxiaOfficials = officials.filter(
    (o) => o.role === "menxia",
  );
  const shangshuOfficials = officials.filter(
    (o) => o.role === "shangshu",
  );

  // Resolve selected official objects
  const planningOfficial = officials.find(
    (o) =>
      o.id ===
      (selectedPlanningId ?? officialAssignments.planning),
  );
  const reviewOfficial = officials.find(
    (o) =>
      o.id === (selectedReviewId ?? officialAssignments.review),
  );
  const executionOfficial = officials.find(
    (o) =>
      o.id ===
      (selectedExecutionId ?? officialAssignments.execution),
  );

  const handleStartExecution = () => {
    if (!selectedExecutionId) return;
    setExecutionStarted(true);
    startExecution(selectedExecutionId);
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center"
        style={{
          background: "rgba(0,0,0,0.75)",
          backdropFilter: "blur(4px)",
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) closeTaskFlow();
        }}
      >
        <motion.div
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.9, y: 20 }}
          className="relative rounded-2xl overflow-hidden"
          style={{
            width: 680,
            maxHeight: "88vh",
            background:
              "linear-gradient(135deg, rgba(12,6,22,0.99), rgba(18,8,30,0.99))",
            border: "1px solid rgba(212,160,23,0.3)",
            boxShadow:
              "0 20px 80px rgba(0,0,0,0.9), 0 0 40px rgba(212,160,23,0.1)",
          }}
        >
          {/* Decorative top border */}
          <div
            style={{
              height: 3,
              background:
                "linear-gradient(to right, transparent, #d4a017, #f0c040, #d4a017, transparent)",
            }}
          />

          {/* Header */}
          <div
            className="px-6 py-4 flex items-start justify-between"
            style={{
              borderBottom: "1px solid rgba(212,160,23,0.2)",
            }}
          >
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span style={{ fontSize: "18px" }}>📜</span>
                <h2 style={{ color: "#f5e6c8", margin: 0 }}>
                  {activeTask.title}
                </h2>
                <span
                  style={{
                    color: PRIORITY_COLORS[activeTask.priority],
                    fontSize: "10px",
                    background: `${PRIORITY_COLORS[activeTask.priority]}22`,
                    padding: "2px 7px",
                    borderRadius: 4,
                    fontWeight: 600,
                  }}
                >
                  {PRIORITY_LABELS[activeTask.priority]}
                </span>
              </div>
              <p
                style={{
                  color: "rgba(245,230,200,0.6)",
                  fontSize: "12px",
                  margin: 0,
                  maxWidth: 480,
                  lineHeight: 1.5,
                }}
              >
                {activeTask.description}
              </p>
            </div>
            <button
              onClick={closeTaskFlow}
              className="flex items-center justify-center rounded-lg"
              style={{
                width: 32,
                height: 32,
                background: "rgba(255,255,255,0.05)",
                color: "rgba(245,230,200,0.5)",
                border: "1px solid rgba(255,255,255,0.1)",
                fontSize: "14px",
              }}
            >
              ✕
            </button>
          </div>

          {/* Progress Steps */}
          <div
            className="px-6 py-3"
            style={{
              borderBottom: "1px solid rgba(212,160,23,0.1)",
            }}
          >
            <div className="flex items-center justify-between">
              {PHASE_STEPS.map((step, i) => (
                <div
                  key={step}
                  className="flex items-center flex-1"
                >
                  <div className="flex flex-col items-center">
                    <div
                      className="flex items-center justify-center rounded-full"
                      style={{
                        width: 28,
                        height: 28,
                        background:
                          i <= currentStep
                            ? "rgba(212,160,23,0.2)"
                            : "rgba(255,255,255,0.05)",
                        border: `2px solid ${i <= currentStep ? "#d4a017" : "rgba(255,255,255,0.1)"}`,
                        color:
                          i <= currentStep
                            ? "#d4a017"
                            : "rgba(245,230,200,0.3)",
                        fontSize: "11px",
                        fontWeight: 700,
                      }}
                    >
                      {i < currentStep ? "✓" : i + 1}
                    </div>
                    <span
                      style={{
                        color:
                          i <= currentStep
                            ? "#d4a017"
                            : "rgba(245,230,200,0.3)",
                        fontSize: "10px",
                        marginTop: 3,
                      }}
                    >
                      {step}
                    </span>
                  </div>
                  {i < PHASE_STEPS.length - 1 && (
                    <div
                      className="flex-1 h-0.5 mx-2"
                      style={{
                        background:
                          i < currentStep
                            ? "#d4a017"
                            : "rgba(255,255,255,0.08)",
                      }}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Content area */}
          <div
            className="overflow-y-auto"
            style={{
              maxHeight: "62vh",
              scrollbarWidth: "thin",
              scrollbarColor:
                "rgba(212,160,23,0.3) transparent",
            }}
          >
            <AnimatePresence mode="wait">
              {/* ── PLANNING PHASE ── */}
              {phase === "planning" && (
                <motion.div
                  key="planning"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="p-6"
                >
                  {/* Step 1: Select official */}
                  <OfficialSelector
                    title="第一步：指派中书省官员"
                    subtitle="规划能力越高，方案质量评分越强"
                    officials={zhongshuOfficials}
                    statKey="planning"
                    statLabel="规划能力"
                    selectedId={selectedPlanningId}
                    onSelect={setSelectedPlanningId}
                    accentColor="#1abc9c"
                    stepIcon="📋"
                  />

                  {/* Step 2: Select plan */}
                  <div
                    className="rounded-xl p-4 mb-4"
                    style={{
                      background: "rgba(212,160,23,0.06)",
                      border: "1px solid rgba(212,160,23,0.18)",
                      opacity: selectedPlanningId ? 1 : 0.45,
                    }}
                  >
                    <div className="flex items-center gap-2 mb-3">
                      <span style={{ fontSize: "15px" }}>
                        📑
                      </span>
                      <div>
                        <div
                          style={{
                            color: "#d4a017",
                            fontSize: "12px",
                            fontWeight: 700,
                          }}
                        >
                          第二步：选择执行方案
                        </div>
                        <div
                          style={{
                            color: "rgba(245,230,200,0.4)",
                            fontSize: "10px",
                          }}
                        >
                          {selectedPlanningId
                            ? `由 ${planningOfficial?.name} 呈献上三套方案，请陛下御览定夺`
                            : "请先指派中书省官员"}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      {activeTask.plans?.map((plan, i) => (
                        <motion.div
                          key={plan.id}
                          whileHover={
                            selectedPlanningId
                              ? { scale: 1.01 }
                              : {}
                          }
                          whileTap={
                            selectedPlanningId
                              ? { scale: 0.99 }
                              : {}
                          }
                          onClick={() =>
                            selectedPlanningId &&
                            setSelectedPlan(i)
                          }
                          className="p-3.5 rounded-xl"
                          style={{
                            background:
                              selectedPlan === i
                                ? "rgba(26,188,156,0.15)"
                                : "rgba(0,0,0,0.3)",
                            border: `1px solid ${selectedPlan === i ? "#1abc9c" : "rgba(255,255,255,0.08)"}`,
                            boxShadow:
                              selectedPlan === i
                                ? "0 0 15px rgba(26,188,156,0.2)"
                                : "none",
                            cursor: selectedPlanningId
                              ? "pointer"
                              : "default",
                          }}
                        >
                          <div className="flex items-start justify-between mb-1.5">
                            <div className="flex items-center gap-2">
                              <div
                                className="flex items-center justify-center rounded-full"
                                style={{
                                  width: 22,
                                  height: 22,
                                  background:
                                    selectedPlan === i
                                      ? "#1abc9c"
                                      : "rgba(255,255,255,0.1)",
                                  color:
                                    selectedPlan === i
                                      ? "#000"
                                      : "rgba(245,230,200,0.5)",
                                  fontSize: "10px",
                                  fontWeight: 700,
                                }}
                              >
                                {i === 0
                                  ? "稳"
                                  : i === 1
                                    ? "快"
                                    : "险"}
                              </div>
                              <span
                                style={{
                                  color: "#f5e6c8",
                                  fontSize: "13px",
                                  fontWeight: 600,
                                }}
                              >
                                {plan.title}
                              </span>
                            </div>
                            <div className="text-right">
                              <div
                                style={{
                                  color: "#f0c040",
                                  fontSize: "11px",
                                }}
                              >
                                -{plan.goldCost}💰
                              </div>
                              <div
                                style={{
                                  color: "#e67e22",
                                  fontSize: "10px",
                                }}
                              >
                                -{plan.supplyCost}🌾
                              </div>
                            </div>
                          </div>
                          <p
                            style={{
                              color: "rgba(245,230,200,0.6)",
                              fontSize: "11px",
                              margin: "0 0 6px 0",
                              lineHeight: 1.5,
                            }}
                          >
                            {plan.description}
                          </p>
                          <div className="flex flex-wrap gap-1.5 mb-2">
                            {plan.steps.map((step, si) => (
                              <div
                                key={si}
                                className="flex items-start gap-1"
                              >
                                <span
                                  style={{
                                    color: "#d4a017",
                                    fontSize: "10px",
                                    flexShrink: 0,
                                  }}
                                >
                                  {si + 1}.
                                </span>
                                <span
                                  style={{
                                    color:
                                      "rgba(245,230,200,0.65)",
                                    fontSize: "10px",
                                  }}
                                >
                                  {step}
                                </span>
                              </div>
                            ))}
                          </div>
                          <div
                            className="px-2 py-1.5 rounded flex items-center gap-1.5"
                            style={{
                              background:
                                "rgba(255,150,0,0.08)",
                              border:
                                "1px solid rgba(255,150,0,0.2)",
                            }}
                          >
                            <span
                              style={{
                                color: "#e67e22",
                                fontSize: "10px",
                              }}
                            >
                              ⚠
                            </span>
                            <span
                              style={{
                                color: "#e67e22",
                                fontSize: "10px",
                              }}
                            >
                              {plan.riskNote}
                            </span>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>

                  {/* Action bar */}
                  <div className="flex items-center gap-3 mt-2">
                    <div
                      style={{
                        color: "rgba(245,230,200,0.4)",
                        fontSize: "11px",
                      }}
                    >
                      当前资源：💰{resources.gold} · 🌾
                      {resources.supply}
                    </div>
                    <button
                      onClick={() =>
                        selectedPlan !== null &&
                        selectedPlanningId &&
                        submitPlan(
                          selectedPlan,
                          selectedPlanningId,
                        )
                      }
                      disabled={
                        selectedPlan === null ||
                        !selectedPlanningId
                      }
                      className="ml-auto px-5 py-2.5 rounded-lg"
                      style={{
                        background:
                          selectedPlan !== null &&
                          selectedPlanningId
                            ? "linear-gradient(135deg, #1abc9c, #16a085)"
                            : "rgba(255,255,255,0.05)",
                        color:
                          selectedPlan !== null &&
                          selectedPlanningId
                            ? "#000"
                            : "rgba(245,230,200,0.3)",
                        fontSize: "13px",
                        fontWeight: 700,
                        cursor:
                          selectedPlan !== null &&
                          selectedPlanningId
                            ? "pointer"
                            : "not-allowed",
                        border: "none",
                      }}
                    >
                      {!selectedPlanningId
                        ? "请先指派规划官员"
                        : selectedPlan === null
                          ? "请选择方案"
                          : "提交门下省审议 →"}
                    </button>
                  </div>
                </motion.div>
              )}

              {/* ── REVIEW PHASE ── */}
              {phase === "review" && (
                <motion.div
                  key="review"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="p-6"
                >
                  {/* Official selector */}
                  <OfficialSelector
                    title="指派门下省审议官员"
                    subtitle="审议能力越高，风险控制评分越强"
                    officials={menxiaOfficials}
                    statKey="review"
                    statLabel="审议能力"
                    selectedId={selectedReviewId}
                    onSelect={setSelectedReviewId}
                    accentColor="#9b59b6"
                    stepIcon="🔍"
                  />

                  {/* Review content */}
                  <div
                    className="p-4 rounded-xl mb-4"
                    style={{
                      background: "rgba(155,89,182,0.1)",
                      border: "1px solid rgba(155,89,182,0.3)",
                      opacity: selectedReviewId ? 1 : 0.5,
                    }}
                  >
                    <div
                      style={{
                        color: "#9b59b6",
                        fontSize: "12px",
                        fontWeight: 600,
                        marginBottom: 8,
                      }}
                    >
                      {selectedReviewId
                        ? `${reviewOfficial?.name} 的审议意见`
                        : "等待官员审议…"}
                    </div>
                    <div className="space-y-3">
                      <div className="flex items-start gap-2.5">
                        <span
                          style={{
                            color: "#e74c3c",
                            fontSize: "14px",
                            flexShrink: 0,
                          }}
                        >
                          ⚠
                        </span>
                        <div>
                          <div
                            style={{
                              color: "#f5e6c8",
                              fontSize: "12px",
                              fontWeight: 600,
                            }}
                          >
                            风险提示
                          </div>
                          <div
                            style={{
                              color: "rgba(245,230,200,0.65)",
                              fontSize: "11px",
                              lineHeight: 1.6,
                              marginTop: 2,
                            }}
                          >
                            {activeTask.riskLevel >= 3
                              ? `此方案风险度达到${activeTask.riskLevel}级，若失败将损失稳定度并触发连锁事件。建议提前预备应急方案。`
                              : "风险处于可控范围内，建议按计划推进。"}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-start gap-2.5">
                        <span
                          style={{
                            color: "#f39c12",
                            fontSize: "14px",
                            flexShrink: 0,
                          }}
                        >
                          📊
                        </span>
                        <div>
                          <div
                            style={{
                              color: "#f5e6c8",
                              fontSize: "12px",
                              fontWeight: 600,
                            }}
                          >
                            资源评估
                          </div>
                          <div
                            style={{
                              color: "rgba(245,230,200,0.65)",
                              fontSize: "11px",
                              lineHeight: 1.6,
                              marginTop: 2,
                            }}
                          >
                            {resources.gold < 150
                              ? "当前国库储备偏低，建议保留足够应急资金，审慎消耗。"
                              : "资源状况尚可，可以支持本次任务执行。"}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-start gap-2.5">
                        <span
                          style={{
                            color: "#2ecc71",
                            fontSize: "14px",
                            flexShrink: 0,
                          }}
                        >
                          ✓
                        </span>
                        <div>
                          <div
                            style={{
                              color: "#f5e6c8",
                              fontSize: "12px",
                              fontWeight: 600,
                            }}
                          >
                            建议
                          </div>
                          <div
                            style={{
                              color: "rgba(245,230,200,0.65)",
                              fontSize: "11px",
                              lineHeight: 1.6,
                              marginTop: 2,
                            }}
                          >
                            {activeTask.complexity <= 2
                              ? "方案逻辑通顺，建议批准执行。"
                              : "方案结构合理，建议加强六部协调，确保各环节无缝衔接。"}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {selectedReviewId && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      style={{
                        color: "rgba(245,230,200,0.35)",
                        fontSize: "11px",
                        marginBottom: 16,
                        textAlign: "center",
                      }}
                    >
                      「
                      {activeTask.riskLevel >= 3
                        ? "此事风险极高，臣不敢轻易放行。"
                        : "方案可行，臣无异议，请陛下定夺。"}
                      」
                      <br />
                      —— {reviewOfficial?.name}
                    </motion.div>
                  )}

                  <div className="flex gap-3">
                    <button
                      onClick={rejectReview}
                      className="flex-1 py-2.5 rounded-lg"
                      style={{
                        background: "rgba(231,76,60,0.1)",
                        border: "1px solid rgba(231,76,60,0.3)",
                        color: "#e74c3c",
                        fontSize: "13px",
                        fontWeight: 600,
                      }}
                    >
                      打回重议
                    </button>
                    <button
                      onClick={() =>
                        selectedReviewId &&
                        approveReview(selectedReviewId)
                      }
                      disabled={!selectedReviewId}
                      className="flex-1 py-2.5 rounded-lg"
                      style={{
                        background: selectedReviewId
                          ? "linear-gradient(135deg, rgba(212,160,23,0.3), rgba(240,192,64,0.2))"
                          : "rgba(255,255,255,0.04)",
                        border: `1px solid ${selectedReviewId ? "rgba(212,160,23,0.5)" : "rgba(255,255,255,0.08)"}`,
                        color: selectedReviewId
                          ? "#f0c040"
                          : "rgba(245,230,200,0.25)",
                        fontSize: "13px",
                        fontWeight: 700,
                        cursor: selectedReviewId
                          ? "pointer"
                          : "not-allowed",
                      }}
                    >
                      {selectedReviewId
                        ? "朕准了！批准执行 →"
                        : "请先指派审议官员"}
                    </button>
                  </div>
                </motion.div>
              )}

              {/* ── EXECUTING PHASE ── */}
              {phase === "executing" && (
                <motion.div
                  key="executing"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="p-6"
                >
                  {!executionStarted ? (
                    <>
                      {/* Official selector */}
                      <OfficialSelector
                        title="指派尚书省官员发令执行"
                        subtitle="执行能力越高，速度与效率评分越强"
                        officials={shangshuOfficials}
                        statKey="execution"
                        statLabel="执行能力"
                        selectedId={selectedExecutionId}
                        onSelect={setSelectedExecutionId}
                        accentColor="#e74c3c"
                        stepIcon="⚡"
                      />

                      {/* Summary of assigned officials */}
                      <div
                        className="p-3.5 rounded-xl mb-4"
                        style={{
                          background: "rgba(0,0,0,0.3)",
                          border:
                            "1px solid rgba(255,255,255,0.06)",
                        }}
                      >
                        <div
                          style={{
                            color: "rgba(245,230,200,0.4)",
                            fontSize: "11px",
                            marginBottom: 8,
                          }}
                        >
                          三省指派确认
                        </div>
                        <div className="flex gap-3">
                          {[
                            {
                              label: "中书省（规划）",
                              official: planningOfficial,
                              color: "#1abc9c",
                              icon: "📋",
                            },
                            {
                              label: "门下省（审议）",
                              official: reviewOfficial,
                              color: "#9b59b6",
                              icon: "🔍",
                            },
                            {
                              label: "尚书省（执行）",
                              official:
                                executionOfficial ?? null,
                              color: "#e74c3c",
                              icon: "⚡",
                            },
                          ].map(
                            ({
                              label,
                              official: off,
                              color,
                              icon,
                            }) => (
                              <div
                                key={label}
                                className="flex-1 p-2.5 rounded-lg text-center"
                                style={{
                                  background: off
                                    ? `${color}12`
                                    : "rgba(0,0,0,0.2)",
                                  border: `1px solid ${off ? `${color}30` : "rgba(255,255,255,0.05)"}`,
                                }}
                              >
                                <div
                                  style={{
                                    fontSize: "14px",
                                    marginBottom: 3,
                                  }}
                                >
                                  {off ? off.avatar : icon}
                                </div>
                                <div
                                  style={{
                                    color: off
                                      ? color
                                      : "rgba(245,230,200,0.2)",
                                    fontSize: "11px",
                                    fontWeight: 600,
                                  }}
                                >
                                  {off ? off.name : "待指派"}
                                </div>
                                <div
                                  style={{
                                    color:
                                      "rgba(245,230,200,0.3)",
                                    fontSize: "9px",
                                    marginTop: 2,
                                  }}
                                >
                                  {label}
                                </div>
                              </div>
                            ),
                          )}
                        </div>
                      </div>

                      <button
                        onClick={handleStartExecution}
                        disabled={!selectedExecutionId}
                        className="w-full py-3 rounded-xl"
                        style={{
                          background: selectedExecutionId
                            ? "linear-gradient(135deg, rgba(231,76,60,0.4), rgba(192,57,43,0.3))"
                            : "rgba(255,255,255,0.04)",
                          border: `1px solid ${selectedExecutionId ? "rgba(231,76,60,0.5)" : "rgba(255,255,255,0.08)"}`,
                          color: selectedExecutionId
                            ? "#ff6b6b"
                            : "rgba(245,230,200,0.25)",
                          fontSize: "14px",
                          fontWeight: 700,
                          cursor: selectedExecutionId
                            ? "pointer"
                            : "not-allowed",
                        }}
                      >
                        {selectedExecutionId
                          ? `⚡ 令 ${executionOfficial?.name} 统筹六部，发令执行！`
                          : "请先指派尚书省执行官员"}
                      </button>
                    </>
                  ) : (
                    <>
                      {/* Assigned officials summary bar */}
                      <div className="flex gap-2 mb-4">
                        {[
                          {
                            off: planningOfficial,
                            color: "#1abc9c",
                            role: "规划",
                          },
                          {
                            off: reviewOfficial,
                            color: "#9b59b6",
                            role: "审议",
                          },
                          {
                            off: executionOfficial,
                            color: "#e74c3c",
                            role: "执行",
                          },
                        ]
                          .filter((x) => x.off)
                          .map(({ off, color, role }) => (
                            <div
                              key={role}
                              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg flex-1"
                              style={{
                                background: `${color}12`,
                                border: `1px solid ${color}30`,
                              }}
                            >
                              <span
                                style={{ fontSize: "14px" }}
                              >
                                {off!.avatar}
                              </span>
                              <div>
                                <div
                                  style={{
                                    color,
                                    fontSize: "11px",
                                    fontWeight: 600,
                                  }}
                                >
                                  {off!.name}
                                </div>
                                <div
                                  style={{
                                    color:
                                      "rgba(245,230,200,0.3)",
                                    fontSize: "9px",
                                  }}
                                >
                                  {role}
                                </div>
                              </div>
                            </div>
                          ))}
                      </div>

                      {/* Execution header */}
                      <div className="flex items-center gap-2 mb-4">
                        <span style={{ fontSize: "16px" }}>
                          ⚡
                        </span>
                        <span
                          style={{
                            color: "#e74c3c",
                            fontSize: "13px",
                            fontWeight: 600,
                          }}
                        >
                          {executionOfficial?.name ?? "尚书省"}{" "}
                          正在调度六部
                        </span>
                      </div>

                      <div className="space-y-3 mb-6">
                        {[
                          {
                            name: "中书省",
                            color: "#1abc9c",
                            status: "已完成规划",
                            done: true,
                          },
                          {
                            name: "门下省",
                            color: "#9b59b6",
                            status: "审议已通过",
                            done: true,
                          },
                          {
                            name: "尚书省",
                            color: "#e74c3c",
                            status: "正在协调各部",
                            done: false,
                            active: true,
                          },
                          {
                            name: "户部",
                            color: "#f39c12",
                            status: "核算资源中…",
                            done: false,
                            active:
                              activeTask.requiredDepts.includes(
                                "hubu",
                              ),
                          },
                          {
                            name: "工部",
                            color: "#2ecc71",
                            status: "技术支援准备",
                            done: false,
                            active:
                              activeTask.requiredDepts.includes(
                                "gongbu",
                              ),
                          },
                          {
                            name: "礼部",
                            color: "#3498db",
                            status: "外事对接中",
                            done: false,
                            active: false,
                          },
                        ].map((dept, i) => (
                          <div
                            key={dept.name}
                            className="flex items-center gap-3"
                          >
                            <motion.div
                              className="w-2 h-2 rounded-full"
                              style={{
                                background: dept.done
                                  ? "#2ecc71"
                                  : dept.active
                                    ? dept.color
                                    : "rgba(255,255,255,0.15)",
                              }}
                              animate={
                                dept.active && !dept.done
                                  ? {
                                      scale: [1, 1.3, 1],
                                      opacity: [1, 0.7, 1],
                                    }
                                  : {}
                              }
                              transition={{
                                repeat: Infinity,
                                duration: 0.8,
                              }}
                            />
                            <div className="flex-1">
                              <div className="flex items-center justify-between">
                                <span
                                  style={{
                                    color: dept.done
                                      ? "#2ecc71"
                                      : dept.active
                                        ? dept.color
                                        : "rgba(245,230,200,0.3)",
                                    fontSize: "12px",
                                    fontWeight: 600,
                                  }}
                                >
                                  {dept.name}
                                </span>
                                <span
                                  style={{
                                    color:
                                      "rgba(245,230,200,0.4)",
                                    fontSize: "10px",
                                  }}
                                >
                                  {dept.status}
                                </span>
                              </div>
                              <div
                                className="h-0.5 mt-1.5"
                                style={{
                                  background:
                                    "rgba(255,255,255,0.05)",
                                }}
                              >
                                {(dept.done || dept.active) && (
                                  <motion.div
                                    className="h-full"
                                    style={{
                                      background: dept.color,
                                    }}
                                    initial={{
                                      width: dept.done
                                        ? "100%"
                                        : "0%",
                                    }}
                                    animate={{
                                      width: dept.done
                                        ? "100%"
                                        : ["0%", "80%"],
                                    }}
                                    transition={{
                                      duration: 3 + i * 0.5,
                                      ease: "easeInOut",
                                    }}
                                  />
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>

                      <div
                        className="p-3 rounded-lg mb-4 text-center"
                        style={{
                          background: "rgba(231,76,60,0.08)",
                          border:
                            "1px solid rgba(231,76,60,0.2)",
                        }}
                      >
                        <motion.div
                          animate={{ opacity: [1, 0.6, 1] }}
                          transition={{
                            repeat: Infinity,
                            duration: 1.5,
                          }}
                          style={{
                            color: "#e74c3c",
                            fontSize: "12px",
                          }}
                        >
                          ⚡ 六部全力运转中，请稍候结果……
                        </motion.div>
                      </div>

                      <button
                        onClick={skipToIdle}
                        className="w-full py-2 rounded-lg"
                        style={{
                          background: "rgba(255,255,255,0.05)",
                          border:
                            "1px solid rgba(255,255,255,0.1)",
                          color: "rgba(245,230,200,0.4)",
                          fontSize: "11px",
                        }}
                      >
                        快速结算（跳过动画）
                      </button>
                    </>
                  )}
                </motion.div>
              )}

              {/* ── MEMORIAL PHASE ── */}
              {phase === "memorial" && (
                <motion.div
                  key="memorial"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="p-6"
                >
                  {/* Assigned officials mini summary */}
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex gap-2 mb-5"
                  >
                    {[
                      {
                        off:
                          planningOfficial ??
                          officials.find(
                            (o) =>
                              o.id ===
                              officialAssignments.planning,
                          ),
                        color: "#1abc9c",
                        role: "规划",
                        stat: "planning" as const,
                      },
                      {
                        off:
                          reviewOfficial ??
                          officials.find(
                            (o) =>
                              o.id ===
                              officialAssignments.review,
                          ),
                        color: "#9b59b6",
                        role: "审议",
                        stat: "review" as const,
                      },
                      {
                        off:
                          executionOfficial ??
                          officials.find(
                            (o) =>
                              o.id ===
                              officialAssignments.execution,
                          ),
                        color: "#e74c3c",
                        role: "执行",
                        stat: "execution" as const,
                      },
                    ]
                      .filter((x) => x.off)
                      .map(({ off, color, role, stat }) => (
                        <div
                          key={role}
                          className="flex-1 flex items-center gap-2 px-2.5 py-2 rounded-lg"
                          style={{
                            background: `${color}10`,
                            border: `1px solid ${color}25`,
                          }}
                        >
                          <span style={{ fontSize: "16px" }}>
                            {off!.avatar}
                          </span>
                          <div>
                            <div
                              style={{
                                color,
                                fontSize: "11px",
                                fontWeight: 600,
                              }}
                            >
                              {off!.name}
                            </div>
                            <div
                              style={{
                                color: "rgba(245,230,200,0.35)",
                                fontSize: "9px",
                              }}
                            >
                              {role} · {(off as any)[stat]}
                            </div>
                          </div>
                        </div>
                      ))}
                  </motion.div>

                  <div className="text-center mb-6">
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 2.4 }}
                      transition={{
                        type: "spring",
                        delay: 0.1,
                      }}
                      style={{
                        fontSize: "20px",
                        marginBottom: 8,
                        display: "inline-block",
                        lineHeight: 1,
                        transformOrigin: "center center",
                        imageRendering: "crisp-edges",
                        WebkitFontSmoothing: "antialiased",
                      }}
                    >
                      {activeTask.grade === "S" ||
                      activeTask.grade === "A"
                        ? "🏆"
                        : activeTask.grade === "D"
                          ? "💀"
                          : "📜"}
                    </motion.div>
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2 }}
                    >
                      <div
                        style={{
                          color: "rgba(245,230,200,0.6)",
                          fontSize: "12px",
                          marginBottom: 4,
                        }}
                      >
                        政务评定
                      </div>
                      <div
                        style={{
                          fontSize: "48px",
                          fontWeight: 900,
                          color:
                            GRADE_COLORS[
                              activeTask.grade || "B"
                            ],
                          textShadow: `0 0 30px ${GRADE_COLORS[activeTask.grade || "B"]}66`,
                          lineHeight: 1,
                        }}
                      >
                        {activeTask.grade}
                      </div>
                      <div
                        style={{
                          color: "rgba(245,230,200,0.5)",
                          fontSize: "12px",
                          marginTop: 4,
                        }}
                      >
                        综合评分：{activeTask.score} / 100
                      </div>
                    </motion.div>
                  </div>

                  {/* Reward details */}
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="p-4 rounded-xl mb-4"
                    style={{
                      background: "rgba(212,160,23,0.08)",
                      border: "1px solid rgba(212,160,23,0.25)",
                    }}
                  >
                    <div
                      style={{
                        color: "#d4a017",
                        fontSize: "12px",
                        fontWeight: 600,
                        marginBottom: 8,
                      }}
                    >
                      奖励结算
                    </div>
                    <div className="grid grid-cols-3 gap-4 text-center">
                      <div>
                        <div style={{ fontSize: "20px" }}>
                          💰
                        </div>
                        <div
                          style={{
                            color: "#f0c040",
                            fontSize: "14px",
                            fontWeight: 700,
                          }}
                        >
                          +
                          {Math.floor(
                            activeTask.goldReward *
                              (activeTask.grade === "S"
                                ? 1.3
                                : activeTask.grade === "A"
                                  ? 1.0
                                  : activeTask.grade === "B"
                                    ? 1.0
                                    : activeTask.grade === "C"
                                      ? 0.8
                                      : 0.5),
                          )}
                        </div>
                        <div
                          style={{
                            color: "rgba(245,230,200,0.4)",
                            fontSize: "10px",
                          }}
                        >
                          国库金
                        </div>
                      </div>
                      <div>
                        <div style={{ fontSize: "20px" }}>
                          ⭐
                        </div>
                        <div
                          style={{
                            color: "#9b59b6",
                            fontSize: "14px",
                            fontWeight: 700,
                          }}
                        >
                          +
                          {Math.floor(
                            activeTask.prestigeReward *
                              (activeTask.grade === "S"
                                ? 1.3
                                : 1.0),
                          )}
                        </div>
                        <div
                          style={{
                            color: "rgba(245,230,200,0.4)",
                            fontSize: "10px",
                          }}
                        >
                          威望
                        </div>
                      </div>
                      <div>
                        <div style={{ fontSize: "20px" }}>
                          📊
                        </div>
                        <div
                          style={{
                            color: "#2ecc71",
                            fontSize: "14px",
                            fontWeight: 700,
                          }}
                        >
                          +{activeTask.expReward}
                        </div>
                        <div
                          style={{
                            color: "rgba(245,230,200,0.4)",
                            fontSize: "10px",
                          }}
                        >
                          官员经验
                        </div>
                      </div>
                    </div>
                  </motion.div>

                  {/* Score breakdown */}
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="p-3 rounded-xl mb-5"
                    style={{
                      background: "rgba(0,0,0,0.3)",
                      border:
                        "1px solid rgba(255,255,255,0.06)",
                    }}
                  >
                    <div
                      style={{
                        color: "rgba(245,230,200,0.4)",
                        fontSize: "11px",
                        marginBottom: 6,
                        letterSpacing: 1,
                      }}
                    >
                      评分维度
                    </div>
                    {[
                      {
                        label: "任务质量",
                        weight: "40%",
                        score:
                          70 + Math.floor(Math.random() * 25),
                        note: `规划·${planningOfficial?.name ?? "—"}`,
                      },
                      {
                        label: "时效完成",
                        weight: "25%",
                        score:
                          65 + Math.floor(Math.random() * 30),
                        note: `执行·${executionOfficial?.name ?? "—"}`,
                      },
                      {
                        label: "风险控制",
                        weight: "20%",
                        score:
                          60 + Math.floor(Math.random() * 35),
                        note: `审议·${reviewOfficial?.name ?? "—"}`,
                      },
                      {
                        label: "资源效率",
                        weight: "15%",
                        score:
                          55 + Math.floor(Math.random() * 40),
                        note: "",
                      },
                    ].map((item) => (
                      <div
                        key={item.label}
                        className="flex items-center gap-2 mb-1.5"
                      >
                        <span
                          style={{
                            color: "rgba(245,230,200,0.5)",
                            fontSize: "10px",
                            width: 54,
                          }}
                        >
                          {item.label}
                        </span>
                        <span
                          style={{
                            color: "rgba(245,230,200,0.3)",
                            fontSize: "9px",
                            width: 28,
                          }}
                        >
                          {item.weight}
                        </span>
                        <div
                          className="flex-1 h-1 rounded-full"
                          style={{
                            background:
                              "rgba(255,255,255,0.08)",
                          }}
                        >
                          <motion.div
                            className="h-full rounded-full"
                            style={{
                              background:
                                item.score >= 80
                                  ? "#2ecc71"
                                  : item.score >= 60
                                    ? "#f39c12"
                                    : "#e74c3c",
                            }}
                            initial={{ width: 0 }}
                            animate={{
                              width: `${item.score}%`,
                            }}
                            transition={{
                              delay: 0.5,
                              duration: 0.8,
                              ease: "easeOut",
                            }}
                          />
                        </div>
                        <span
                          style={{
                            color: "#f5e6c8",
                            fontSize: "10px",
                            width: 22,
                            textAlign: "right",
                          }}
                        >
                          {item.score}
                        </span>
                        {item.note && (
                          <span
                            style={{
                              color: "rgba(245,230,200,0.25)",
                              fontSize: "9px",
                              width: 60,
                            }}
                          >
                            {item.note}
                          </span>
                        )}
                      </div>
                    ))}
                  </motion.div>

                  <button
                    onClick={approveExecution}
                    className="w-full py-3 rounded-xl"
                    style={{
                      background:
                        "linear-gradient(135deg, rgba(212,160,23,0.3), rgba(240,192,64,0.2))",
                      border: "1px solid rgba(212,160,23,0.5)",
                      color: "#f0c040",
                      fontSize: "14px",
                      fontWeight: 700,
                    }}
                  >
                    批阅奏折，继续治国 ✓
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}