import uuid
from typing import Any

from app.agents.base import BaseAgent
from app.models.official import Official
from app.models.task import Task
from app.schemas.agent import TaskPlan, TaskPlanStep, PlanEvaluation


DIALOGUES = {
    "plan_start": [
        "臣领旨，容臣细细斟酌此事。",
        "此事关系重大，需从长计议。",
        "陛下圣明，此任务臣定当竭尽全力。"
    ],
    "plan_complete": [
        "臣已拟定方案，请陛下过目。",
        "此乃臣之愚见，望陛下明察。",
        "方案已成，请陛下定夺。"
    ],
    "plan_risky": [
        "此方案虽有风险，但收益颇丰。",
        "兵行险着，或可出奇制胜。",
        "险中求胜，乃兵家常道。"
    ],
    "evaluate_good": [
        "此方案可行，臣以为可以施行。",
        "方案周详，当可顺利执行。",
        "臣以为此方案甚佳。"
    ],
    "evaluate_bad": [
        "此方案尚有不足，需再斟酌。",
        "臣以为此方案风险过高。",
        "此方案需重新考量。"
    ]
}

PLAN_PROMPT_TEMPLATE = """你是{dept}的{name}（{title}），现在需要为以下任务制定执行方案：

任务：{task_title}
描述：{task_description}
复杂度：{complexity}/5
风险等级：{risk_level}/5

请根据你的能力（谋略值：{planning}，创造力：{creativity}），生成{strategy}方案。
方案应包含：
1. 方案标题和描述
2. 执行步骤（每步需要哪个部门、耗时多久）
3. 预计资源消耗（金币、粮饷）
4. 风险评估
5. 预计完成时间

请以JSON格式返回方案详情。"""


class ZhongshuAgent(BaseAgent):
    dept_name: str = "中书省"

    @classmethod
    def create_xuanmo(cls, official: Official) -> "ZhongshuAgent":
        return cls(official=official, dept_name="中书省")

    @classmethod
    def create_mozhao(cls, official: Official) -> "ZhongshuAgent":
        return cls(official=official, dept_name="中书省")

    def get_dialogue(self, context: str) -> str:
        import random
        dialogues = DIALOGUES.get(context, DIALOGUES["plan_start"])
        return random.choice(dialogues)

    async def plan_task_with_llm(self, task: Task) -> list[TaskPlan]:
        if not self.is_llm_available():
            return self.plan_task(task)

        plans = []
        num_plans = self._determine_plan_count(task)
        strategies = ["稳健", "激进", "折中"]

        for i in range(num_plans):
            strategy = strategies[i % 3]
            prompt = PLAN_PROMPT_TEMPLATE.format(
                dept=self.dept_name,
                name=self.name,
                title=self.title,
                task_title=task.title,
                task_description=task.description,
                complexity=task.complexity,
                risk_level=task.risk_level,
                planning=self.get_ability("planning"),
                creativity=self.get_ability("creativity"),
                strategy=strategy
            )

            response = await self.ask_llm(prompt)
            plan = self._parse_llm_response(response, task, strategy, i)
            plans.append(plan)

        self.consume_stamina(10 * num_plans)
        return plans

    def plan_task(self, task: Task) -> list[TaskPlan]:
        plans = []
        num_plans = self._determine_plan_count(task)

        for i in range(num_plans):
            plan = self._generate_plan(task, i)
            plans.append(plan)

        self.consume_stamina(10 * num_plans)
        return plans

    def _determine_plan_count(self, task: Task) -> int:
        base_count = 1
        if self.get_ability("creativity") >= 70:
            base_count += 1
        if self.get_ability("planning") >= 70:
            base_count += 1
        if task.complexity >= 4:
            base_count = min(base_count, 3)
        return min(base_count, 3)

    def _parse_llm_response(
        self, response: str, task: Task, strategy: str, plan_index: int
    ) -> TaskPlan:
        plan_id = str(uuid.uuid4())[:8]

        steps = self._generate_steps(task, strategy)
        gold_cost = self._calculate_gold_cost(task, strategy)
        supply_cost = self._calculate_supply_cost(task, strategy)
        risk_level = self._calculate_risk_level(task, strategy)
        estimated_time = self._calculate_time(task, strategy)
        feasibility = self._calculate_feasibility(task, strategy)

        title = f"{strategy}方案"
        description = self._generate_description(task, strategy)
        risk_note = self._generate_risk_note(risk_level, strategy)

        return TaskPlan(
            plan_id=plan_id,
            title=title,
            description=description,
            steps=steps,
            gold_cost=gold_cost,
            supply_cost=supply_cost,
            risk_level=risk_level,
            risk_note=risk_note,
            estimated_time=estimated_time,
            feasibility_score=feasibility
        )

    def _generate_plan(self, task: Task, plan_index: int) -> TaskPlan:
        plan_id = str(uuid.uuid4())[:8]

        strategies = ["稳健", "激进", "折中"]
        strategy = strategies[plan_index % 3]

        steps = self._generate_steps(task, strategy)
        gold_cost = self._calculate_gold_cost(task, strategy)
        supply_cost = self._calculate_supply_cost(task, strategy)
        risk_level = self._calculate_risk_level(task, strategy)
        estimated_time = self._calculate_time(task, strategy)
        feasibility = self._calculate_feasibility(task, strategy)

        title = f"{strategy}方案"
        description = self._generate_description(task, strategy)
        risk_note = self._generate_risk_note(risk_level, strategy)

        return TaskPlan(
            plan_id=plan_id,
            title=title,
            description=description,
            steps=steps,
            gold_cost=gold_cost,
            supply_cost=supply_cost,
            risk_level=risk_level,
            risk_note=risk_note,
            estimated_time=estimated_time,
            feasibility_score=feasibility
        )

    def _generate_steps(self, task: Task, strategy: str) -> list[TaskPlanStep]:
        steps = []
        depts = task.required_depts or ["hubu"]

        if strategy == "稳健":
            for i, dept in enumerate(depts):
                steps.append(TaskPlanStep(
                    step_id=i + 1,
                    action=f"{dept}先行调研评估",
                    dept=dept,
                    duration=2
                ))
            steps.append(TaskPlanStep(
                step_id=len(steps) + 1,
                action="稳步推进执行",
                dept="shangshu",
                duration=task.complexity + 2
            ))
        elif strategy == "激进":
            steps.append(TaskPlanStep(
                step_id=1,
                action="快速动员各部门",
                dept="shangshu",
                duration=1
            ))
            for i, dept in enumerate(depts):
                steps.append(TaskPlanStep(
                    step_id=i + 2,
                    action=f"{dept}全力突击",
                    dept=dept,
                    duration=1
                ))
        else:
            steps.append(TaskPlanStep(
                step_id=1,
                action="初步规划部署",
                dept="shangshu",
                duration=1
            ))
            for i, dept in enumerate(depts):
                steps.append(TaskPlanStep(
                    step_id=i + 2,
                    action=f"{dept}协同执行",
                    dept=dept,
                    duration=2
                ))

        return steps

    def _calculate_gold_cost(self, task: Task, strategy: str) -> int:
        base_cost = task.complexity * 100
        modifier = {"稳健": 0.8, "激进": 1.5, "折中": 1.0}
        cost = int(base_cost * modifier.get(strategy, 1.0))
        return int(self.calculate_modifier(cost, "planning"))

    def _calculate_supply_cost(self, task: Task, strategy: str) -> int:
        base_cost = task.complexity * 50
        modifier = {"稳健": 0.7, "激进": 1.3, "折中": 1.0}
        return int(base_cost * modifier.get(strategy, 1.0))

    def _calculate_risk_level(self, task: Task, strategy: str) -> int:
        base_risk = task.risk_level
        modifier = {"稳健": -1, "激进": 2, "折中": 0}
        risk = base_risk + modifier.get(strategy, 0)
        return max(1, min(5, risk))

    def _calculate_time(self, task: Task, strategy: str) -> int:
        base_time = task.complexity + 2
        modifier = {"稳健": 1.5, "激进": 0.6, "折中": 1.0}
        return int(base_time * modifier.get(strategy, 1.0))

    def _calculate_feasibility(self, task: Task, strategy: str) -> float:
        planning = self.get_ability("planning")
        creativity = self.get_ability("creativity")
        base_score = (planning + creativity) / 2

        modifier = {"稳健": 1.1, "激进": 0.8, "折中": 1.0}
        score = base_score * modifier.get(strategy, 1.0)

        return min(100, max(0, score))

    def _generate_description(self, task: Task, strategy: str) -> str:
        descriptions = {
            "稳健": f"采取稳扎稳打的策略，逐步推进「{task.title}」。注重风险控制，确保万无一失。",
            "激进": f"以雷霆之势快速推进「{task.title}」，争取在最短时间内达成目标。",
            "折中": f"平衡效率与风险，有序推进「{task.title}」，兼顾各方利益。"
        }
        return descriptions.get(strategy, f"执行任务：{task.title}")

    def _generate_risk_note(self, risk_level: int, strategy: str) -> str:
        notes = {
            1: "风险极低，可放心执行。",
            2: "风险较低，需稍加注意。",
            3: "风险中等，需谨慎应对。",
            4: "风险较高，需周密部署。",
            5: "风险极高，务必三思而后行。"
        }
        return notes.get(risk_level, "风险未知")

    def evaluate_plan(self, plan: TaskPlan) -> PlanEvaluation:
        planning = self.get_ability("planning")
        creativity = self.get_ability("creativity")
        risk_control = self.get_ability("risk_control")

        feasibility = self._evaluate_feasibility(plan, planning, creativity)
        risk_score = self._evaluate_risk(plan, risk_control)
        resource_efficiency = self._evaluate_resource_efficiency(plan, planning)
        time_efficiency = self._evaluate_time_efficiency(plan, creativity)

        suggestions = self._generate_suggestions(plan, feasibility, risk_score)

        return PlanEvaluation(
            plan_id=plan.plan_id,
            feasibility=feasibility,
            risk_score=risk_score,
            resource_efficiency=resource_efficiency,
            time_efficiency=time_efficiency,
            suggestions=suggestions
        )

    def _evaluate_feasibility(self, plan: TaskPlan, planning: int, creativity: int) -> float:
        base = (planning + creativity) / 2
        step_bonus = min(len(plan.steps) * 5, 20)
        risk_penalty = plan.risk_level * 5
        return min(100, max(0, base + step_bonus - risk_penalty))

    def _evaluate_risk(self, plan: TaskPlan, risk_control: int) -> float:
        base = 100 - (plan.risk_level * 15)
        control_bonus = (risk_control - 50) / 2
        return min(100, max(0, base + control_bonus))

    def _evaluate_resource_efficiency(self, plan: TaskPlan, planning: int) -> float:
        total_cost = plan.gold_cost + plan.supply_cost
        if total_cost == 0:
            return 100.0
        efficiency = 100 - (total_cost / 100)
        planning_bonus = (planning - 50) / 2
        return min(100, max(0, efficiency + planning_bonus))

    def _evaluate_time_efficiency(self, plan: TaskPlan, creativity: int) -> float:
        base = 100 - (plan.estimated_time * 10)
        creativity_bonus = (creativity - 50) / 2
        return min(100, max(0, base + creativity_bonus))

    def _generate_suggestions(
        self, plan: TaskPlan, feasibility: float, risk_score: float
    ) -> list[str]:
        suggestions = []

        if feasibility < 60:
            suggestions.append("建议增加更多备选方案以提高可行性")
        if plan.risk_level >= 4:
            suggestions.append("建议增加风险应对预案")
        if plan.gold_cost > 500:
            suggestions.append("建议优化资源配置以降低成本")
        if plan.estimated_time > 5:
            suggestions.append("建议压缩执行周期以提高效率")
        if risk_score < 50:
            suggestions.append("建议加强风险控制措施")

        if not suggestions:
            suggestions.append("方案整体可行，建议按计划执行")

        return suggestions
