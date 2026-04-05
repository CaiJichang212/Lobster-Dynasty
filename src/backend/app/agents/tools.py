import json
from typing import Any, Dict, List, Optional

from langchain_core.tools import tool


@tool
def analyze_task(task_description: str, context: Optional[str] = None) -> str:
    """分析任务，提取关键信息和需求。

    Args:
        task_description: 任务描述
        context: 可选的上下文信息

    Returns:
        JSON格式的任务分析结果
    """
    analysis = {
        "task_type": _classify_task(task_description),
        "key_entities": _extract_entities(task_description),
        "requirements": _extract_requirements(task_description),
        "priority": _assess_priority(task_description),
        "complexity": _assess_complexity(task_description),
        "context": context,
    }
    return json.dumps(analysis, ensure_ascii=False, indent=2)


@tool
def assess_risk(
    policy_description: str,
    current_state: Optional[Dict[str, Any]] = None,
) -> str:
    """评估政策或决策的风险。

    Args:
        policy_description: 政策描述
        current_state: 当前游戏状态

    Returns:
        JSON格式的风险评估结果
    """
    risk_factors = _identify_risk_factors(policy_description, current_state or {})
    risk_level = _calculate_risk_level(risk_factors)

    assessment = {
        "risk_level": risk_level,
        "risk_factors": risk_factors,
        "mitigation_strategies": _generate_mitigation_strategies(risk_factors),
        "warnings": _generate_warnings(risk_level, risk_factors),
    }
    return json.dumps(assessment, ensure_ascii=False, indent=2)


@tool
def calculate_resources(
    action_plan: str,
    available_resources: Dict[str, int],
) -> str:
    """计算执行计划所需的资源。

    Args:
        action_plan: 行动计划描述
        available_resources: 可用资源字典

    Returns:
        JSON格式的资源计算结果
    """
    required = _estimate_required_resources(action_plan)
    balance = {
        resource: available_resources.get(resource, 0) - required.get(resource, 0)
        for resource in set(list(required.keys()) + list(available_resources.keys()))
    }

    calculation = {
        "required_resources": required,
        "available_resources": available_resources,
        "balance": balance,
        "sufficient": all(v >= 0 for v in balance.values()),
        "shortage": {k: abs(v) for k, v in balance.items() if v < 0},
    }
    return json.dumps(calculation, ensure_ascii=False, indent=2)


@tool
def generate_plan(
    objective: str,
    constraints: Optional[Dict[str, Any]] = None,
    available_tools: Optional[List[str]] = None,
) -> str:
    """生成实现目标的执行计划。

    Args:
        objective: 目标描述
        constraints: 约束条件
        available_tools: 可用工具列表

    Returns:
        JSON格式的执行计划
    """
    steps = _decompose_objective(objective)
    plan = {
        "objective": objective,
        "constraints": constraints or {},
        "steps": steps,
        "estimated_duration": _estimate_duration(steps),
        "dependencies": _identify_dependencies(steps),
        "available_tools": available_tools or [],
    }
    return json.dumps(plan, ensure_ascii=False, indent=2)


def _classify_task(description: str) -> str:
    keywords = {
        "建设": "construction",
        "招募": "recruitment",
        "税收": "taxation",
        "军事": "military",
        "外交": "diplomacy",
        "改革": "reform",
    }
    for keyword, task_type in keywords.items():
        if keyword in description:
            return task_type
    return "general"


def _extract_entities(description: str) -> List[str]:
    entities = []
    entity_keywords = ["官员", "建筑", "资源", "地区", "军队"]
    for keyword in entity_keywords:
        if keyword in description:
            entities.append(keyword)
    return entities


def _extract_requirements(description: str) -> List[str]:
    requirements = []
    if "金币" in description or "资金" in description:
        requirements.append("需要金币")
    if "粮食" in description:
        requirements.append("需要粮食")
    if "人口" in description:
        requirements.append("需要人口")
    return requirements if requirements else ["无特殊需求"]


def _assess_priority(description: str) -> str:
    high_keywords = ["紧急", "立即", "危机", "战争"]
    low_keywords = ["长期", "缓慢", "可选"]
    for keyword in high_keywords:
        if keyword in description:
            return "high"
    for keyword in low_keywords:
        if keyword in description:
            return "low"
    return "medium"


def _assess_complexity(description: str) -> str:
    complex_keywords = ["多部门", "协调", "复杂", "综合"]
    simple_keywords = ["简单", "单一", "直接"]
    for keyword in complex_keywords:
        if keyword in description:
            return "high"
    for keyword in simple_keywords:
        if keyword in description:
            return "low"
    return "medium"


def _identify_risk_factors(policy: str, state: Dict[str, Any]) -> List[Dict[str, str]]:
    factors = []
    if "战争" in policy or "军事" in policy:
        factors.append({"type": "military", "description": "军事行动风险", "severity": "high"})
    if "改革" in policy:
        factors.append({"type": "political", "description": "政治改革风险", "severity": "medium"})
    if "税收" in policy:
        factors.append({"type": "economic", "description": "经济政策风险", "severity": "medium"})
    if not factors:
        factors.append({"type": "general", "description": "常规风险", "severity": "low"})
    return factors


def _calculate_risk_level(factors: List[Dict[str, str]]) -> str:
    if not factors:
        return "low"
    severities = [f.get("severity", "low") for f in factors]
    if "high" in severities:
        return "high"
    if "medium" in severities:
        return "medium"
    return "low"


def _generate_mitigation_strategies(factors: List[Dict[str, str]]) -> List[str]:
    strategies = []
    for factor in factors:
        if factor.get("type") == "military":
            strategies.append("加强军事准备，确保后勤补给")
        elif factor.get("type") == "political":
            strategies.append("循序渐进，争取各方支持")
        elif factor.get("type") == "economic":
            strategies.append("设置缓冲期，准备应急资金")
    return strategies if strategies else ["按常规流程执行"]


def _generate_warnings(risk_level: str, factors: List[Dict[str, str]]) -> List[str]:
    warnings = []
    if risk_level == "high":
        warnings.append("警告：此决策风险较高，请谨慎考虑")
    for factor in factors:
        if factor.get("severity") == "high":
            warnings.append(f"注意：{factor.get('description')}")
    return warnings


def _estimate_required_resources(plan: str) -> Dict[str, int]:
    required = {"gold": 0, "food": 0, "population": 0}
    if "建设" in plan:
        required["gold"] += 1000
        required["population"] += 100
    if "军事" in plan or "战争" in plan:
        required["gold"] += 2000
        required["food"] += 500
        required["population"] += 200
    if "招募" in plan:
        required["gold"] += 500
    return required


def _decompose_objective(objective: str) -> List[Dict[str, Any]]:
    steps = []
    if "建设" in objective:
        steps.append({"step": 1, "action": "规划建设项目", "department": "工部"})
        steps.append({"step": 2, "action": "调配资源", "department": "户部"})
        steps.append({"step": 3, "action": "执行建设", "department": "工部"})
    if "改革" in objective:
        steps.append({"step": 1, "action": "制定改革方案", "department": "中书省"})
        steps.append({"step": 2, "action": "审议方案", "department": "门下省"})
        steps.append({"step": 3, "action": "颁布执行", "department": "尚书省"})
    if not steps:
        steps.append({"step": 1, "action": "分析任务", "department": "综合"})
        steps.append({"step": 2, "action": "制定计划", "department": "综合"})
        steps.append({"step": 3, "action": "执行计划", "department": "综合"})
    return steps


def _estimate_duration(steps: List[Dict[str, Any]]) -> str:
    base_duration = len(steps) * 2
    return f"约{base_duration}个回合"


def _identify_dependencies(steps: List[Dict[str, Any]]) -> List[str]:
    dependencies = []
    for i, step in enumerate(steps):
        if i > 0:
            dependencies.append(f"步骤{i+1}依赖步骤{i}完成")
    return dependencies


AGENT_TOOLS = [analyze_task, assess_risk, calculate_resources, generate_plan]
