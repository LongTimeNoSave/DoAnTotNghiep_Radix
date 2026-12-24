import axiosClient from '../api/axiosClient';
import { resolveAvatarSrc } from '../utils/avatarUtils';

export const mapCategoryFromApi = (cat) => ({
  id: cat.id,
  name: cat.name,
  code: cat.code,
  icon: cat.icon || 'Wrench',
  shortDesc: cat.description || '',
  minPrice: cat.min_price,
  maxPrice: cat.max_price,
  unit: cat.unit || 'lần sửa',
  popularServices: cat.popular_services || [],
});

export const mapTechnicianFromApi = (t) => ({
  id: t.id,
  userId: t.id,
  fullName: t.full_name,
  specialty: t.specialty,
  categoryCodes: t.category_codes || [],
  experienceYears: t.experience_years ?? 1,
  phone: t.phone || '0905 000 000',
  address: t.address || 'TP. Đà Nẵng',
  latitude: t.latitude != null ? Number(t.latitude) : undefined,
  longitude: t.longitude != null ? Number(t.longitude) : undefined,
  distanceKm: t.distance_km ?? 1.2,
  rating: t.reputation_score ?? 5.0,
  reviewsCount: t.reviews_count ?? 0,
  acceptanceRate: t.acceptance_rate ?? 100,
  isAvailable: t.is_available,
  approvalStatus: t.approval_status || 'approved',
  rejectionReason: t.rejection_reason || '',
  completedJobs: t.completed_jobs ?? 0,
  estimatedEarnings: (t.completed_jobs ?? 0) * 250000,
  avatar: resolveAvatarSrc(t.avatar_url),
  certificates: t.certificates || [],
  operatingAreas: t.operating_areas || ['Hải Châu'],
  matchingScore: t.matching_score,
});

export const mapOrderFromApi = (o) => ({
  id: o.id,
  orderNumber: o.order_number,
  customerId: o.customer,
  customerName: o.customer_name || 'Khách hàng',
  customerPhone: o.customer_phone || '',
  customerAddress: o.customer_address,
  latitude: o.latitude,
  longitude: o.longitude,
  categoryCode: o.category_code,
  categoryName: o.category_name,
  serviceTitle: o.service_title,
  description: o.description,
  urgency: o.urgency,
  scheduledTime: o.scheduled_time,
  estimatedPrice: o.estimated_price,
  finalPrice: o.final_price,
  priceNote: o.price_note || '',
  paymentMethod: o.payment_method || 'cash',
  paymentStatus: o.payment_status || (o.status === 'finished' ? 'paid' : 'unpaid'),
  paymentReference: o.payment_reference || '',
  paidAt: o.paid_at || null,
  technicianId: o.technician,
  technicianName: o.technician_name,
  technicianPhone: o.technician_phone,
  technicianAvatar: o.technician ? resolveAvatarSrc(o.technician_avatar_url) : null,
  status: o.status,
  warrantyCode: o.warranty_code,
  warrantyExpiresAt: o.warranty_expires_at || null,
  cancelReason: o.cancel_reason || '',
  createdAt: o.created_at,
  acceptedAt: o.accepted_at,
  startedAt: o.started_at,
  completedAt: o.completed_at,
  cancelledAt: o.cancelled_at,
  rating: o.rating ?? null,
  reviewComment: o.review_comment || '',
});

export const mapDisputeFromApi = (d) => ({
  id: d.id,
  orderId: d.order_number || d.order,
  rawOrderId: d.order,
  customerName: d.customer_name || 'Khách hàng',
  technicianName: d.technician_name || 'Kỹ thuật viên',
  categoryName: d.category_name || 'Dịch vụ sửa chữa',
  issueType: d.issue_type || 'Khiếu nại dịch vụ',
  description: d.description || '',
  status: d.status || 'open',
  resolutionNote: d.resolution_note || '',
  createdAt: d.created_at,
});

export const mapReviewFromApi = (r) => ({
  id: r.id,
  orderId: r.order_number || r.order,
  customerName: r.customer_name || 'Khách hàng',
  technicianId: r.technician,
  technicianName: r.technician_name || 'Kỹ thuật viên',
  rating: r.rating,
  comment: r.comment || '',
  createdAt: r.created_at,
  status: r.is_hidden ? 'hidden' : 'visible',
});

export const backendApi = {
  ping: () => axiosClient.get('/api/ping/', { timeout: 1500 }),
  askLocalAi: (message, history = []) =>
    axiosClient.post('/api/ai/chat/', { message, history }, { timeout: 95000 }),
  register: (payload) => axiosClient.post('/api/register/', payload),
  obtainToken: (username, password) =>
    axiosClient.post('/api/token/', { username, password }),
  getProfile: () => axiosClient.get('/api/profile/'),
  updateProfile: (data) => axiosClient.patch('/api/profile/', data),
  changePassword: (payload) => axiosClient.post('/api/change-password/', payload),
  requestPasswordReset: (email) =>
    axiosClient.post('/api/password-reset/request/', { email }, { timeout: 20000 }),
  confirmPasswordReset: (email, otp, new_password) =>
    axiosClient.post('/api/password-reset/confirm/', { email, otp, new_password }),
  getWorkerProfile: () => axiosClient.get('/api/worker/profile/'),
  updateWorkerProfile: (data) => axiosClient.patch('/api/worker/profile/', data),
  getCategories: () => axiosClient.get('/api/categories/'),
  createCategory: (data) => axiosClient.post('/api/categories/', data),
  updateCategory: (code, data) => axiosClient.patch(`/api/categories/${code}/`, data),
  deleteCategory: (code) => axiosClient.delete(`/api/categories/${code}/`),
  getTechnicians: (params) => axiosClient.get('/api/technicians/', { params }),
  recommendTechnicians: (payload) => axiosClient.post('/api/matching/recommend/', payload),
  autoDispatchOrder: (payload) => axiosClient.post('/api/matching/auto-dispatch/', payload),
  getOrders: () => axiosClient.get('/api/orders/'),
  createOrder: (payload) => axiosClient.post('/api/orders/', payload),
  acceptOrder: (id) => axiosClient.post(`/api/orders/${id}/accept/`),
  declineOrder: (id) => axiosClient.post(`/api/orders/${id}/decline/`),
  startOrder: (id) => axiosClient.post(`/api/orders/${id}/start/`),
  completeOrder: (id, finalPrice, priceNote = '') =>
    axiosClient.post(`/api/orders/${id}/complete/`, {
      final_price: finalPrice,
      price_note: priceNote,
    }),
  confirmOrder: (id, payload = {}) =>
    axiosClient.post(`/api/orders/${id}/confirm/`, payload),
  cancelOrder: (id, cancelReason) =>
    axiosClient.post(`/api/orders/${id}/cancel/`, { cancel_reason: cancelReason }),
  getMessages: (orderId) => axiosClient.get(`/api/orders/${orderId}/messages/`),
  sendMessage: (orderId, text, imageUrl = '') =>
    axiosClient.post(`/api/orders/${orderId}/messages/`, {
      text: text || '',
      image_url: imageUrl || '',
    }),
  createReview: (payload) => axiosClient.post('/api/reviews/', payload),
  getDisputes: () => axiosClient.get('/api/disputes/'),
  createDispute: (payload) => axiosClient.post('/api/disputes/', payload),
  toggleAvailability: () => axiosClient.post('/api/worker/availability/'),
  getFavorites: () => axiosClient.get('/api/favorites/'),
  toggleFavorite: (techId) => axiosClient.post(`/api/favorites/${techId}/toggle/`),
  getAdminUsers: () => axiosClient.get('/api/admin/users/'),
  toggleUserActive: (userId) =>
    axiosClient.post(`/api/admin/users/${userId}/toggle-active/`),
  getAdminTechnicians: (params) => axiosClient.get('/api/admin/technicians/', { params }),
  approveTechnician: (techId, certificates) =>
    axiosClient.post(
      `/api/admin/technicians/${techId}/approve/`,
      certificates ? { certificates } : {}
    ),
  rejectTechnician: (techId, rejection_reason) =>
    axiosClient.post(`/api/admin/technicians/${techId}/reject/`, { rejection_reason }),
  getWeights: () => axiosClient.get('/api/matching/weights/'),
  updateWeights: (categoryCode, weights) =>
    axiosClient.put(`/api/matching/weights/${categoryCode}/`, weights),
  resolveDispute: (disputeId, resolution_note) =>
    axiosClient.post(`/api/admin/disputes/${disputeId}/resolve/`, { resolution_note }),
  getAdminReviews: () => axiosClient.get('/api/admin/reviews/'),
  getAdminStats: () => axiosClient.get('/api/admin/stats/'),
  moderateReview: (reviewId) =>
    axiosClient.post(`/api/admin/reviews/${reviewId}/moderate/`),
  deleteReview: (reviewId) =>
    axiosClient.delete(`/api/admin/reviews/${reviewId}/moderate/`),
};
