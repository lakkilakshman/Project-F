import { create } from 'zustand';
import { Task } from '../types';

interface AgentState {
  tasks: Task[];
  isOnline: boolean;
  loading: boolean;
  setTasks: (tasks: Task[]) => void;
  setOnline: (online: boolean) => void;
  updateTaskStatus: (id: string, status: Task['status']) => void;
}

export const useAgentStore = create<AgentState>((set) => ({
  tasks: [],
  isOnline: false,
  loading: false,
  setTasks: (tasks) => set({ tasks }),
  setOnline: (online) => set({ isOnline: online }),
  updateTaskStatus: (id, status) =>
    set((state) => ({
      tasks: state.tasks.map((t) =>
        t.id === id ? { ...t, status } : t
      ),
    })),
}));
