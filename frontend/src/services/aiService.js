import api from './api';

// Get AI explanation
export const getExplanation = async (text, language = 'en') => {
  const response = await api.post('/api/ai/explain', { text, language });
  return response.data;
};

// Translate to local language
export const translateText = async (text, targetLanguage) => {
  const response = await api.post('/api/ai/translate', { text, targetLanguage });
  return response.data;
};

// Generate exam answer
export const generateAnswer = async (question, language = 'en', wordCount = 200) => {
  const response = await api.post('/api/ai/generate-answer', { question, language, wordCount });
  return response.data;
};

// Ask follow-up doubt
export const askDoubt = async (doubt, context = '', language = 'en') => {
  const response = await api.post('/api/ai/ask-doubt', { doubt, context, language });
  return response.data;
};

// Process image
export const processImage = async (file, language = 'en', action = 'explain') => {
  const formData = new FormData();
  formData.append('image', file);
  formData.append('language', language);
  formData.append('action', action);

  const response = await api.post('/api/ai/process-image', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
};

// Process PDF
export const processPDF = async (file, language = 'en', action = 'explain') => {
  const formData = new FormData();
  formData.append('pdf', file);
  formData.append('language', language);
  formData.append('action', action);

  const response = await api.post('/api/ai/process-pdf', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
};

// Get chat history
export const getChatHistory = async (limit = 50, skip = 0) => {
  const response = await api.get(`/api/history?limit=${limit}&skip=${skip}`);
  return response.data;
};

// Get specific chat
export const getChatById = async (chatId) => {
  const response = await api.get(`/api/history/${chatId}`);
  return response.data;
};

// Delete chat
export const deleteChat = async (chatId) => {
  const response = await api.delete(`/api/history/${chatId}`);
  return response.data;
};

// Clear all history
export const clearHistory = async () => {
  const response = await api.delete('/api/history');
  return response.data;
};

// Get statistics
export const getStats = async () => {
  const response = await api.get('/api/history/stats');
  return response.data;
};

export default {
  getExplanation,
  translateText,
  generateAnswer,
  askDoubt,
  processImage,
  processPDF,
  getChatHistory,
  getChatById,
  deleteChat,
  clearHistory,
  getStats,
};
