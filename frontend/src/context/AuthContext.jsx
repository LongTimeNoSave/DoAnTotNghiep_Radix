import { createContext, useContext, useState, useEffect } from 'react';
import { INITIAL_USERS } from '../data/mockData';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('radix_auth_user');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* ignore */ }
    }
    // Mặc định ban đầu đăng nhập vai trò Khách hàng để dễ demo
    return INITIAL_USERS[0];
  });

  const [role, setRole] = useState(() => {
    const saved = localStorage.getItem('radix_auth_role');
    return saved || 'customer'; // customer | technician | admin | guest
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

  // Hàm chuyển đổi vai trò nhanh trên thanh điều hướng (Demo switcher)
  const switchRole = (newRole) => {
    if (newRole === 'guest') {
      setCurrentUser(null);
      setRole('guest');
      return;
    }
    const matchingUser = INITIAL_USERS.find(u => u.role === newRole) || {
      id: `usr-${newRole}-demo`,
      username: `${newRole}_demo`,
      fullName: newRole === 'technician' ? 'Nguyễn Văn Tuấn (Thợ)' : newRole === 'admin' ? 'Quản trị viên' : 'Khách hàng Demo',
      email: `${newRole}@radix.vn`,
      phone: '0988 123 456',
      role: newRole,
      address: 'TP. Hồ Chí Minh'
    };
    setCurrentUser(matchingUser);
    setRole(newRole);
  };

  const login = (emailOrUsername, password) => {
    const found = INITIAL_USERS.find(
      u => u.username === emailOrUsername || u.email === emailOrUsername
    );
    if (found) {
      setCurrentUser(found);
      setRole(found.role);
      return { success: true, user: found };
    }
    // Nếu không khớp tài khoản mẫu sẵn, tạo phiên đăng nhập linh hoạt
    const fallbackUser = {
      id: 'usr-' + Date.now(),
      username: emailOrUsername,
      email: emailOrUsername.includes('@') ? emailOrUsername : `${emailOrUsername}@example.com`,
      fullName: emailOrUsername,
      role: 'customer',
      phone: '0912 345 678',
      address: 'Quận 1, TP. Hồ Chí Minh'
    };
    setCurrentUser(fallbackUser);
    setRole('customer');
    return { success: true, user: fallbackUser };
  };

  const logout = () => {
    setCurrentUser(null);
    setRole('guest');
  };

  const updateProfile = (updatedData) => {
    setCurrentUser(prev => ({ ...prev, ...updatedData }));
  };

  return (
    <AuthContext.Provider value={{
      currentUser,
      role,
      isAuthenticated: !!currentUser,
      switchRole,
      login,
      logout,
      updateProfile
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
