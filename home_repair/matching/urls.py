from django.urls import path
from .views import (
    RecommendTechniciansView,
    AutoDispatchOrderView,
    AlgorithmWeightListView,
    AlgorithmWeightDetailView,
)

urlpatterns = [
    path('matching/recommend/', RecommendTechniciansView.as_view(), name='matching-recommend'),
    path('matching/auto-dispatch/', AutoDispatchOrderView.as_view(), name='matching-auto-dispatch'),
    path('matching/weights/', AlgorithmWeightListView.as_view(), name='matching-weights-list'),
    path('matching/weights/<slug:category_code>/', AlgorithmWeightDetailView.as_view(), name='matching-weights-detail'),
]
