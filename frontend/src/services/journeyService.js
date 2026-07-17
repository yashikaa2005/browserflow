import api from '../api/axios';

export const journeyService = {
  // Get all journeys for the authenticated user
  getJourneys: async (params = {}) => {
    const response = await api.get('/journeys', { params });
    return response.data.data.journeys;
  },

  // Get a single journey by ID
  getJourney: async (id) => {
    const response = await api.get(`/journeys/${id}`);
    return response.data.data;
  },

  // Create a new journey
  createJourney: async (journeyData) => {
    const response = await api.post('/journeys', journeyData);
    return response.data.data.journey;
  },

  // Update an existing journey
  updateJourney: async (id, journeyData) => {
    const response = await api.put(`/journeys/${id}`, journeyData);
    return response.data.data.journey;
  },

  // Update status (e.g. Researching, Paused, Completed, Abandoned)
  updateStatus: async (id, status) => {
    const response = await api.patch(`/journeys/${id}/status`, { status });
    return response.data.data.journey;
  },

  // Delete a journey
  deleteJourney: async (id) => {
    const response = await api.delete(`/journeys/${id}`);
    return response.data.data;
  },

  // Start recording/active session for a journey
  startRecording: async (id) => {
    return journeyService.updateStatus(id, 'Researching');
  },

  // Stop recording/active session for a journey
  stopRecording: async (id) => {
    return journeyService.updateStatus(id, 'Paused');
  },

  // Get timeline data (sorted page visits grouped by session)
  getTimeline: async (id) => {
    const response = await api.get(`/journeys/${id}/pages`);
    return response.data.data.sessions;
  },

  // Get all sessions
  getSessions: async (id) => {
    const response = await api.get(`/journeys/${id}/sessions`);
    return response.data.data.sessions;
  },

  // Get journey analytics
  getAnalytics: async (id) => {
    const response = await api.get(`/journeys/${id}/analytics`);
    return response.data.data.analytics;
  },
};
