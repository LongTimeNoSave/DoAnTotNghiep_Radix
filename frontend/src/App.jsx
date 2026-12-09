import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { AppProvider } from './context/AppContext';
import { UIProvider } from './context/UIContext';
import { MainLayout } from './components/layout/MainLayout';
import { AdminLayout } from './components/layout/AdminLayout';
import { ProtectedRoute } from './components/common/ProtectedRoute';

// Public & Auth
import { LandingPage } from './modules/public/LandingPage';
import { LoginPage } from './modules/public/LoginPage';
import { RegisterPage } from './modules/public/RegisterPage';
import { ProfilePage } from './modules/public/ProfilePage';

// Phân hệ Khách hàng (Client)
import { RequestMatching } from './modules/client/RequestMatching';
import { ClientOrders } from './modules/client/ClientOrders';
import { TechniciansDirectory } from './modules/client/TechniciansDirectory';
import { FavoriteWorkers } from './modules/client/FavoriteWorkers';

// Phân hệ Thợ sửa chữa (Worker)
import { WorkerDashboard } from './modules/worker/WorkerDashboard';
import { WorkerProfileReg } from './modules/worker/WorkerProfileReg';

// Phân hệ Quản trị viên (Admin)
import { AdminDashboard } from './modules/admin/AdminDashboard';
import { WorkerApprovals } from './modules/admin/WorkerApprovals';
import { UserCategoryMgmt } from './modules/admin/UserCategoryMgmt';
import { AlgorithmConfig } from './modules/admin/AlgorithmConfig';
import { DisputeReviewMgmt } from './modules/admin/DisputeReviewMgmt';

function App() {
  return (
    <UIProvider>
      <AuthProvider>
        <AppProvider>
        <Routes>
          <Route element={<MainLayout />}>
            {/* Nhóm trang Công khai (Khách vãng lai được phép tra cứu giá & danh bạ thợ) */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/matching" element={<RequestMatching />} />
            <Route path="/technicians" element={<TechniciansDirectory />} />

            {/* Nhóm trang Yêu cầu Đăng nhập */}
            <Route element={<ProtectedRoute />}>
              <Route path="/profile" element={<ProfilePage />} />
            </Route>

            {/* Phân hệ Khách hàng (Đã xác thực) */}
            <Route element={<ProtectedRoute allowedRoles={['customer', 'admin']} />}>
              <Route path="/favorites" element={<FavoriteWorkers />} />
              <Route path="/my-orders" element={<ClientOrders />} />
            </Route>

            {/* Phân hệ Thợ sửa chữa */}
            <Route element={<ProtectedRoute allowedRoles={['technician']} />}>
              <Route path="/worker/dashboard" element={<WorkerDashboard />} />
              <Route path="/worker/profile" element={<WorkerProfileReg />} />
            </Route>

            {/* Fallback route */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>

          {/* Phân hệ Quản trị viên — Dedicated SaaS Admin Shell */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="approvals" element={<WorkerApprovals />} />
            <Route path="users-services" element={<UserCategoryMgmt />} />
            <Route path="algorithm" element={<AlgorithmConfig />} />
            <Route path="disputes" element={<DisputeReviewMgmt />} />
          </Route>
        </Routes>
        </AppProvider>
      </AuthProvider>
    </UIProvider>
  );
}

export default App;
