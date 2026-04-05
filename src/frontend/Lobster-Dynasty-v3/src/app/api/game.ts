import { ApiClient, ApiResponse } from './client';

export interface Resource {
  gold: number;
  decree: number;
  maxDecree: number;
  prestige: number;
  tech: number;
  supply: number;
  stability: number;
  day: number;
  season: string;
  hour: string;
}

export interface GameState {
  id: number;
  user_id: number;
  gold: number;
  decree: number;
  max_decree: number;
  prestige: number;
  tech: number;
  supply: number;
  stability: number;
  day: number;
  season: string;
  hour: string;
  chapter: number;
  completed_task_count: number;
  game_phase: string;
}

export interface ResourceUpdate {
  gold?: number;
  decree?: number;
  prestige?: number;
  tech?: number;
  supply?: number;
  stability?: number;
}

export class GameAPI {
  constructor(private client: ApiClient) {}

  async getGameState(): Promise<ApiResponse<GameState>> {
    return this.client.get<GameState>('/game/state');
  }

  async updateResources(resources: ResourceUpdate): Promise<ApiResponse<GameState>> {
    return this.client.put<GameState>('/game/resources', resources);
  }

  async createNewGame(): Promise<ApiResponse<GameState>> {
    return this.client.post<GameState>('/game/new-game');
  }

  async advanceDay(): Promise<ApiResponse<GameState>> {
    return this.client.post<GameState>('/game/advance-day');
  }
}

export const gameAPI = new GameAPI(new ApiClient());
