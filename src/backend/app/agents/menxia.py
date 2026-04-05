import random
from typing import Any

from app.agents.base import BaseAgent
from app.models.official import Official
from app.schemas.agent import TaskPlan, ReviewResult, ReviewStatus


DIALOGUES = {
    "review_start": [
        "臣领旨，当仔细审核此方案。",
        "门下省职责所在，臣必严加审查。",
        "此方案臣当细细斟酌，不敢有丝毫懈怠。"
    ],
    "review_approved": [
        "经臣审核，此方案可行，准予施行。",
        "方案周详，无重大疏漏，臣以为可予通过。",
        "审核完毕，此方案合乎法度。"
    ],
    "review_rejected": [
        "此方案漏洞甚多，臣以为应当打回重拟。",
        "风险过高，臣不敢苟同，请陛下明察。",
        "此方案有违祖制，臣以为不可行。"
    ],
    "review_conditional": [
        "此方案尚可，但需附加若干条件方可施行。",
        "方案大体可行，但需补充完善部分细节。",
        "臣以为可予通过，但需注意若干事项。"
    ],
    "risk_identified": [
        "臣发现若干风险隐患，需加以防范。",
        "此中风险不可不察。",
        "臣以为此处需格外谨慎。"
    ]
}


class MenxiaAgent(BaseAgent):
    dept_name: str = "门下省"

    @classmethod
    def create_shuangqian(cls, official: Official) -> "MenxiaAgent":
        return cls(official=official, dept_name="门下省")

    @classmethod
    def create_xuanjian(cls, official: Official) -> "MenxiaAgent":
        return cls(official=official, dept_name="门下省")

    def get_dialogue(self, context: str) -> str:
        dialogues = DIALOGUES.get(context, DIALOGUES["review_start"])
        return random.choice(dialogues)

    def review_plan(self, plan: TaskPlan) -> ReviewResult:
        risks = self.identify_risks(plan)
        logic_flaws = self._identify_logic_flaws(plan)
        conditions = self._generate_conditions(plan, risks)

        status = self._determine_status(plan, risks, logic_flaws)
        comment = self._generate_comment(status, risks, logic_flaws)

        self.consume_stamina(8)

        return ReviewResult(
            plan_id=plan.plan_id,
            status=status,
            risks=risks,
            logic_flaws=logic_flaws,
            conditions=conditions,
            comment=comment,
            reviewer=self.name
        )

    def identify_risks(self, plan: TaskPlan) -> list[str]:
        risks = []
        review_ability = self.get_ability("review")
        risk_control = self.get_ability("risk_control")

        if plan.risk_level >= 4:
            risks.append(f"方案风险等级较高（{plan.risk_level}级），可能造成重大损失")

        if plan.gold_cost > 500:
            risks.append(f"金币消耗较大（{plan.gold_cost}），需确保国库充盈")

        if plan.supply_cost > 300:
            risks.append(f"物资消耗较多（{plan.supply_cost}），需提前储备")

        if plan.estimated_time > 5:
            risks.append(f"执行周期较长（{plan.estimated_time}回合），期间变数较多")

        if len(plan.steps) > 5:
            risks.append("步骤繁杂，协调难度较大")

        for step in plan.steps:
            if step.duration > 3:
                risks.append(f"步骤{step.step_id}耗时过长，可能成为瓶颈")

        if risk_control >= 70:
            additional_risks = self._deep_risk_analysis(plan)
            risks.extend(additional_risks)

        return risks

    def _identify_logic_flaws(self, plan: TaskPlan) -> list[str]:
        flaws = []
        strictness = self.get_ability("strictness")

        if not plan.steps:
            flaws.append("方案缺少具体执行步骤")

        dept_set = set()
        for step in plan.steps:
            if step.dept in dept_set:
                flaws.append(f"部门{step.dept}被多次分配任务，可能造成资源冲突")
            dept_set.add(step.dept)

        if plan.feasibility_score < 50:
            flaws.append("方案可行性评分过低，逻辑可能存在问题")

        if strictness >= 70:
            for i, step in enumerate(plan.steps[:-1]):
                next_step = plan.steps[i + 1]
                if step.dept != next_step.dept and step.duration < 2:
                    flaws.append(f"步骤{step.step_id}到{next_step.step_id}的部门衔接可能过于仓促")

        return flaws

    def _generate_conditions(self, plan: TaskPlan, risks: list[str]) -> list[str]:
        conditions = []

        if plan.risk_level >= 3:
            conditions.append("需制定详细的风险应对预案")

        if plan.gold_cost > 300:
            conditions.append("需确保国库储备充足后方可执行")

        if len(plan.steps) > 3:
            conditions.append("需设立专项协调机制")

        if risks:
            conditions.append("需定期汇报执行进度，及时应对风险")

        return conditions

    def _determine_status(
        self, plan: TaskPlan, risks: list[str], logic_flaws: list[str]
    ) -> ReviewStatus:
        review = self.get_ability("review")
        strictness = self.get_ability("strictness")

        risk_penalty = len(risks) * 10
        flaw_penalty = len(logic_flaws) * 15

        threshold = 100 - (strictness - 50) / 2
        score = plan.feasibility_score - risk_penalty - flaw_penalty

        if score >= threshold:
            return "approved"
        elif score >= threshold - 30:
            return "conditional"
        else:
            return "rejected"

    def _generate_comment(
        self, status: ReviewStatus, risks: list[str], logic_flaws: list[str]
    ) -> str:
        if status == "approved":
            return self.get_dialogue("review_approved")
        elif status == "rejected":
            base = self.get_dialogue("review_rejected")
            if logic_flaws:
                return f"{base} 主要问题：{'；'.join(logic_flaws[:2])}"
            return base
        else:
            base = self.get_dialogue("review_conditional")
            if risks:
                return f"{base} 需注意：{'；'.join(risks[:2])}"
            return base

    def _deep_risk_analysis(self, plan: TaskPlan) -> list[str]:
        additional_risks = []

        if plan.risk_level >= 2:
            additional_risks.append("建议设置备用方案以应对突发情况")

        total_duration = sum(step.duration for step in plan.steps)
        if total_duration > plan.estimated_time:
            additional_risks.append(
                f"步骤总耗时（{total_duration}）超过预计时间，需重新评估"
            )

        if plan.feasibility_score < 70 and plan.risk_level >= 3:
            additional_risks.append("可行性偏低且风险较高，建议重新规划")

        return additional_risks
