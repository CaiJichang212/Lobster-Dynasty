from langgraph.graph import StateGraph, END
from app.graph.state import TaskState
from app.graph.nodes import planning_node, review_node, execution_node, memorial_node
from app.models.task import Task


def should_continue_to_review(state: TaskState) -> str:
    if state.get("plans") and len(state["plans"]) > 0:
        return "review"
    return "planning"


def should_approve(state: TaskState) -> str:
    review_result = state.get("review_result", {})
    if review_result.get("approved"):
        return "execution"
    return "planning"


def create_task_flow_graph() -> StateGraph:
    workflow = StateGraph(TaskState)
    
    workflow.add_node("planning", planning_node)
    workflow.add_node("review", review_node)
    workflow.add_node("execution", execution_node)
    workflow.add_node("memorial", memorial_node)
    
    workflow.set_entry_point("planning")
    
    workflow.add_conditional_edges(
        "planning",
        should_continue_to_review,
        {
            "review": "review",
            "planning": "planning",
        },
    )
    
    workflow.add_conditional_edges(
        "review",
        should_approve,
        {
            "execution": "execution",
            "planning": "planning",
        },
    )
    
    workflow.add_edge("execution", "memorial")
    workflow.add_edge("memorial", END)
    
    return workflow.compile()


def run_task_flow(task: Task) -> TaskState:
    initial_state: TaskState = {
        "task_id": task.id,
        "task_title": task.title,
        "task_description": task.description,
        "phase": "idle",
        "plans": task.plans or [],
        "selected_plan": None,
        "review_result": None,
        "execution_result": None,
        "officials": {
            "planning_official": task.planning_official_id,
            "review_official": task.review_official_id,
            "execution_official": task.execution_official_id,
        },
        "messages": [],
    }
    
    graph = create_task_flow_graph()
    final_state = graph.invoke(initial_state)
    
    return final_state
