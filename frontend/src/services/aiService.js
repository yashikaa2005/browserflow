import api from '../api/axios';

export const aiService = {
  getJourneySummary: async (journeyId) => {
    const response = await api.post(`/ai/journey-summary/${journeyId}`);
    return response.data.data.summary;
  },

  getStuckStatus: async (journeyId) => {
    const response = await api.post(`/ai/stuck-check/${journeyId}`);
    return response.data.data; // returns { stuck, message }
  },
};
