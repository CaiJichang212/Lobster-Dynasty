export { ApiClient, apiClient } from './client';
export type { ApiResponse, ApiError } from './client';

export { AuthAPI, authAPI } from './auth';
export type { User, Token, LoginCredentials, RegisterData } from './auth';

export { GameAPI, gameAPI } from './game';
export type { Resource, GameState, ResourceUpdate } from './game';

export { TaskAPI, taskAPI } from './task';
export type { Task, TaskPlan } from './task';

export { WebSocketClient, wsClient } from './websocket';
export type {
  WSMessage,
  WSTaskProgress,
  WSEventNotification,
  WSResourceChange,
  WSGameStateUpdate,
} from './websocket';
