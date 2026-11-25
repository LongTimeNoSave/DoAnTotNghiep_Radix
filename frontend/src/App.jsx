import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { AppProvider } from './context/AppContext';
import { MainLayout } from './components/layout/MainLayout';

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
    <AuthProvider>
      <AppProvider>
        <Routes>
          <Route element={<MainLayout />}>
            {/* Nhóm trang Chung & Xác thực (Public & Auth) */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/profile" element={<ProfilePage />} />

            {/* Phân hệ Khách hàng */}
            <Route path="/matching" element={<RequestMatching />} />
            <Route path="/technicians" element={<TechniciansDirectory />} />
            <Route path="/favorites" element={<FavoriteWorkers />} />
            <Route path="/my-orders" element={<ClientOrders />} />

            {/* Phân hệ Thợ sửa chữa */}
            <Route path="/worker/dashboard" element={<WorkerDashboard />} />
            <Route path="/worker/profile" element={<WorkerProfileReg />} />

            {/* Phân hệ Quản trị viên */}
            <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/approvals" element={<WorkerApprovals />} />
            <Route path="/admin/users-services" element={<UserCategoryMgmt />} />
            <Route path="/admin/algorithm" element={<AlgorithmConfig />} />
            <Route path="/admin/disputes" element={<DisputeReviewMgmt />} />

            {/* Fallback route */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </AppProvider>
    </AuthProvider>
  );
}

export default App;
