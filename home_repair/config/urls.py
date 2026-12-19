from django.contrib import admin
from django.http import JsonResponse
from django.urls import path, include
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from .ai_chat import LocalAIChatView


def ping(request):
    return JsonResponse({"message": "Pong từ Django Backend!", "status": "success"})


urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/ping/', ping),
    path('api/ai/chat/', LocalAIChatView.as_view(), name='local-ai-chat'),
    path('api/token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('api/', include('users.urls')),
    path('api/', include('pricing.urls')),
    path('api/', include('orders.urls')),
    path('api/', include('matching.urls')),
    path('api/', include('reputation.urls')),
]
