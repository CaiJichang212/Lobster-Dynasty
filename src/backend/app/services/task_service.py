import random
from typing import Optional

from app.models.task import Task
from app.models.official import Official


class TaskService:
    @staticmethod
    def generate_mock_plans(edict_text: str) -> list[dict]:
        plan_count = random.randint(1, 3)
        plans = []

        plan_templates = [
            {
                "id": f"plan_{i}",
                "title": f"方案{['一', '二', '三'][i]}：{'稳健执行' if i == 0 else '快速推进' if i == 1 else '创新方案'}",
                "description": f"针对「{edict_text[:30]}」的执行方案",
                "steps": [
                    "调研分析现状",
                    "制定详细计划",
                    "调配资源人员",
                    "执行并监督",
                    "总结评估效果",
                ],
                "gold_cost": random.randint(10, 50) * (i + 1),
                "supply_cost": random.randint(5, 20) * (i + 1),
                "risk_note": ["低风险", "中等风险", "较高风险"][min(i, 2)],
                "estimated_time": random.randint(2, 5) + i,
            }
            for i in range(plan_count)
        ]

        plans.extend(plan_templates)
        return plans

    @staticmethod
    def generate_task_plans(task: Task) -> list[dict]:
        plans = []
        complexity = task.complexity
        risk_level = task.risk_level
        title = task.title

        plan_styles = [
            {
                "style": "稳健",
                "risk_modifier": -1,
                "cost_modifier": 1.2,
                "time_modifier": 1.3,
                "success_rate_base": 85,
            },
            {
                "style": "平衡",
                "risk_modifier": 0,
                "cost_modifier": 1.0,
                "time_modifier": 1.0,
                "success_rate_base": 75,
            },
            {
                "style": "激进",
                "risk_modifier": 1,
                "cost_modifier": 0.7,
                "time_modifier": 0.6,
                "success_rate_base": 60,
            },
        ]

        for i, style_config in enumerate(plan_styles):
            plan_id = f"plan_{i + 1}"
            style = style_config["style"]
            risk_mod = style_config["risk_modifier"]
            cost_mod = style_config["cost_modifier"]
            time_mod = style_config["time_modifier"]
            success_base = style_config["success_rate_base"]

            base_gold_cost = 20 + complexity * 15
            base_supply_cost = 10 + complexity * 5
            base_time = 2 + complexity

            gold_cost = int(base_gold_cost * cost_mod * (1 + risk_level * 0.1))
            supply_cost = int(base_supply_cost * cost_mod * (1 + risk_level * 0.05))
            estimated_time = max(1, int(base_time * time_mod))

            adjusted_risk = max(1, min(5, risk_level + risk_mod))
            risk_notes = {
                1: "极低风险，几乎无意外",
                2: "低风险，偶有小问题",
                3: "中等风险，需谨慎行事",
                4: "较高风险，可能遇到阻碍",
                5: "极高风险，需周密准备",
            }

            success_rate = max(30, min(95, success_base - complexity * 5 - risk_level * 5))

            steps = TaskService._generate_plan_steps(style, complexity)

            plan = {
                "id": plan_id,
                "title": f"方案{['一', '二', '三'][i]}：{style}方案",
                "description": f"针对「{title}」的{style}执行方案",
                "style": style,
                "steps": steps,
                "gold_cost": gold_cost,
                "supply_cost": supply_cost,
                "risk_level": adjusted_risk,
                "risk_note": risk_notes.get(adjusted_risk, "风险未知"),
                "estimated_time": estimated_time,
                "success_rate": success_rate,
                "expected_rewards": {
                    "gold": int(gold_cost * 0.5 * (1 + complexity * 0.2)),
                    "prestige": 5 + complexity * 2,
                    "exp": 10 + complexity * 5,
                },
            }
            plans.append(plan)

        return plans

    @staticmethod
    def _generate_plan_steps(style: str, complexity: int) -> list[str]:
        base_steps = {
            "稳健": [
                "详细调研，收集各方信息",
                "制定周密计划，预留缓冲",
                "逐步调配资源，确保充足",
                "分阶段执行，每阶段验收",
                "全程监督，及时调整",
                "总结经验，归档备案",
            ],
            "平衡": [
                "快速调研，把握要点",
                "制定执行计划",
                "调配必要资源",
                "按计划执行",
                "监督进度",
                "总结评估",
            ],
            "激进": [
                "快速判断形势",
                "制定核心方案",
                "集中资源投入",
                "快速推进执行",
                "问题即时处理",
            ],
        }

        steps = base_steps.get(style, base_steps["平衡"])

        if complexity <= 2:
            return steps[:4]
        elif complexity <= 4:
            return steps[:5]
        else:
            return steps

    @staticmethod
    def calculate_task_score(task: Task, official: Optional[Official] = None) -> int:
        quality_score = 50
        timeliness_score = 50
        risk_score = 50
        efficiency_score = 50

        if official:
            quality_score = min(100, 40 + official.execution // 2 + official.creativity // 4)
            timeliness_score = min(100, 40 + official.efficiency // 2 + official.discipline // 4)
            risk_score = min(100, 40 + official.risk_control // 2 + official.planning // 4)
            efficiency_score = min(100, 40 + official.efficiency // 2 + official.execution // 4)

        quality_score += random.randint(-10, 10)
        timeliness_score += random.randint(-10, 10)
        risk_score += random.randint(-10, 10)
        efficiency_score += random.randint(-10, 10)

        quality_score = max(0, min(100, quality_score))
        timeliness_score = max(0, min(100, timeliness_score))
        risk_score = max(0, min(100, risk_score))
        efficiency_score = max(0, min(100, efficiency_score))

        final_score = (
            quality_score * 0.40
            + timeliness_score * 0.25
            + risk_score * 0.20
            + efficiency_score * 0.15
        )

        return int(final_score)

    @staticmethod
    def calculate_rewards(task: Task, score: int) -> dict:
        base_gold = 20
        base_prestige = 5
        base_exp = 10

        score_multiplier = score / 100

        gold_reward = int(base_gold * score_multiplier * (1 + task.complexity * 0.2))
        prestige_reward = int(base_prestige * score_multiplier * (1 + task.risk_level * 0.1))
        exp_reward = int(base_exp * score_multiplier * (1 + task.complexity * 0.3))

        if score >= 90:
            gold_reward = int(gold_reward * 1.5)
            prestige_reward = int(prestige_reward * 1.5)
        elif score >= 80:
            gold_reward = int(gold_reward * 1.2)
            prestige_reward = int(prestige_reward * 1.2)

        return {
            "gold": gold_reward,
            "prestige": prestige_reward,
            "exp": exp_reward,
        }

    @staticmethod
    def calculate_grade(score: int) -> str:
        if score >= 90:
            return "S"
        elif score >= 75:
            return "A"
        elif score >= 60:
            return "B"
        elif score >= 40:
            return "C"
        else:
            return "D"

    @staticmethod
    def generate_memorial_text(task: Task, grade: str) -> str:
        grade_descriptions = {
            "S": "圆满完成，堪称典范",
            "A": "执行出色，成果显著",
            "B": "顺利完成，中规中矩",
            "C": "勉强完成，有待改进",
            "D": "执行不力，需加反省",
        }

        grade_tones = {
            "S": "臣不胜荣幸，幸不辱命。",
            "A": "臣已尽力，幸得圆满。",
            "B": "臣已遵旨办理，请陛下圣裁。",
            "C": "臣才疏学浅，恳请陛下宽恕。",
            "D": "臣办事不力，请陛下降罪。",
        }

        description = grade_descriptions.get(grade, "未知评级")
        tone = grade_tones.get(grade, "")

        memorial = f"""【奏折】

臣谨奏：

关于「{task.title}」一事，臣已遵旨办理完毕。

【任务详情】
{task.description}

【执行经过】
经臣悉心筹划，调派人员，历时{task.duration if task.duration else '数日'}，终得完成。

【结果评定】
评级：{grade}级
评语：{description}

{tone}

臣 {'张居正' if not task.execution_official_id else '承办官员'} 谨奏
"""

        return memorial.strip()

    @staticmethod
    def generate_memorial(task: Task, score: int, rewards: dict) -> str:
        grade = TaskService.calculate_grade(score)

        grade_descriptions = {
            "S": "圆满完成，堪称典范",
            "A": "执行出色，成果显著",
            "B": "顺利完成，中规中矩",
            "C": "勉强完成，有待改进",
            "D": "执行不力，需加反省",
        }

        summary = f"""
【任务奏折】
任务：{task.title}
评级：{grade}级（{score}分）
评语：{grade_descriptions.get(grade, '未知评级')}

【奖惩详情】
获得金币：+{rewards['gold']}
获得威望：+{rewards['prestige']}
官员经验：+{rewards['exp']}

【执行摘要】
任务历经规划、审议、执行三阶段，最终{'圆满' if score >= 80 else '顺利' if score >= 60 else '勉强'}完成。
""".strip()

        return summary

    @staticmethod
    def estimate_task_duration(task: Task, official: Optional[Official] = None) -> int:
        base_duration = 2 + task.complexity

        if task.time_limit == "urgent":
            base_duration = max(1, base_duration - 1)
        elif task.time_limit == "relaxed":
            base_duration += 1

        if official:
            efficiency_bonus = official.efficiency / 100
            base_duration = max(1, int(base_duration * (1 - efficiency_bonus * 0.3)))

        return base_duration

    @staticmethod
    def calculate_stamina_cost(task: Task) -> int:
        base_cost = 10
        complexity_cost = task.complexity * 5
        risk_cost = task.risk_level * 3

        if task.time_limit == "urgent":
            base_cost += 10

        return base_cost + complexity_cost + risk_cost

    @staticmethod
    def check_official_suitable(task: Task, official: Official) -> dict:
        required_depts = task.required_depts or []
        is_suitable_dept = not required_depts or official.dept in required_depts

        relevant_stats = []
        if "planning" in str(task.required_depts) or task.phase == "planning":
            relevant_stats.append(official.planning)
        if "review" in str(task.required_depts) or task.phase == "review":
            relevant_stats.append(official.review)
        if "execution" in str(task.required_depts) or task.phase == "execution":
            relevant_stats.append(official.execution)

        if not relevant_stats:
            relevant_stats = [official.planning, official.execution, official.review]

        avg_stat = sum(relevant_stats) / len(relevant_stats) if relevant_stats else 50

        suitability_score = avg_stat
        if is_suitable_dept:
            suitability_score += 10

        if official.stamina < 20:
            suitability_score -= 20

        return {
            "is_suitable": suitability_score >= 50 and official.stamina >= 20,
            "suitability_score": min(100, max(0, suitability_score)),
            "dept_match": is_suitable_dept,
            "stamina_warning": official.stamina < 30,
            "recommended": suitability_score >= 70,
        }
