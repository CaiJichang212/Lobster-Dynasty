import { GameState, MemorialRecord } from '../context/GameContext';
import { Official, Task, Building, AutomationRule } from '../data/gameData';

const STORAGE_KEY = 'lobster_dynasty_save';
const AUTH_KEY = 'lobster_dynasty_auth';

export interface SaveData {
  version: string;
  timestamp: number;
  resources: GameState['resources'];
  officials: Official[];
  tasks: Task[];
  memorials: MemorialRecord[];
  chapter: number;
  completedTaskCount: number;
  buildings: Building[];
  automationRules: AutomationRule[];
  gamePhase: GameState['gamePhase'];
}

export interface AuthData {
  token: string | null;
  username: string | null;
  isLoggedIn: boolean;
}

const CURRENT_VERSION = '1.0.0';

export const StorageManager = {
  saveGame(state: Partial<SaveData>): void {
    try {
      const saveData: SaveData = {
        version: CURRENT_VERSION,
        timestamp: Date.now(),
        resources: state.resources!,
        officials: state.officials || [],
        tasks: state.tasks || [],
        memorials: state.memorials || [],
        chapter: state.chapter || 1,
        completedTaskCount: state.completedTaskCount || 0,
        buildings: state.buildings || [],
        automationRules: state.automationRules || [],
        gamePhase: state.gamePhase || 'playing',
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(saveData));
      console.log('[Storage] Game saved successfully');
    } catch (error) {
      console.error('[Storage] Failed to save game:', error);
    }
  },

  loadGame(): SaveData | null {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (!data) {
        console.log('[Storage] No saved game found');
        return null;
      }
      const saveData: SaveData = JSON.parse(data);
      console.log('[Storage] Game loaded successfully, saved at:', new Date(saveData.timestamp).toLocaleString());
      return saveData;
    } catch (error) {
      console.error('[Storage] Failed to load game:', error);
      return null;
    }
  },

  clearGame(): void {
    try {
      localStorage.removeItem(STORAGE_KEY);
      console.log('[Storage] Game data cleared');
    } catch (error) {
      console.error('[Storage] Failed to clear game:', error);
    }
  },

  hasSaveData(): boolean {
    return localStorage.getItem(STORAGE_KEY) !== null;
  },

  getSaveTimestamp(): number | null {
    const data = this.loadGame();
    return data?.timestamp || null;
  },

  saveAuth(authData: AuthData): void {
    try {
      localStorage.setItem(AUTH_KEY, JSON.stringify(authData));
      console.log('[Storage] Auth saved');
    } catch (error) {
      console.error('[Storage] Failed to save auth:', error);
    }
  },

  loadAuth(): AuthData {
    try {
      const data = localStorage.getItem(AUTH_KEY);
      if (!data) {
        return { token: null, username: null, isLoggedIn: false };
      }
      return JSON.parse(data);
    } catch (error) {
      console.error('[Storage] Failed to load auth:', error);
      return { token: null, username: null, isLoggedIn: false };
    }
  },

  clearAuth(): void {
    try {
      localStorage.removeItem(AUTH_KEY);
      console.log('[Storage] Auth cleared');
    } catch (error) {
      console.error('[Storage] Failed to clear auth:', error);
    }
  },
};

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8000';

export const ApiManager = {
  async register(username: string, password: string): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await fetch(`${API_BASE}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      if (response.ok) {
        return { success: true };
      }
      const error = await response.json();
      return { success: false, error: error.detail || '注册失败' };
    } catch (error) {
      return { success: false, error: '网络错误' };
    }
  },

  async login(username: string, password: string): Promise<{ success: boolean; token?: string; error?: string }> {
    try {
      const formData = new URLSearchParams();
      formData.append('username', username);
      formData.append('password', password);
      
      const response = await fetch(`${API_BASE}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: formData.toString(),
      });
      if (response.ok) {
        const data = await response.json();
        return { success: true, token: data.access_token };
      }
      const error = await response.json();
      return { success: false, error: error.detail || '登录失败' };
    } catch (error) {
      return { success: false, error: '网络错误' };
    }
  },

  async saveGameToServer(token: string, saveData: SaveData): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await fetch(`${API_BASE}/api/game/save`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(saveData),
      });
      if (response.ok) {
        console.log('[API] Game saved to server');
        return { success: true };
      }
      const error = await response.json();
      return { success: false, error: error.detail || '保存失败' };
    } catch (error) {
      return { success: false, error: '网络错误' };
    }
  },

  async loadGameFromServer(token: string): Promise<{ success: boolean; data?: SaveData; error?: string }> {
    try {
      const response = await fetch(`${API_BASE}/api/game/load`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        console.log('[API] Game loaded from server');
        return { success: true, data };
      }
      if (response.status === 404) {
        return { success: false, error: '无存档' };
      }
      const error = await response.json();
      return { success: false, error: error.detail || '加载失败' };
    } catch (error) {
      return { success: false, error: '网络错误' };
    }
  },

  async newGame(token: string): Promise<{ success: boolean; data?: any; error?: string }> {
    try {
      const response = await fetch(`${API_BASE}/api/game/new-game`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        return { success: true, data };
      }
      const error = await response.json();
      return { success: false, error: error.detail || '创建游戏失败' };
    } catch (error) {
      return { success: false, error: '网络错误' };
    }
  },
};
