import { loadStories, renderLogin, renderAddStory, renderSavedStories, renderStoryDetail } from './presenter.js';
import { showNotFound } from './view.js';
import { getToken } from './model.js';

export function router(container) {
  const hash = window.location.hash;
  const token = getToken();

  if (!navigator.onLine && window.location.hash === '#/') {
    console.log('Anda sedang offline!');
    window.location.href = '/offline.html'
  }

  if ((!hash || hash === '#/login') && token) {
    window.location.hash = '#/';
    return;
  }

  if (!token && hash !== '#/login') {
    window.location.hash = '#/login';
    return;
  }

  if (hash === '#/login') {
    renderLogin(container);
  } else if (hash === '#/saved') {
    renderSavedStories(container);
  } else if (hash === '#/add') {
    renderAddStory(container);
  } else if (hash.startsWith('#/story/')) {
    const id = hash.split('/')[2];
    if (id) {
      console.log('Story ID:', id);
      renderStoryDetail(container, id);
    } else {
      showNotFound(); // Handle invalid story route (e.g., #/story/)
    }
  } else if (hash === '#/') {
    loadStories(container);
  } else {
    showNotFound();
  }
}