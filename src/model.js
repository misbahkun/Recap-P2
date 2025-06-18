const API_URL = 'https://story-api.dicoding.dev/v1';

export async function login(email, password) {
  try {
    const response = await fetch(`${API_URL}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    return await response.json();
  } catch (err) {
    return { error: true, message: 'Gagal login. Cek koneksi internet.' };
  }
}

export function saveToken(token) {
  localStorage.setItem('token', token);
}

export function getToken() {
  return localStorage.getItem('token');
}

export function clearToken() {
  localStorage.removeItem('token');
}

export async function register(name, email, password) {
  const response = await fetch(`${API_URL}/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password }),
  });
  return response.json();
}

export async function addStory(token, formData) {
  try {
    const response = await fetch(`${API_URL}/stories`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`
      },
      body: formData
    });
    return await response.json();
  } catch (err) {
    return { error: true, message: 'Gagal menambah cerita. Cek koneksi internet.' };
  }
}

export async function getStories(token) {
  try {
    const response = await fetch(`${API_URL}/stories`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const data = await response.json();
    // Validate photoUrl
    if (data.listStory) {
      data.listStory.forEach(story => {
        if (story.photoUrl && story.photoUrl.includes('.blob')) {
          console.error(`Invalid photoUrl detected: ${story.photoUrl}`);
          story.photoUrl = '/icons/icon-192.png';
        }
      });
    }
    return data;
  } catch (err) {
    return { error: true, message: 'Gagal mengambil cerita.' };
  }
}

export async function getStoryById(token, id) {
  try {
    const response = await fetch(`${API_URL}/stories/${id}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const data = await response.json();
    // Validate photoUrl
    if (data.story && data.story.photoUrl && data.story.photoUrl.includes('.blob')) {
      console.error(`Invalid photoUrl detected: ${data.story.photoUrl}`);
      data.story.photoUrl = '/icons/icon-192.png';
    }
    return data;
  } catch (err) {
    return { error: true, message: 'Gagal mengambil cerita.' };
  }
}