import { api } from './api.js';

export async function requestBorrow(bookId) {
  const { data } = await api.post('/borrow-requests', { bookId });
  return data;
}

export async function getMyBorrowRequests() {
  const { data } = await api.get('/borrow-requests/mine');
  return data;
}

// Librarian only
export async function getAllBorrowRequests(status) {
  const { data } = await api.get('/borrow-requests', {
    params: status ? { status } : {},
  });
  return data;
}

// Librarian only. The API computes the fine when status becomes RETURNED.
export async function updateBorrowStatus(id, status) {
  const { data } = await api.patch(`/borrow-requests/${id}`, { status });
  return data;
}
