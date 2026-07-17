import api from '../api/axios';

export const noteService = {
  createNote: async (noteData) => {
    const response = await api.post('/notes', noteData);
    return response.data.data.note; // Wait, let's verify if the note controller returns { note } or similar
  },

  updateNote: async (id, noteData) => {
    const response = await api.put(`/notes/${id}`, noteData);
    return response.data.data.note;
  },

  deleteNote: async (id) => {
    const response = await api.delete(`/notes/${id}`);
    return response.data.data;
  },
};
