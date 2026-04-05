import random
from typing import Any

from app.agents.base import BaseAgent
from app.models.official import Official
from app.models.task import Task
from app.schemas.agent import (
    TaskPlan,
    ExecutionResult,
    ExecutionStepResult,
    ExecutionGrade,
    OfficialPerformance
)


DIALOGUES = {
    "execute_start": [
        "臣领旨，即刻调度六部执行此任务。",
        "尚书省听令，各部即刻行动。",
        "臣当竭力协调各部，确保任务顺利完成。"
    ],
    "execute_success": [
        "任务圆满完成，各部配合默契。",
        "幸不辱命，任务已顺利执行。",
        "执行完毕，成果斐然。"
    ],
    "execute_partial": [
        "任务大体完成，但仍有瑕疵。",
        "执行过程略有波折，但总体尚可。",
        "虽有不足，但任务已基本完成。"
    ],
    "execute_failed": [
        "任务执行受阻，臣请罪。",
        "执行不力，臣难辞其咎。",
        "任务未能完成，臣愿领罚。"
    ],
    "coordinate": [
        "各部听令，协同作战。",
        "协调六部，统筹全局。",
        "分工明确，各司其职。"
    ]
}

SIX_MINISTRIES = ["hubu", "gongbu", "xingbu", "libu", "bingbu", "rebu"]


class ShangshuAgent(BaseAgent):
    dept_name: str = "尚书省"

    @classmethod
    def create_chichao(cls, official: Official) -> "ShangshuAgent":
        return cls(official=official, dept_name="尚书省")

    @classmethod
    def create_chigang(cls, official: Official) -> "ShangshuAgent":
        return cls(official=official, dept_name="尚书省")

    def get_dialogue(self, context: str) -> str:
        dialogues = DIALOGUES.get(context, DIALOGUES["execute_start"])
        return random.choice(dialogues)

    def execute_task(
        self, task: Task, plan: TaskPlan, officials: list[Official] | None = None
    ) -> ExecutionResult:
        step_results = self._execute_steps(task, plan, officials)
        scores = self._calculate_scores(task, plan, step_results)
        grade = self._determine_grade(scores["total"])
        report = self._generate_report(task, plan, step_results, grade)

        self.consume_stamina(15)

        return ExecutionResult(
            task_id=task.id,
            plan_id=plan.plan_id,
            success=scores["total"] >= 60,
            quality_score=scores["quality"],
            time_score=scores["time"],
            risk_score=scores["risk"],
            efficiency_score=scores["efficiency"],
            total_score=scores["total"],
            grade=grade,
            step_results=step_results,
            gold_consumed=self._calculate_actual_gold(plan, scores),
            supply_consumed=self._calculate_actual_supply(plan, scores),
            time_consumed=self._calculate_actual_time(step_results),
            report=report,
            participants=[o.name for o in officials] if officials else [self.name]
        )

    def _execute_steps(
        self, task: Task, plan: TaskPlan, officials: list[Official] | None
    ) -> list[ExecutionStepResult]:
        results = []
        execution = self.get_ability("execution")
        efficiency = self.get_ability("efficiency")

        for step in plan.steps:
            step_official = self._find_official_for_dept(officials, step.dept)
            step_ability = self._get_step_ability(step_official, step.dept)

            base_quality = (execution + step_ability) / 2
            quality_modifier = random.uniform(0.9, 1.1)
            quality = min(100, max(0, base_quality * quality_modifier))

            base_time = step.duration
            time_modifier = 1.0 - (efficiency - 50) / 200
            actual_time = max(1, int(base_time * time_modifier * random.uniform(0.8, 1.2)))

            success = quality >= 40
            issues = []
            if quality < 60:
                issues.append(f"步骤{step.step_id}执行质量欠佳")
            if actual_time > step.duration:
                issues.append(f"步骤{step.step_id}耗时超出预期")

            results.append(ExecutionStepResult(
                step_id=step.step_id,
                success=success,
                quality=quality,
                time_used=actual_time,
                issues=issues
            ))

        return results

    def _find_official_for_dept(
        self, officials: list[Official] | None, dept: str
    ) -> Official | None:
        if not officials:
            return None
        for official in officials:
            if official.dept == dept or official.role == dept:
                return official
        return officials[0] if officials else None

    def _get_step_ability(self, official: Official | None, dept: str) -> int:
        if official is None:
            return 50

        ability_map = {
            "hubu": "execution",
            "gongbu": "engineering",
            "xingbu": "strictness",
            "libu": "diplomacy",
            "bingbu": "execution",
            "rebu": "diplomacy"
        }
        ability_name = ability_map.get(dept, "execution")
        return getattr(official, ability_name, 50)

    def _calculate_scores(
        self, task: Task, plan: TaskPlan, step_results: list[ExecutionStepResult]
    ) -> dict[str, float]:
        quality = self._calculate_quality_score(step_results)
        time = self._calculate_time_score(plan, step_results)
        risk = self._calculate_risk_score(plan, step_results)
        efficiency = self._calculate_efficiency_score(plan, step_results)

        weights = {"quality": 0.35, "time": 0.25, "risk": 0.2, "efficiency": 0.2}
        total = (
            quality * weights["quality"] +
            time * weights["time"] +
            risk * weights["risk"] +
            efficiency * weights["efficiency"]
        )

        return {
            "quality": quality,
            "time": time,
            "risk": risk,
            "efficiency": efficiency,
            "total": total
        }

    def _calculate_quality_score(self, step_results: list[ExecutionStepResult]) -> float:
        if not step_results:
            return 0.0
        return sum(r.quality for r in step_results) / len(step_results)

    def _calculate_time_score(
        self, plan: TaskPlan, step_results: list[ExecutionStepResult]
    ) -> float:
        if not step_results:
            return 0.0
        actual_time = sum(r.time_used for r in step_results)
        expected_time = plan.estimated_time

        if actual_time <= expected_time:
            return 100.0
        else:
            ratio = expected_time / actual_time
            return max(0, ratio * 100)

    def _calculate_risk_score(
        self, plan: TaskPlan, step_results: list[ExecutionStepResult]
    ) -> float:
        base_score = 100 - (plan.risk_level * 15)
        failed_steps = sum(1 for r in step_results if not r.success)
        penalty = failed_steps * 10
        return max(0, base_score - penalty)

    def _calculate_efficiency_score(
        self, plan: TaskPlan, step_results: list[ExecutionStepResult]
    ) -> float:
        if not step_results:
            return 0.0

        success_rate = sum(1 for r in step_results if r.success) / len(step_results)
        avg_quality = self._calculate_quality_score(step_results)

        return success_rate * 50 + avg_quality * 0.5

    def _determine_grade(self, total_score: float) -> ExecutionGrade:
        if total_score >= 95:
            return "S"
        elif total_score >= 85:
            return "A"
        elif total_score >= 70:
            return "B"
        elif total_score >= 60:
            return "C"
        elif total_score >= 40:
            return "D"
        else:
            return "F"

    def _calculate_actual_gold(self, plan: TaskPlan, scores: dict) -> int:
        efficiency_factor = scores["efficiency"] / 100
        return int(plan.gold_cost * (1.5 - efficiency_factor * 0.5))

    def _calculate_actual_supply(self, plan: TaskPlan, scores: dict) -> int:
        efficiency_factor = scores["efficiency"] / 100
        return int(plan.supply_cost * (1.5 - efficiency_factor * 0.5))

    def _calculate_actual_time(self, step_results: list[ExecutionStepResult]) -> int:
        return sum(r.time_used for r in step_results)

    def _generate_report(
        self,
        task: Task,
        plan: TaskPlan,
        step_results: list[ExecutionStepResult],
        grade: ExecutionGrade
    ) -> str:
        success_count = sum(1 for r in step_results if r.success)
        total_steps = len(step_results)

        if grade in ["S", "A"]:
            context = "execute_success"
        elif grade in ["B", "C"]:
            context = "execute_partial"
        else:
            context = "execute_failed"

        base_report = self.get_dialogue(context)

        details = f"\n执行详情：共{total_steps}个步骤，成功{success_count}个。"
        issues = [issue for r in step_results for issue in r.issues]
        if issues:
            details += f"\n遇到问题：{'；'.join(issues[:3])}"

        return base_report + details

    def calculate_result(
        self, task: Task, officials: list[Official], execution_result: ExecutionResult
    ) -> list[OfficialPerformance]:
        performances = []

        for official in officials:
            contribution = self._calculate_contribution(official, execution_result)
            exp_gained = self._calculate_exp_gain(
                official, execution_result, contribution
            )
            stamina_cost = self._calculate_stamina_cost(official, execution_result)

            performances.append(OfficialPerformance(
                official_id=official.id,
                official_name=official.name,
                role=official.role,
                contribution=contribution,
                exp_gained=exp_gained,
                stamina_cost=stamina_cost
            ))

        return performances

    def _calculate_contribution(
        self, official: Official, result: ExecutionResult
    ) -> float:
        base_contribution = result.total_score * 0.5

        if official.role in ["shangshu", "zhongshu", "menxia"]:
            base_contribution *= 1.2

        execution_bonus = (official.execution - 50) / 2
        efficiency_bonus = (official.efficiency - 50) / 2

        return min(100, max(0, base_contribution + execution_bonus + efficiency_bonus))

    def _calculate_exp_gain(
        self, official: Official, result: ExecutionResult, contribution: float
    ) -> int:
        base_exp = {
            "S": 100,
            "A": 80,
            "B": 60,
            "C": 40,
            "D": 20,
            "F": 10
        }

        exp = base_exp.get(result.grade, 10)
        exp = int(exp * (contribution / 100))
        exp = int(exp * (1 + (official.level - 1) * 0.1))

        return exp

    def _calculate_stamina_cost(
        self, official: Official, result: ExecutionResult
    ) -> int:
        base_cost = 10
        time_cost = result.time_consumed * 2
        grade_modifier = {"S": 0.8, "A": 0.9, "B": 1.0, "C": 1.1, "D": 1.2, "F": 1.3}

        modifier = grade_modifier.get(result.grade, 1.0)
        return int((base_cost + time_cost) * modifier)
