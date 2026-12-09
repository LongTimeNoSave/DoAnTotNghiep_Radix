import { createContext, useContext, useState, useEffect } from 'react';
import { INITIAL_USERS } from '../data/mockData';
import { backendApi } from '../services/backendApi';
import { sanitizeCustomAvatar } from '../utils/avatarUtils';

const AuthContext = createContext();

const DEMO_CREDENTIAL_MAP = {
  customer: 'quochuy',
  technician: 'vantuan_tech',
  admin: 'admin',
};

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('radix_auth_user');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed) {
          return { ...parsed, avatar: sanitizeCustomAvatar(parsed.avatar) };
        }
      } catch {
        /* ignore */
      }
    }
    return INITIAL_USERS[0];
  });

  const [role, setRole] = useState(() => {
    const saved = localStorage.getItem('radix_auth_role');
    return saved || 'customer';
  });

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('radix_auth_user', JSON.stringify(currentUser));
      localStorage.setItem('radix_auth_role', currentUser.role);
      setRole(currentUser.role);
    } else {
      localStorage.removeItem('radix_auth_user');
      localStorage.setItem('radix_auth_role', 'guest');
      setRole('guest');
    }
  }, [currentUser]);

  const syncJwtForDemoUser = async (username, password = 'password123') => {
    try {
      const tokenRes = await backendApi.obtainToken(username, password);
      if (tokenRes?.access) {
        localStorage.setItem('radix_access_token', tokenRes.access);
        if (tokenRes.refresh) {
          localStorage.setItem('radix_refresh_token', tokenRes.refresh);
        }
        const profile = await backendApi.getProfile();
        if (profile?.id) {
          setCurrentUser((prev) => ({
            ...prev,
            id: profile.id,
            username: profile.username,
            email: profile.email,
            fullName: profile.full_name || prev?.fullName,
            phone: profile.phone || prev?.phone,
            role: profile.role,
            avatar:
              sanitizeCustomAvatar(profile.avatar_url) ||
              sanitizeCustomAvatar(prev?.avatar),
            address:
              profile.customer_profile?.address ||
              profile.technician_profile?.address ||
              prev?.address ||
              'TP. Đà Nẵng',
          }));
          localStorage.setItem('radix_auth_role', profile.role);
          window.dispatchEvent(new Event('radix-auth-changed'));
        }
      }
    } catch {
      // Backend offline hoặc chưa chạy -> tiếp tục dùng dữ liệu Mock mượt mà
    }
  };

  // Chuyển đổi vai trò nhanh trên thanh điều hướng (Demo switcher)
  const switchRole = (newRole) => {
    if (newRole === 'guest') {
      localStorage.removeItem('radix_access_token');
      localStorage.removeItem('radix_refresh_token');
      localStorage.removeItem('radix_auth_user');
      localStorage.setItem('radix_auth_role', 'guest');
      setCurrentUser(null);
      setRole('guest');
      window.dispatchEvent(new Event('radix-auth-changed'));
      return;
    }

    const matchingUser = INITIAL_USERS.find((u) => u.role === newRole) || {
      id: `usr-${newRole}-demo`,
      username: `${newRole}_demo`,
      fullName:
        newRole === 'technician'
          ? 'Nguyễn Văn Tuấn (Thợ)'
          : newRole === 'admin'
          ? 'Quản trị viên'
          : 'Khách hàng Demo',
      email: `${newRole}@radix.vn`,
      phone: '0988 123 456',
      role: newRole,
      address: 'TP. Đà Nẵng',
    };

    // Xóa JWT cũ trước khi đổi vai trò để tránh gửi nhầm token của vai trò trước
    localStorage.removeItem('radix_access_token');
    localStorage.removeItem('radix_refresh_token');
    localStorage.setItem('radix_auth_user', JSON.stringify(matchingUser));
    localStorage.setItem('radix_auth_role', newRole);
    setCurrentUser(matchingUser);
    setRole(newRole);
    window.dispatchEvent(new Event('radix-auth-changed'));

    const demoUsername = DEMO_CREDENTIAL_MAP[newRole];
    if (demoUsername) {
      syncJwtForDemoUser(demoUsername);
    }
  };

  const login = async (emailOrUsername, password) => {
    // 1. Kiểm tra nếu tài khoản đã bị Quản trị viên khóa trong danh sách quản lý người dùng
    try {
      const savedUsers = JSON.parse(
        localStorage.getItem('radix_users_dn_v2') || '[]'
      );
      const lockedMatch = savedUsers.find(
        (u) =>
          (u.username === emailOrUsername || u.email === emailOrUsername) &&
          u.status === 'locked'
      );
      if (lockedMatch) {
        return {
          success: false,
          error:
            'Tài khoản này đã bị Quản trị viên tạm khóa. Vui lòng liên hệ trung tâm điều phối để được hỗ trợ.',
        };
      }
    } catch {
      /* ignore parse error */
    }

    try {
      const tokenRes = await backendApi.obtainToken(emailOrUsername, password);
      if (tokenRes?.access) {
        localStorage.setItem('radix_access_token', tokenRes.access);
        if (tokenRes.refresh) {
          localStorage.setItem('radix_refresh_token', tokenRes.refresh);
        }
        const profile = await backendApi.getProfile();
        const loggedUser = {
          id: profile.id,
          username: profile.username,
          email: profile.email,
          fullName: profile.full_name,
          phone: profile.phone || '0912 345 678',
          role: profile.role,
          avatar: sanitizeCustomAvatar(profile.avatar_url),
          address:
            profile.customer_profile?.address ||
            profile.technician_profile?.address ||
            'TP. Đà Nẵng',
        };
        setCurrentUser(loggedUser);
        setRole(loggedUser.role);
        localStorage.setItem('radix_auth_role', loggedUser.role);
        window.dispatchEvent(new Event('radix-auth-changed'));
        return { success: true, user: loggedUser };
      }
    } catch (err) {
      // Nếu Backend phản hồi 400/401 (sai mật khẩu hoặc tài khoản bị khóa) -> trả lỗi thật, không cho fallback!
      if (err?.response && [400, 401, 403].includes(err.response.status)) {
        localStorage.removeItem('radix_access_token');
        localStorage.removeItem('radix_refresh_token');
        return {
          success: false,
          error:
            err.response.data?.detail ||
            'Tên đăng nhập hoặc mật khẩu không chính xác. Vui lòng kiểm tra lại.',
        };
      }
      // Chỉ fallback sang dữ liệu Mock khi Backend thực sự chưa bật (lỗi mạng)
    }

    const found = INITIAL_USERS.find(
      (u) => u.username === emailOrUsername || u.email === emailOrUsername
    );
    if (found) {
      setCurrentUser(found);
      setRole(found.role);
      return { success: true, user: found };
    }

    const fallbackUser = {
      id: 'usr-' + Date.now(),
      username: emailOrUsername,
      email: emailOrUsername.includes('@')
        ? emailOrUsername
        : `${emailOrUsername}@example.com`,
      fullName: emailOrUsername,
      role: 'customer',
      phone: '0912 345 678',
      address: 'Quận Hải Châu, TP. Đà Nẵng',
    };
    setCurrentUser(fallbackUser);
    setRole('customer');
    return { success: true, user: fallbackUser };
  };

  const logout = () => {
    localStorage.removeItem('radix_access_token');
    localStorage.removeItem('radix_refresh_token');
    localStorage.removeItem('radix_auth_user');
    localStorage.setItem('radix_auth_role', 'guest');
    setCurrentUser(null);
    setRole('guest');
    window.dispatchEvent(new Event('radix-auth-changed'));
  };

  const updateProfile = async (updatedData) => {
    const cleanName = (updatedData.fullName || '').trim();
    const parts = cleanName.split(/\s+/);
    const last_name = parts.length > 1 ? parts.pop() : cleanName;
    const first_name = parts.join(' ') || cleanName;

    setCurrentUser((prev) => ({
      ...prev,
      ...updatedData,
      fullName: cleanName || prev?.fullName,
    }));

    if (localStorage.getItem('radix_access_token')) {
      try {
        const patchPayload = {
          first_name,
          last_name,
          phone: updatedData.phone,
          email: updatedData.email,
          address: updatedData.address,
          latitude: updatedData.latitude,
          longitude: updatedData.longitude,
        };
        // Chỉ gửi avatar_url khi người dùng thực sự cập nhật/xóa avatar (tránh WorkerProfileReg ghi đè thành chuỗi rỗng)
        if (updatedData.avatar !== undefined) {
          patchPayload.avatar_url = updatedData.avatar ?? '';
        }
        const res = await backendApi.updateProfile(patchPayload);
        if (res?.id) {
          setCurrentUser((prev) => ({
            ...prev,
            fullName: res.full_name || cleanName || prev?.fullName,
            email: res.email || prev?.email,
            phone: res.phone || prev?.phone,
            avatar:
              updatedData.avatar !== undefined
                ? sanitizeCustomAvatar(res.avatar_url ?? updatedData.avatar)
                : sanitizeCustomAvatar(res.avatar_url || prev?.avatar),
            address:
              res.customer_profile?.address ||
              res.technician_profile?.address ||
              updatedData.address ||
              prev?.address,
          }));
          window.dispatchEvent(new Event('radix-auth-changed'));
        }
        return { success: true };
      } catch (err) {
        if (err?.response?.data) {
          const firstMsg = Object.values(err.response.data).flat()[0];
          if (typeof firstMsg === 'string') {
            return { success: false, error: firstMsg };
          }
        }
      }
    }
    return { success: true };
  };

  const registerUser = async ({
    fullName,
    username,
    email,
    phone,
    password,
    confirmPassword,
    role: targetRole = 'customer',
    address = 'Quận Hải Châu, TP. Đà Nẵng',
  }) => {
    const cleanName = (fullName || '').trim();
    const parts = cleanName.split(/\s+/);
    const last_name = parts.length > 1 ? parts.pop() : cleanName;
    const first_name = parts.join(' ') || cleanName;
    const resolvedUsername =
      (username || '').trim() ||
      email.split('@')[0] + '_' + Math.floor(100 + Math.random() * 900);

    try {
      const res = await backendApi.register({
        username: resolvedUsername,
        email,
        password,
        password2: confirmPassword,
        first_name,
        last_name,
        phone,
        role: targetRole,
        address,
      });

      if (res?.tokens?.access) {
        localStorage.setItem('radix_access_token', res.tokens.access);
        if (res.tokens.refresh) {
          localStorage.setItem('radix_refresh_token', res.tokens.refresh);
        }
        const registeredUser = {
          id: res.user.id,
          username: res.user.username,
          email: res.user.email,
          fullName: cleanName,
          phone,
          role: res.user.role,
          address,
        };
        setCurrentUser(registeredUser);
        setRole(registeredUser.role);
        localStorage.setItem('radix_auth_role', registeredUser.role);
        window.dispatchEvent(new Event('radix-auth-changed'));
        return { success: true, user: registeredUser, fromBackend: true };
      }
    } catch (err) {
      // Nếu lỗi validate từ Backend (trùng email/username, mật khẩu yếu) thì trả về thông báo rõ ràng
      if (err?.response?.data) {
        const data = err.response.data;
        const firstMsg = Object.values(data).flat()[0];
        if (typeof firstMsg === 'string') {
          return { success: false, error: firstMsg };
        }
      }
      // Nếu Backend đang tắt (Network Error), tự động tạo tài khoản cục bộ mượt mà
    }

    const localUser = {
      id: 'usr-' + Date.now(),
      username: resolvedUsername,
      email,
      fullName: cleanName,
      phone,
      role: targetRole,
      address,
      status: 'active',
    };
    localStorage.setItem('radix_auth_user', JSON.stringify(localUser));
    localStorage.setItem('radix_auth_role', targetRole);
    setCurrentUser(localUser);
    setRole(targetRole);
    window.dispatchEvent(new Event('radix-auth-changed'));
    return { success: true, user: localUser, fromBackend: false };
  };

  const changePassword = async (oldPassword, newPassword) => {
    if (localStorage.getItem('radix_access_token')) {
      try {
        await backendApi.changePassword({
          old_password: oldPassword,
          new_password: newPassword,
        });
        return { success: true };
      } catch (err) {
        if (err?.response?.data) {
          const firstMsg = Object.values(err.response.data).flat()[0];
          return {
            success: false,
            error:
              typeof firstMsg === 'string'
                ? firstMsg
                : 'Mật khẩu hiện tại không đúng hoặc mật khẩu mới quá yếu.',
          };
        }
      }
    }
    return { success: true };
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        role,
        isAuthenticated: !!currentUser,
        switchRole,
        login,
        registerUser,
        changePassword,
        logout,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
