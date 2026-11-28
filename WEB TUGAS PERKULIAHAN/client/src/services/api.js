// API client service

const BASE_URL = '/api';

async function handleResponse(res) {
  if (res.status === 401) {
    // Sesi habis / belum login -> beri tahu aplikasi agar menampilkan halaman login
    window.dispatchEvent(new Event('auth:unauthorized'));
  }
  if (!res.ok) {
    let errorMsg = 'Terjadi kesalahan pada server';
    try {
      const err = await res.json();
      errorMsg = err.error || err.message || errorMsg;
    } catch (_) {}
    throw new Error(errorMsg);
  }
  return res.json();
}

// Course endpoints
export async function getCourses() {
  const res = await fetch(`${BASE_URL}/courses`);
  return handleResponse(res);
}

export async function getCourse(id) {
  const res = await fetch(`${BASE_URL}/courses/${id}`);
  return handleResponse(res);
}

export async function createCourse(data) {
  const res = await fetch(`${BASE_URL}/courses`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  return handleResponse(res);
}

export async function updateCourse(id, data) {
  const res = await fetch(`${BASE_URL}/courses/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  return handleResponse(res);
}

export async function deleteCourse(id) {
  const res = await fetch(`${BASE_URL}/courses/${id}`, {
    method: 'DELETE'
  });
  return handleResponse(res);
}

// Task endpoints
export async function getTasks(filters = {}) {
  const params = new URLSearchParams();
  if (filters.courseId) params.append('courseId', filters.courseId);
  if (filters.type) params.append('type', filters.type);
  if (filters.status) params.append('status', filters.status);
  if (filters.search) params.append('search', filters.search);

  const res = await fetch(`${BASE_URL}/tasks?${params.toString()}`);
  return handleResponse(res);
}

export async function createTask(data) {
  const res = await fetch(`${BASE_URL}/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  return handleResponse(res);
}

export async function updateTask(id, data) {
  const res = await fetch(`${BASE_URL}/tasks/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  return handleResponse(res);
}

export async function updateTaskStatus(id, status) {
  const res = await fetch(`${BASE_URL}/tasks/${id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status })
  });
  return handleResponse(res);
}

export async function toggleTaskMemberChecklist(taskId, memberId) {
  const res = await fetch(`${BASE_URL}/tasks/${taskId}/checklist/${memberId}`, {
    method: 'PATCH'
  });
  return handleResponse(res);
}

export async function deleteTask(id) {
  const res = await fetch(`${BASE_URL}/tasks/${id}`, {
    method: 'DELETE'
  });
  return handleResponse(res);
}

// Material endpoints
export async function getMaterials(filters = {}) {
  const params = new URLSearchParams();
  if (filters.courseId) params.append('courseId', filters.courseId);
  if (filters.category) params.append('category', filters.category);
  if (filters.search) params.append('search', filters.search);

  const res = await fetch(`${BASE_URL}/materials?${params.toString()}`);
  return handleResponse(res);
}

export async function createMaterial(data) {
  const res = await fetch(`${BASE_URL}/materials`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  return handleResponse(res);
}

export async function updateMaterial(id, data) {
  const res = await fetch(`${BASE_URL}/materials/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  return handleResponse(res);
}

export async function deleteMaterial(id) {
  const res = await fetch(`${BASE_URL}/materials/${id}`, {
    method: 'DELETE'
  });
  return handleResponse(res);
}

// Upload file endpoint
export async function uploadFile(file) {
  const formData = new FormData();
  formData.append('file', file);

  const res = await fetch(`${BASE_URL}/upload`, {
    method: 'POST',
    body: formData
  });
  return handleResponse(res);
}

// Dashboard statistics
export async function getDashboardData() {
  const res = await fetch(`${BASE_URL}/dashboard`);
  return handleResponse(res);
}

// Backup & restore
export async function exportBackup() {
  window.location.href = `${BASE_URL}/backup/export`;
}

export async function importBackup(jsonData) {
  const res = await fetch(`${BASE_URL}/backup/import`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(jsonData)
  });
  return handleResponse(res);
}

// Auth endpoints
export async function getAuthStatus() {
  const res = await fetch(`${BASE_URL}/auth/status`);
  return handleResponse(res);
}

export async function loginUser(username, password) {
  const res = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  });
  return handleResponse(res);
}

export async function registerUser(username, password) {
  const res = await fetch(`${BASE_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  });
  return handleResponse(res);
}

export async function logoutUser() {
  const res = await fetch(`${BASE_URL}/auth/logout`, { method: 'POST' });
  return handleResponse(res);
}
