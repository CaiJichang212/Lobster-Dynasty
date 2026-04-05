from typing import Literal, Optional
from pydantic import BaseModel, Field


class TaskPlanStep(BaseModel):
    step_id: int = Field(..., description="步骤编号")
    action: str = Field(..., description="步骤动作")
    dept: str = Field(..., description="负责部门")
    duration: int = Field(..., ge=1, description="预计耗时")


class TaskPlan(BaseModel):
    plan_id: str = Field(..., description="方案ID")
    title: str = Field(..., description="方案标题")
    description: str = Field(..., description="方案描述")
    steps: list[TaskPlanStep] = Field(default_factory=list, description="执行步骤")
    gold_cost: int = Field(default=0, ge=0, description="金币消耗")
    supply_cost: int = Field(default=0, ge=0, description="物资消耗")
    risk_level: int = Field(default=1, ge=1, le=5, description="风险等级1-5")
    risk_note: str = Field(default="", description="风险评估说明")
    estimated_time: int = Field(default=1, ge=1, description="预计耗时(回合)")
    feasibility_score: float = Field(default=0.0, ge=0, le=100, description="可行性评分")


class PlanEvaluation(BaseModel):
    plan_id: str = Field(..., description="方案ID")
    feasibility: float = Field(..., ge=0, le=100, description="可行性评分")
    risk_score: float = Field(..., ge=0, le=100, description="风险评分")
    resource_efficiency: float = Field(..., ge=0, le=100, description="资源效率")
    time_efficiency: float = Field(..., ge=0, le=100, description="时间效率")
    suggestions: list[str] = Field(default_factory=list, description="改进建议")


ReviewStatus = Literal["approved", "rejected", "conditional"]


class ReviewResult(BaseModel):
    plan_id: str = Field(..., description="方案ID")
    status: ReviewStatus = Field(..., description="审核状态")
    risks: list[str] = Field(default_factory=list, description="识别的风险点")
    logic_flaws: list[str] = Field(default_factory=list, description="逻辑漏洞")
    conditions: list[str] = Field(default_factory=list, description="附加条件")
    comment: str = Field(default="", description="审核意见")
    reviewer: str = Field(..., description="审核官员")


class ExecutionStepResult(BaseModel):
    step_id: int = Field(..., description="步骤编号")
    success: bool = Field(..., description="是否成功")
    quality: float = Field(..., ge=0, le=100, description="质量评分")
    time_used: int = Field(..., ge=0, description="实际耗时")
    issues: list[str] = Field(default_factory=list, description="遇到的问题")


ExecutionGrade = Literal["S", "A", "B", "C", "D", "F"]


class ExecutionResult(BaseModel):
    task_id: str = Field(..., description="任务ID")
    plan_id: str = Field(..., description="执行方案ID")
    success: bool = Field(..., description="是否成功")
    quality_score: float = Field(..., ge=0, le=100, description="质量评分")
    time_score: float = Field(..., ge=0, le=100, description="时效评分")
    risk_score: float = Field(..., ge=0, le=100, description="风险评分")
    efficiency_score: float = Field(..., ge=0, le=100, description="效率评分")
    total_score: float = Field(..., ge=0, le=100, description="综合评分")
    grade: ExecutionGrade = Field(..., description="评级")
    step_results: list[ExecutionStepResult] = Field(default_factory=list, description="步骤执行结果")
    gold_consumed: int = Field(default=0, description="实际金币消耗")
    supply_consumed: int = Field(default=0, description="实际物资消耗")
    time_consumed: int = Field(default=0, description="实际耗时")
    report: str = Field(default="", description="执行报告")
    participants: list[str] = Field(default_factory=list, description="参与官员")


class OfficialPerformance(BaseModel):
    official_id: str = Field(..., description="官员ID")
    official_name: str = Field(..., description="官员姓名")
    role: str = Field(..., description="官员角色")
    contribution: float = Field(..., ge=0, le=100, description="贡献度")
    exp_gained: int = Field(default=0, description="获得经验")
    stamina_cost: int = Field(default=0, description="体力消耗")
