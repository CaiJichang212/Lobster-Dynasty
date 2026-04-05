import { ApiClient, ApiResponse } from './client';

export interface TaskPlan {
  id: string;
  title: string;
  description: string;
  steps: string[];
  gold_cost: number;
  supply_cost: number;
  risk_note: string;
  estimated_time: number;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: string;
  complexity: number;
  risk_level: number;
  time_limit: string;
  phase: string;
  plans?: TaskPlan[];
  review_comment?: string;
  grade?: string;
  score?: number;
  time_remaining?: number;
  duration?: number;
  gold_reward?: number;
  prestige_reward?: number;
  exp_reward?: number;
  planning_official_id?: string;
  review_official_id?: string;
  execution_official_id?: string;
  game_state_id?: number;
}

export class TaskAPI {
  constructor(private client: ApiClient) {}

  async issueEdict(text: string): Promise<ApiResponse<Task>> {
    const gameStateResponse = await this.client.get<{ id: number }>('/game/state');
    if (gameStateResponse.error || !gameStateResponse.data) {
      return {
        data: null,
        error: gameStateResponse.error || { status: 404, message: '游戏状态不存在' },
      };
    }

    return this.client.post<Task>('/task/issue-edict', {
      edict_text: text,
      game_state_id: gameStateResponse.data.id,
    });
  }

  async submitPlan(taskId: string, planIndex: number, officialId: string): Promise<ApiResponse<Task>> {
    return this.client.post<Task>('/task/submit-plan', {
      task_id: taskId,
      plan_index: planIndex,
      official_id: officialId,
    });
  }

  async approveReview(taskId: string, officialId: string): Promise<ApiResponse<Task>> {
    return this.client.post<Task>('/task/approve-review', {
      task_id: taskId,
      official_id: officialId,
    });
  }

  async rejectReview(taskId: string): Promise<ApiResponse<Task>> {
    return this.client.post<Task>('/task/reject-review', {
      task_id: taskId,
    });
  }

  async startExecution(taskId: string, officialId: string): Promise<ApiResponse<Task>> {
    return this.client.post<Task>('/task/start-execution', {
      task_id: taskId,
      official_id: officialId,
    });
  }

  async completeTask(taskId: string): Promise<ApiResponse<Task>> {
    return this.client.post<Task>('/task/complete', {
      task_id: taskId,
    });
  }
}

export const taskAPI = new TaskAPI(new ApiClient());
