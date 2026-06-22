const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

export const chatWithAssistant = async (userId: string, message: string, context: any[]) => {
  const response = await fetch(`${API_BASE_URL}/chat/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ user_id: userId, message, context }),
  });
  if (!response.ok) throw new Error('Failed to send message');
  return response.json();
};

export const fetchGraphData = async (userId: string) => {
  const response = await fetch(`${API_BASE_URL}/graph/${userId}/visualize`);
  if (!response.ok) throw new Error('Failed to fetch graph data');
  return response.json();
};

export const fetchUserProfile = async (userId: string) => {
  const response = await fetch(`${API_BASE_URL}/graph/user/${userId}`);
  if (!response.ok) throw new Error('Failed to fetch user profile');
  return response.json();
};

export const searchMemories = async (userId: string, query: string) => {
  const response = await fetch(`${API_BASE_URL}/search/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ user_id: userId, query }),
  });
  if (!response.ok) throw new Error('Failed to search memories');
  return response.json();
};

export const getRecommendations = async (userId: string) => {
  const response = await fetch(`${API_BASE_URL}/recommend/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ user_id: userId }),
  });
  if (!response.ok) throw new Error('Failed to get recommendations');
  return response.json();
};

export const reportIncident = async (title: string, rootCause: string, resolution: string, lessonLearned: string) => {
  const response = await fetch(`${API_BASE_URL}/incidents/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, root_cause: rootCause, resolution, lesson_learned: lessonLearned }),
  });
  if (!response.ok) throw new Error('Failed to report incident');
  return response.json();
};
