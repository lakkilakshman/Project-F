/**
 * AgentService
 *
 * Manages agent online status, task retrieval, real-time task subscription,
 * and task completion with OTP validation.
 *
 * Requirements: 11.1, 11.3, 11.8, 15.3
 */
import {
  getDoc,
  getDocs,
  updateDoc,
  onSnapshot,
  collection,
  doc,
  query,
  where,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';
import { TASKS, USERS } from './collections';
import { Task } from '../types';

const toTask = (id: string, data: Record<string, unknown>): Task => ({
  ...(data as Omit<Task, 'id'>),
  id,
  createdAt:
    data.createdAt instanceof Object && 'toDate' in (data.createdAt as object)
      ? (data.createdAt as { toDate: () => Date }).toDate().toISOString()
      : (data.createdAt as string) ?? '',
  updatedAt:
    data.updatedAt instanceof Object && 'toDate' in (data.updatedAt as object)
      ? (data.updatedAt as { toDate: () => Date }).toDate().toISOString()
      : (data.updatedAt as string) ?? '',
});

export const AgentService = {
  /** Updates the agent's isOnline field in the users collection. */
  async setOnlineStatus(agentId: string, online: boolean): Promise<void> {
    const ref = doc(db, USERS, agentId);
    await updateDoc(ref, { isOnline: online, updatedAt: serverTimestamp() });
  },

  /** Returns all non-completed tasks assigned to the agent. */
  async getAssignedTasks(agentId: string): Promise<Task[]> {
    const q = query(
      collection(db, TASKS),
      where('agentId', '==', agentId),
      where('status', '!=', 'COMPLETED'),
    );
    const snap = await getDocs(q);
    return snap.docs.map(d => toTask(d.id, d.data() as Record<string, unknown>));
  },

  /** Real-time listener on tasks for the agent. Returns unsubscribe function. */
  subscribeToTasks(agentId: string, callback: (tasks: Task[]) => void): () => void {
    const q = query(
      collection(db, TASKS),
      where('agentId', '==', agentId),
      where('status', '!=', 'COMPLETED'),
    );
    return onSnapshot(q, snap => {
      const tasks = snap.docs.map(d => toTask(d.id, d.data() as Record<string, unknown>));
      callback(tasks);
    });
  },

  /** Marks a task as COMPLETED after validating the OTP. */
  async completeTask(taskId: string, otp: string, photoUrl: string): Promise<void> {
    const ref = doc(db, TASKS, taskId);
    const snap = await getDoc(ref);

    if (!snap.exists()) {
      throw new Error(`Task ${taskId} not found`);
    }

    const task = toTask(snap.id, snap.data() as Record<string, unknown>);

    if (task.otp !== otp) {
      throw new Error('Invalid OTP');
    }

    await updateDoc(ref, {
      status: 'COMPLETED',
      photoUrl,
      handoverTimestamp: new Date().toISOString(),
      updatedAt: serverTimestamp(),
    });
  },
};
