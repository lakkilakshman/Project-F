/**
 * useAgentTaskListener
 *
 * Subscribes to real-time agent task updates when the agent is online.
 *
 * Requirements: 15.3
 */
import { useEffect, useRef } from 'react';
import { AgentService } from '../services/AgentService';
import { useAgentStore } from '../stores/agentStore';

export function useAgentTaskListener(agentId: string): void {
  const isOnline = useAgentStore(state => state.isOnline);
  const setTasks = useAgentStore(state => state.setTasks);
  const unsubscribeRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (isOnline) {
      unsubscribeRef.current = AgentService.subscribeToTasks(agentId, tasks => {
        setTasks(tasks);
      });
    } else {
      unsubscribeRef.current?.();
      unsubscribeRef.current = null;
    }

    return () => {
      unsubscribeRef.current?.();
      unsubscribeRef.current = null;
    };
  }, [agentId, isOnline, setTasks]);
}
