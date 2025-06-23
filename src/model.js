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

export async function clearToken() {
  try {
    if ('serviceWorker' in navigator && 'PushManager' in window) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg) {
        const subscription = await reg.pushManager.getSubscription();
        if (subscription) {
          await unsubscribeNotification({ endpoint: subscription.endpoint });
          console.log('✅ Successfully unsubscribed from push notifications');

          // Unsubscribe from push notifications
          await subscription.unsubscribe();
        }
      }
    }

    // Clear the token from localStorage
    localStorage.removeItem('token');

    console.log('✅ User logged out successfully');
  } catch (err) {
    console.error('❌ Error during logout:', err);
    alert('Failed to logout properly. Please try again.');
  }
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

    return data;
  } catch (err) {
    return { error: true, message: 'Gagal mengambil cerita.' };
  }
}

let token = null

export async function subscribeNotification({ endpoint, keys: { p256dh, auth } }) {
  try {
    // Pastikan token tersedia
    if (!token) {
      token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Token autentikasi tidak ditemukan.');
      }
    }

    const subscription = JSON.stringify({
      endpoint,
      keys: { p256dh, auth }
    })

    console.log(subscription);

    const response = await fetch(`${API_URL}/notifications/subscribe`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: subscription,
    });

    if (!response.ok) {
      const responseJson = await response.json();
      const error = new Error(responseJson.message || 'Gagal subscribe notifikasi');
      error.status = response.status;
      throw error;
    }

    const json = await response.json();

    return {
      ...json,
      ok: response.ok,
    };
  } catch (error) {
    console.error('Error subscribing to notifications:', error);
    throw error;
  }
}

export async function unsubscribeNotification({ endpoint }) {
  try {
    if (!token) {
      token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Token autentikasi tidak ditemukan.');
      }
    }

    const response = await fetch(`${API_URL}/notifications/subscribe`,
      {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          endpoint: endpoint,
        }),
      });

    if (!response.ok) {
      const responseJson = await response.json();
      const error = new Error(responseJson.message || 'Gagal unsubscribe notifikasi');
      error.status = response.status;
      throw error;
    }

    const json = await response.json();

    return {
      ...json,
      ok: response.ok,
    };
  } catch (error) {
    console.error('Error unsubscribing from notifications:', error);
    throw error;
  }
}