

const STORAGE_KEYS = {
  SESSIONS: 'interview_sessions',
  EVALUATIONS: 'interview_evaluations'
};

const getFromStorage = (key) => {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : [];
};

const saveToStorage = (key, data) => {
  localStorage.setItem(key, JSON.stringify(data));
};

const generateId = () => Math.random().toString(36).substring(2, 11);

export const db = {
  entities: {
    InterviewSession: {
      create: async (data) => {
        const sessions = getFromStorage(STORAGE_KEYS.SESSIONS);
        const newSession = {
          ...data,
          id: generateId(),
          created_date: new Date().toISOString(),
          status: data.status || 'in_progress'
        };
        sessions.push(newSession);
        saveToStorage(STORAGE_KEYS.SESSIONS, sessions);
        return newSession;
      },
      update: async (id, data) => {
        const sessions = getFromStorage(STORAGE_KEYS.SESSIONS);
        const index = sessions.findIndex(s => s.id === id);
        if (index === -1) throw new Error('Session not found');
        
        sessions[index] = { ...sessions[index], ...data, updated_at: new Date().toISOString() };
        saveToStorage(STORAGE_KEYS.SESSIONS, sessions);
        return sessions[index];
      },
      list: async (sortParam = '', limit = 100) => {
        let sessions = getFromStorage(STORAGE_KEYS.SESSIONS);
        
        // Basic sorting for '-created_date'
        if (sortParam === '-created_date') {
          sessions.sort((a, b) => new Date(b.created_date).getTime() - new Date(a.created_date).getTime());
        }
        
        return sessions.slice(0, limit);
      },
      get: async (id) => {
        const sessions = getFromStorage(STORAGE_KEYS.SESSIONS);
        return sessions.find(s => s.id === id) || null;
      }
    },
    InterviewEvaluation: {
      create: async (data) => {
        const evaluations = getFromStorage(STORAGE_KEYS.EVALUATIONS);
        const newEvaluation = {
          ...data,
          id: generateId(),
          created_date: new Date().toISOString()
        };
        evaluations.push(newEvaluation);
        saveToStorage(STORAGE_KEYS.EVALUATIONS, evaluations);
        return newEvaluation;
      },
      list: async () => {
        return getFromStorage(STORAGE_KEYS.EVALUATIONS);
      },
      getBySessionId: async (sessionId) => {
        const evaluations = getFromStorage(STORAGE_KEYS.EVALUATIONS);
        return evaluations.find(e => e.session_id === sessionId) || null;
      }
    }
  }
};

export default db;
