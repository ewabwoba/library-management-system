import { Route, Routes } from 'react-router-dom';
import { ReadingListProvider } from './context/ReadingListContext.jsx';
import HomePage from './pages/HomePage.jsx';
import BookDetail from './pages/BookDetail.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import SpaceBookingPage from './pages/SpaceBookingPage.jsx';
import ReadingListPage from './pages/ReadingListPage.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import AdminRoute from './components/AdminRoute.jsx';
import MyBorrowingsPage from './pages/MyBorrowingsPage.jsx';
import AdminBorrowRequestsPage from './pages/AdminBorrowRequestsPage.jsx';

export default function App() {
  return (
    <ReadingListProvider>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/books/:id" element={<BookDetail />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/reading-list" element={<ReadingListPage />} />
        <Route path="/space-booking" element={
          <ProtectedRoute><SpaceBookingPage /></ProtectedRoute>
        } />
        <Route path="/my-borrowings" element={
          <ProtectedRoute><MyBorrowingsPage /></ProtectedRoute>
        } />
        <Route path="/admin/borrow-requests" element={
          <AdminRoute><AdminBorrowRequestsPage /></AdminRoute>
        } />
        <Route path="*" element={<HomePage />} />
      </Routes>
    </ReadingListProvider>
  );
}
