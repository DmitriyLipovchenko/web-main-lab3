import { getUsers, getUserPosts, getUserAlbums } from './api.js';
import { debounce, safeReadStorage, safeWriteStorage } from './utils.js';

const CACHE_TTL_MS = 5 * 60 * 1000;
const USERS_CACHE_KEY = 'techshop_lab04_users_cache_v1';
const PAGE_SIZE = 6;

const els = {
  searchInput: document.querySelector('#search-input'),
  citySelect: document.querySelector('#city-select'),
  companySelect: document.querySelector('#company-select'),
  refreshBtn: document.querySelector('#refresh-btn'),
  loadingBox: document.querySelector('#state-loading'),
  errorBox: document.querySelector('#state-error'),
  errorMessage: document.querySelector('#error-message'),
  retryBtn: document.querySelector('#retry-btn'),
  emptyBox: document.querySelector('#state-empty'),
  usersList: document.querySelector('#users-list'),
  loadMoreBtn: document.querySelector('#load-more-btn'),
  detailsBox: document.querySelector('#user-details')
};

const state = {
  users: [],
  filteredUsers: [],
  visibleCount: PAGE_SIZE,
  selectedUserId: null,
  searchQuery: '',
  selectedCity: '',
  selectedCompany: '',
  isLoading: false,
  usersAbortController: null,
  detailsAbortController: null
};

function readCachedUsers() {
  const cached = safeReadStorage(USERS_CACHE_KEY, null);
  if (!cached || !Array.isArray(cached.data) || typeof cached.savedAt !== 'number') {
    return null;
  }
  const age = Date.now() - cached.savedAt;
  if (age > CACHE_TTL_MS) {
    return null;
  }
  return cached.data;
}

function writeCachedUsers(users) {
  safeWriteStorage(USERS_CACHE_KEY, {
    savedAt: Date.now(),
    data: users
  });
}

function setControlsDisabled(disabled) {
  els.searchInput.disabled = disabled;
  els.citySelect.disabled = disabled;
  els.companySelect.disabled = disabled;
  els.refreshBtn.disabled = disabled;
}

function showState({ loading = false, error = '', empty = false }) {
  els.loadingBox.hidden = !loading;
  els.errorBox.hidden = !error;
  els.errorMessage.textContent = error;
  els.emptyBox.hidden = !empty;
}

function populateFilterOptions(users) {
  const currentCity = state.selectedCity;
  const currentCompany = state.selectedCompany;

  const cities = [...new Set(users.map((u) => u.address?.city).filter(Boolean))].sort();
  const companies = [...new Set(users.map((u) => u.company?.name).filter(Boolean))].sort();

  els.citySelect.replaceChildren(new Option('Усі міста', ''));
  for (const city of cities) {
    els.citySelect.append(new Option(city, city));
  }
  els.citySelect.value = cities.includes(currentCity) ? currentCity : '';
  state.selectedCity = els.citySelect.value;

  els.companySelect.replaceChildren(new Option('Усі компанії', ''));
  for (const company of companies) {
    els.companySelect.append(new Option(company, company));
  }
  els.companySelect.value = companies.includes(currentCompany) ? currentCompany : '';
  state.selectedCompany = els.companySelect.value;
}

function applyFilters({ resetPage = true } = {}) {
  const q = state.searchQuery.trim().toLowerCase();

  state.filteredUsers = state.users.filter((user) => {
    const matchesSearch =
      !q ||
      String(user.name || '').toLowerCase().includes(q) ||
      String(user.email || '').toLowerCase().includes(q) ||
      String(user.username || '').toLowerCase().includes(q);

    const matchesCity = !state.selectedCity || user.address?.city === state.selectedCity;
    const matchesCompany = !state.selectedCompany || user.company?.name === state.selectedCompany;

    return matchesSearch && matchesCity && matchesCompany;
  });

  if (resetPage) {
    state.visibleCount = PAGE_SIZE;
  }

  renderUsers();
}

function createUserCard(user) {
  const li = document.createElement('li');
  li.className = 'user-card';
  if (user.id === state.selectedUserId) {
    li.classList.add('user-card--active');
  }

  const nameEl = document.createElement('h2');
  nameEl.className = 'user-card__name';
  nameEl.textContent = user.name || 'Без імені';

  const nickEl = document.createElement('p');
  nickEl.className = 'user-card__meta';
  nickEl.textContent = `@${user.username || '—'} · ${user.email || '—'}`;

  const cityEl = document.createElement('p');
  cityEl.className = 'user-card__meta';
  cityEl.textContent = `Місто: ${user.address?.city || '—'}`;

  const companyEl = document.createElement('p');
  companyEl.className = 'user-card__meta';
  companyEl.textContent = `Компанія: ${user.company?.name || '—'}`;

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'user-card__btn';
  btn.textContent = 'Деталі';
  btn.addEventListener('click', () => {
    selectUser(user);
  });

  li.append(nameEl, nickEl, cityEl, companyEl, btn);
  return li;
}

function renderUsers() {
  if (state.isLoading) {
    els.usersList.replaceChildren();
    els.loadMoreBtn.hidden = true;
    return;
  }

  if (state.filteredUsers.length === 0) {
    els.usersList.replaceChildren();
    els.loadMoreBtn.hidden = true;
    showState({ loading: false, error: '', empty: true });
    return;
  }

  showState({ loading: false, error: '', empty: false });

  const slice = state.filteredUsers.slice(0, state.visibleCount);
  const fragment = document.createDocumentFragment();
  for (const user of slice) {
    fragment.append(createUserCard(user));
  }
  els.usersList.replaceChildren(fragment);

  els.loadMoreBtn.hidden = state.visibleCount >= state.filteredUsers.length;
}

async function loadUsers({ forceRefresh = false } = {}) {
  if (state.usersAbortController) {
    state.usersAbortController.abort();
  }

  if (!forceRefresh) {
    const cachedUsers = readCachedUsers();
    if (cachedUsers) {
      state.users = cachedUsers;
      populateFilterOptions(state.users);
      applyFilters({ resetPage: true });
      return;
    }
  }

  const controller = new AbortController();
  state.usersAbortController = controller;
  state.isLoading = true;
  setControlsDisabled(true);
  showState({ loading: true, error: '', empty: false });
  renderUsers();

  try {
    const users = await getUsers({ signal: controller.signal });
    if (controller.signal.aborted) {
      return;
    }

    state.users = Array.isArray(users) ? users : [];
    writeCachedUsers(state.users);
    populateFilterOptions(state.users);
    state.isLoading = false;
    setControlsDisabled(false);
    applyFilters({ resetPage: true });
  } catch (error) {
    if (error?.isAborted || controller.signal.aborted) {
      return;
    }
    state.isLoading = false;
    setControlsDisabled(false);
    els.usersList.replaceChildren();
    els.loadMoreBtn.hidden = true;
    showState({
      loading: false,
      error: error?.message || 'Не вдалося завантажити користувачів.',
      empty: false
    });
  } finally {
    if (state.usersAbortController === controller) {
      state.usersAbortController = null;
    }
  }
}

async function measureSequentialVsParallel(userId, signal) {
  const seqStart = performance.now();
  const seqPosts = await getUserPosts(userId, { signal });
  const seqAlbums = await getUserAlbums(userId, { signal });
  const sequentialMs = Math.round(performance.now() - seqStart);

  const parStart = performance.now();
  const [parPosts, parAlbums] = await Promise.all([
    getUserPosts(userId, { signal }),
    getUserAlbums(userId, { signal })
  ]);
  const parallelMs = Math.round(performance.now() - parStart);

  return {
    sequentialMs,
    parallelMs,
    postsCount: Array.isArray(parPosts) ? parPosts.length : seqPosts.length,
    albumsCount: Array.isArray(parAlbums) ? parAlbums.length : seqAlbums.length
  };
}

function renderDetailsPlaceholder(text) {
  const p = document.createElement('p');
  p.className = 'api-hint';
  p.textContent = text;
  els.detailsBox.replaceChildren(p);
}

function renderUserDetails(user, postsResult, albumsResult, timing) {
  const wrapper = document.createElement('div');

  const title = document.createElement('h2');
  title.textContent = user.name || 'Користувач';

  const info = document.createElement('p');
  info.className = 'user-card__meta';
  info.textContent = `${user.email || '—'} · ${user.phone || '—'} · ${user.website || '—'}`;

  const timingInfo = document.createElement('p');
  timingInfo.className = 'user-card__meta';
  timingInfo.textContent = `Паралельно (Promise.all): ${timing.parallelMs} мс | Послідовно: ${timing.sequentialMs} мс`;

  const postsHeading = document.createElement('h3');
  const postsList = document.createElement('ul');

  if (postsResult.status === 'fulfilled') {
    const posts = Array.isArray(postsResult.value) ? postsResult.value : [];
    postsHeading.textContent = `Публікації (${posts.length})`;
    for (const post of posts.slice(0, 5)) {
      const item = document.createElement('li');
      item.textContent = post.title || 'Без назви';
      postsList.append(item);
    }
  } else {
    postsHeading.textContent = 'Публікації';
    const item = document.createElement('li');
    item.textContent = `Помилка завантаження постів: ${postsResult.reason?.message || 'невідома помилка'}`;
    postsList.append(item);
  }

  const albumsHeading = document.createElement('h3');
  const albumsList = document.createElement('ul');

  if (albumsResult.status === 'fulfilled') {
    const albums = Array.isArray(albumsResult.value) ? albumsResult.value : [];
    albumsHeading.textContent = `Альбоми (${albums.length})`;
    for (const album of albums.slice(0, 5)) {
      const item = document.createElement('li');
      item.textContent = album.title || 'Без назви';
      albumsList.append(item);
    }
  } else {
    albumsHeading.textContent = 'Альбоми';
    const item = document.createElement('li');
    item.textContent = `Помилка завантаження альбомів: ${albumsResult.reason?.message || 'невідома помилка'}`;
    albumsList.append(item);
  }

  wrapper.append(title, info, timingInfo, postsHeading, postsList, albumsHeading, albumsList);
  els.detailsBox.replaceChildren(wrapper);
}

async function selectUser(user) {
  if (state.detailsAbortController) {
    state.detailsAbortController.abort();
  }

  const controller = new AbortController();
  state.detailsAbortController = controller;
  state.selectedUserId = user.id;
  renderUsers();
  renderDetailsPlaceholder(`Завантаження публікацій та альбомів для ${user.name}...`);

  try {
    const parStart = performance.now();
    const settled = await Promise.allSettled([
      getUserPosts(user.id, { signal: controller.signal }),
      getUserAlbums(user.id, { signal: controller.signal })
    ]);
    const parallelMs = Math.round(performance.now() - parStart);

    if (controller.signal.aborted) {
      return;
    }

    const [postsResult, albumsResult] = settled;
    let sequentialMs = '—';
    try {
      const seqStart = performance.now();
      await getUserPosts(user.id, { signal: controller.signal });
      await getUserAlbums(user.id, { signal: controller.signal });
      sequentialMs = Math.round(performance.now() - seqStart);
    } catch {
      sequentialMs = 'скасовано';
    }

    if (controller.signal.aborted) {
      return;
    }

    console.info(`[Lab04] User #${user.id} parallel: ${parallelMs}ms | sequential: ${sequentialMs}ms`);
    renderUserDetails(user, postsResult, albumsResult, { parallelMs, sequentialMs });
  } catch (error) {
    if (error?.isAborted || controller.signal.aborted) {
      return;
    }
    renderDetailsPlaceholder(error?.message || 'Не вдалося завантажити деталі користувача.');
  } finally {
    if (state.detailsAbortController === controller) {
      state.detailsAbortController = null;
    }
  }
}

const debouncedSearch = debounce((value) => {
  state.searchQuery = value;
  applyFilters({ resetPage: true });
}, 350);

els.searchInput.addEventListener('input', (event) => {
  debouncedSearch(event.target.value);
});

els.citySelect.addEventListener('change', (event) => {
  state.selectedCity = event.target.value;
  applyFilters({ resetPage: true });
});

els.companySelect.addEventListener('change', (event) => {
  state.selectedCompany = event.target.value;
  applyFilters({ resetPage: true });
});

els.refreshBtn.addEventListener('click', () => {
  loadUsers({ forceRefresh: true });
});

els.retryBtn.addEventListener('click', () => {
  loadUsers({ forceRefresh: true });
});

els.loadMoreBtn.addEventListener('click', () => {
  state.visibleCount += PAGE_SIZE;
  renderUsers();
});

window.lab04Debug = {
  measureSequentialVsParallel
};

loadUsers();