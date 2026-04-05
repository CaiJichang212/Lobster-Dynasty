from typing import TypedDict, List, Optional, Dict, Any


class TaskState(TypedDict):
    task_id: str
    task_title: str
    task_description: str
    phase: str
    plans: List[dict]
    selected_plan: Optional[int]
    review_result: Optional[dict]
    execution_result: Optional[dict]
    officials: dict
    messages: List[str]
