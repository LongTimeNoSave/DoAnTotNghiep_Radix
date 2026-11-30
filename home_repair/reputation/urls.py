from django.urls import path
from .views import (
    ReviewCreateView,
    AdminReviewListView,
    AdminReviewModerationView,
    DisputeListCreateView,
    AdminDisputeResolveView,
    AdminDashboardStatsView,
)

urlpatterns = [
    path('reviews/', ReviewCreateView.as_view(), name='review-create'),
    path('admin/reviews/', AdminReviewListView.as_view(), name='admin-reviews'),
    path('admin/reviews/<uuid:review_id>/moderate/', AdminReviewModerationView.as_view(), name='admin-review-moderate'),
    path('disputes/', DisputeListCreateView.as_view(), name='dispute-list-create'),
    path('admin/disputes/<uuid:dispute_id>/resolve/', AdminDisputeResolveView.as_view(), name='admin-dispute-resolve'),
    path('admin/stats/', AdminDashboardStatsView.as_view(), name='admin-stats'),
]
