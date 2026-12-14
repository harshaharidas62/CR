import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from 'react-router-dom';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Layout from './components/layout/Layout';
import ProtectedRoute from './components/layout/ProtectedRoute';
import DashboardPage from './pages/DashboardPage';
import LeadCreatePage from './pages/LeadCreatePage';
import LeadDetailPage from './pages/LeadDetailPage';
import LeadEditPage from './pages/LeadEditPage';
import LeadsPage from './pages/LeadsPage';
import LoginPage from './pages/LoginPage';
import NotFoundPage from './pages/NotFoundPage';
import { verifyAuth } from './store/authSlice';
import { clearNotification } from './store/leadSlice';

function AppShell() {
  const dispatch = useDispatch();
  const { token } = useSelector((state) => state.auth);
  const { notification } = useSelector((state) => state.leads);

  // Verify existing session via GET /auth/me on application startup
  useEffect(() => {
    if (token) {
      dispatch(verifyAuth());
    }
  }, [dispatch, token]);

  // Central Redux notification dispatcher -> React Toastify
  useEffect(() => {
    if (!notification) return;

    const { type, message } = notification;
    if (type === 'success') toast.success(message);
    else if (type === 'error') toast.error(message);
    else if (type === 'warning') toast.warning(message);
    else toast.info(message);

    dispatch(clearNotification());
  }, [notification, dispatch]);

  return (
    <>
      <Routes>
        <Route path="/login" element={<LoginPage key="login" initialMode="login" />} />
        <Route path="/register" element={<LoginPage key="register" initialMode="register" />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<Layout />}>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/leads" element={<LeadsPage />} />
            <Route path="/leads/new" element={<LeadCreatePage />} />
            <Route path="/leads/:id" element={<LeadDetailPage />} />
            <Route path="/leads/:id/edit" element={<LeadEditPage />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>

      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnHover
        theme="colored"
      />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}
