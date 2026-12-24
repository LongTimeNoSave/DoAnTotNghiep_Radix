from django.urls import path
from .views import (
    RegisterView,
    ProfileView,
    ChangePasswordView,
    PasswordResetRequestView,
    PasswordResetConfirmView,
    TechnicianListView,
    WorkerProfileUpdateView,
    WorkerAvailabilityToggleView,
    FavoriteTechniciansView,
    FavoriteTechnicianToggleView,
    AdminUserListView,
    AdminUserToggleActiveView,
    AdminTechnicianListView,
    AdminTechnicianApprovalView,
)

urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),
    path('profile/', ProfileView.as_view(), name='profile'),
    path('change-password/', ChangePasswordView.as_view(), name='change-password'),
    path('password-reset/request/', PasswordResetRequestView.as_view(), name='password-reset-request'),
    path('password-reset/confirm/', PasswordResetConfirmView.as_view(), name='password-reset-confirm'),
    path('technicians/', TechnicianListView.as_view(), name='technician-list'),
    path('worker/profile/', WorkerProfileUpdateView.as_view(), name='worker-profile'),
    path('worker/availability/', WorkerAvailabilityToggleView.as_view(), name='worker-availability'),
    path('favorites/', FavoriteTechniciansView.as_view(), name='favorite-list'),
    path('favorites/<uuid:tech_id>/toggle/', FavoriteTechnicianToggleView.as_view(), name='favorite-toggle'),
    path('admin/users/', AdminUserListView.as_view(), name='admin-users'),
    path('admin/users/<uuid:user_id>/toggle-active/', AdminUserToggleActiveView.as_view(), name='admin-user-toggle'),
    path('admin/technicians/', AdminTechnicianListView.as_view(), name='admin-technicians'),
    path('admin/technicians/<uuid:tech_id>/<str:action>/', AdminTechnicianApprovalView.as_view(), name='admin-technician-approval'),
]
