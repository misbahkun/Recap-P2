import { login, saveToken, getToken, clearToken, addStory, getStories, getStoryById } from './model.js';
import { saveStory, getAllStories, deleteStory } from './idb.js';
import {
  showLoginForm, showStoryList, showAddStoryForm, showSavedStories, showStoryDetail,
  bindLoginForm, bindStoryListEvents, bindAddStoryForm, bindSavedListEvents
} from './view.js';
import { retrySubscription } from './app.js'; // Import retrySubscription

// Track previous route
let previousRoute = '#/';
let lastStoryRoute = null;

export function initApp(container) {
  renderLogin(container);
}

export function renderLogin(container) {
  container.innerHTML = showLoginForm();
  bindLoginForm(container, async (email, password, setMessage) => {
    setMessage('Loading...');
    const result = await login(email, password);
    if (!result.error) {
      saveToken(result.loginResult.token);
      window.location.hash = '#/';
      await retrySubscription(); // Retry subscription after successful login
    } else {
      setMessage('Login gagal: ' + result.message);
    }
  });
}

export async function loadStories(container) {
  container.innerHTML = '<p>Loading stories...</p>';

  if (!navigator.onLine) {
    window.location.href = '/offline.html'
    return
  }

  try {
    const token = getToken();
    if (!token) {
      window.location.hash = '#/login';
      return;
    }
    const response = await getStories(token);
    if (response.error) {
      container.innerHTML = `<p>Error loading stories: ${response.message}</p>`;
      return;
    }
    const stories = response.listStory || [];
    const savedStories = await getAllStories();
    const savedIds = savedStories.map(s => s.id);
    container.innerHTML = showStoryList(stories, savedIds);
    bindStoryListEvents(container, {
      onAdd: () => window.location.hash = '#/add',
      onLogout: () => {
        clearToken();
        renderLogin(container);
      },
      onHome: () => window.location.hash = '#/',
      onSaved: () => window.location.hash = '#/saved',
      onSave: async (id) => {
        const story = stories.find(s => s.id === id);
        if (story) {
          await saveStory(story);
          loadStories(container);
        }
      },
      onMapReady: (map, stories) => {
        stories.forEach(story => {
          if (story.lat && story.lon) {
            L.marker([story.lat, story.lon]).addTo(map)
              .bindPopup(`<b>${story.name}</b><br>${story.description}`);
          }
        });
      }
    }, stories);
    // Store previous route
    previousRoute = window.location.hash || '#/';
  } catch (err) {
    container.innerHTML = `<p>Error loading stories: ${err.message}</p>`;
  }
}

export async function renderStoryDetail(container, id) {
  container.innerHTML = '<p>Loading story...</p>';
  try {
    const token = getToken();
    if (!token) {
      window.location.hash = '#/login';
      return;
    }
    const response = await getStoryById(token, id);
    if (response.error) {
      container.innerHTML = `<p>Error loading story: ${response.message}</p>`;
      return;
    }
    const story = response.story;
    container.innerHTML = showStoryDetail(story);
    // Initialize map
    if (story.lat && story.lon) {
      const map = L.map('map').setView([story.lat, story.lon], 13);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
      }).addTo(map);
      L.marker([story.lat, story.lon]).addTo(map);
    }
    // Store previous route
    lastStoryRoute = previousRoute;
  } catch (err) {
    container.innerHTML = `<p>Error loading story: ${err.message}</p>`;
  }
}

export async function renderAddStory(container) {
  container.innerHTML = showAddStoryForm();
  bindAddStoryForm(container, async (formData, setMessage, stopCamera) => {
    const token = getToken();
    const result = await addStory(token, formData);
    setMessage(result.message);
    stopCamera();
    if (!result.error) {
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.ready.then(reg => {
          if (Notification.permission === 'granted') {
            reg.showNotification('Story berhasil dibuat', {
              body: `Anda telah membuat story baru dengan deskripsi: ${formData.get('description')}`
            });
          } else if (Notification.permission !== 'denied') {
            Notification.requestPermission().then(permission => {
              if (permission === 'granted') {
                reg.showNotification('Story berhasil dibuat', {
                  body: `Anda telah membuat story baru dengan deskripsi: ${formData.get('description')}`
                });
              }
            });
          }
        });
      }
      window.location.hash = '#/';
    }
  });
}

export async function renderSavedStories(container) {
  const saved = await getAllStories();
  container.innerHTML = showSavedStories(saved);
  bindSavedListEvents(container, {
    onHome: () => window.location.hash = '#/',
    onAdd: () => window.location.hash = '#/add',
    onSaved: () => window.location.hash = '#/saved',
    onLogout: async () => {
      await clearToken();
      renderLogin(container);
    },
    onDelete: async (id) => {
      await deleteStory(id);
      renderSavedStories(container);
    }
  });
  // Store previous route
  previousRoute = '#/saved';
}

export function renderLoginOrHome(container) {
  if (getToken()) {
    loadStories(container);
  } else {
    renderLogin(container);
  }
}

export async function loadSavedStoriesOffline() {
  const saved = await getAllStories();
  document.getElementById('offline-content').innerHTML = showSavedStories(saved);
}

// Expose previous route for view.js
window.getPreviousRoute = () => lastStoryRoute || previousRoute;