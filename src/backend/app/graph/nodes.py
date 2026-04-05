from typing import Dict, Any
from app.graph.state import TaskState


def planning_node(state: TaskState) -> TaskState:
    from app.agents import call_planning_agent
    
    result = call_planning_agent(
        task_id=state["task_id"],
        task_title=state["task_title"],
        task_description=state["task_description"],
        planning_official=state["officials"].get("planning_official"),
    )
    
    new_messages = state["messages"] + [f"[中书省] 生成方案: {result.get('summary', '方案已生成')}"]
    
    return {
        **state,
        "phase": "planning",
        "plans": result.get("plans", []),
        "selected_plan": result.get("selected_plan"),
        "messages": new_messages,
    }


def review_node(state: TaskState) -> TaskState:
    from app.agents import call_review_agent
    
    result = call_review_agent(
        task_id=state["task_id"],
        plans=state["plans"],
        selected_plan=state["selected_plan"],
        review_official=state["officials"].get("review_official"),
    )
    
    status = "通过" if result.get("approved") else "打回"
    new_messages = state["messages"] + [f"[门下省] 审议结果: {status} - {result.get('comment', '')}"]
    
    return {
        **state,
        "phase": "review",
        "review_result": result,
        "messages": new_messages,
    }


def execution_node(state: TaskState) -> TaskState:
    from app.agents import call_execution_agent
    
    selected_plan_idx = state["selected_plan"]
    selected_plan = state["plans"][selected_plan_idx] if selected_plan_idx is not None and selected_plan_idx < len(state["plans"]) else None
    
    result = call_execution_agent(
        task_id=state["task_id"],
        plan=selected_plan,
        execution_official=state["officials"].get("execution_official"),
    )
    
    new_messages = state["messages"] + [f"[尚书省] 执行结果: {result.get('summary', '执行完成')}"]
    
    return {
        **state,
        "phase": "executing",
        "execution_result": result,
        "messages": new_messages,
    }


def memorial_node(state: TaskState) -> TaskState:
    execution_result = state.get("execution_result", {})
    review_result = state.get("review_result", {})
    
    memorial_content = f"""
奏折报告
========
任务ID: {state['task_id']}
任务标题: {state['task_title']}
任务描述: {state['task_description']}

审议结果: {'通过' if review_result.get('approved') else '打回'}
审议意见: {review_result.get('comment', '无')}

执行结果: {execution_result.get('summary', '执行完成')}
评分: {execution_result.get('score', '未评分')}
等级: {execution_result.get('grade', '未评级')}
"""
    
    new_messages = state["messages"] + [f"[奏折] 生成奏折报告"]
    
    return {
        **state,
        "phase": "memorial",
        "messages": new_messages,
    }
