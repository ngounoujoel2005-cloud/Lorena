import { useSyncExternalStore } from 'react';

export interface AdvisorActivity {
  id: string;
  action: string;
  detail: string;
  occurredAt: string;
}

interface AdvisorActivityState {
  lastLogin: string | null;
  lastLogout: string | null;
  activeSessionId: string | null;
  activities: AdvisorActivity[];
}

const STORAGE_KEY = 'lorena-advisor-workspace-activity-v1';
const initialState: AdvisorActivityState = {
  lastLogin: null,
  lastLogout: null,
  activeSessionId: null,
  activities: [],
};

function readState(): AdvisorActivityState {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return initialState;
    const parsed: unknown = JSON.parse(saved);
    if (!parsed || typeof parsed !== 'object') return initialState;
    const value = parsed as Partial<AdvisorActivityState>;
    return {
      lastLogin: typeof value.lastLogin === 'string' ? value.lastLogin : null,
      lastLogout: typeof value.lastLogout === 'string' ? value.lastLogout : null,
      activeSessionId: typeof value.activeSessionId === 'string' ? value.activeSessionId : null,
      activities: Array.isArray(value.activities) ? value.activities : [],
    };
  } catch {
    return initialState;
  }
}

let state = readState();
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function notify() {
  listeners.forEach((listener) => listener());
}

function save(next: AdvisorActivityState) {
  state = { ...next, activities: next.activities.slice(0, 100) };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Keep the current tab usable if local storage is unavailable.
  }
  notify();
}

function appendActivity(action: string, detail: string, occurredAt = new Date().toISOString()) {
  const entry: AdvisorActivity = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    action,
    detail,
    occurredAt,
  };
  save({ ...state, activities: [entry, ...state.activities] });
}

export function recordAdvisorLogin(name: string, sessionId: string) {
  if (state.activeSessionId === sessionId) return;
  const now = new Date().toISOString();
  const entry: AdvisorActivity = {
    id: `${Date.now()}-login`,
    action: 'Connexion',
    detail: `${name} s’est connecté à l’espace Conseiller`,
    occurredAt: now,
  };
  save({
    ...state,
    lastLogin: now,
    activeSessionId: sessionId,
    activities: [entry, ...state.activities],
  });
}

export function recordAdvisorLogout(name: string, sessionId: string) {
  if (state.activeSessionId !== sessionId) return;
  const now = new Date().toISOString();
  const entry: AdvisorActivity = {
    id: `${Date.now()}-logout`,
    action: 'Déconnexion',
    detail: `${name} s’est déconnecté de l’espace Conseiller`,
    occurredAt: now,
  };
  save({
    ...state,
    lastLogout: now,
    activeSessionId: null,
    activities: [entry, ...state.activities],
  });
}

export function recordAdvisorActivity(action: string, detail: string) {
  appendActivity(action, detail);
}

export function useAdvisorActivity() {
  return useSyncExternalStore(subscribe, () => state, () => initialState);
}
