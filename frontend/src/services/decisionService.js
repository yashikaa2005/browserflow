import api from '../api/axios';

export const decisionService = {
  getDecision: async (journeyId) => {
    try {
      const response = await api.get(`/decisions/${journeyId}`);
      return response.data.data.snapshot;
    } catch (err) {
      if (err.response && err.response.status === 404) {
        return null; // Return null if no decision recorded yet
      }
      throw err;
    }
  },

  createDecision: async (journeyId, decisionData) => {
    const response = await api.post(`/decisions/${journeyId}`, decisionData);
    return response.data.data.snapshot;
  },

  updateDecision: async (journeyId, decisionData) => {
    const response = await api.put(`/decisions/${journeyId}`, decisionData);
    return response.data.data.snapshot;
  },
};
