export function getToken() {
  return localStorage.getItem('access_token');
}

export function getUser() {
  try {
    return JSON.parse(localStorage.getItem('auth_user'));
  } catch {
    return null;
  }
}

// UI convenience only: the API enforces roles on every protected route.
export function isLibrarian() {
  return getUser()?.role === 'LIBRARIAN';
}

export function clearSession() {
  localStorage.removeItem('access_token');
  localStorage.removeItem('auth_user');
}
