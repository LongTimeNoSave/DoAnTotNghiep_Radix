"""
Local AI Chatbot Endpoint (Local RAG trên PostgreSQL + Ollama Local LLM).
- Đọc trực tiếp bảng giá ServiceCategory và danh sách thợ đã duyệt từ PostgreSQL.
- Gọi Ollama chạy cục bộ tại http://127.0.0.1:11434/api/chat (mặc định qwen2.5:3b,
  tự động dùng model có sẵn đầu tiên nếu chưa tải qwen2.5:3b).
- Tự động dự phòng (fallback) bằng dữ liệu PostgreSQL thật nếu máy chưa bật Ollama.
"""
import json
import os
import urllib.error
import urllib.request

from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from orders.models import ServiceCategory
from users.models import TechnicianProfile

OLLAMA_BASE_URL = os.environ.get('OLLAMA_BASE_URL', 'http://127.0.0.1:11434').rstrip('/')
OLLAMA_DEFAULT_MODEL = os.environ.get('OLLAMA_MODEL', 'qwen2.5:3b')


def _build_radix_rag_context():
    """Tổng hợp ngữ cảnh thật từ PostgreSQL cho Local LLM (RAG cục bộ)."""
    categories = list(ServiceCategory.objects.all().order_by('name'))
    approved_techs = list(
        TechnicianProfile.objects.filter(approval_status='approved')
        .select_related('user')
        .prefetch_related('categories')
    )
    available_techs = [t for t in approved_techs if t.is_available]

    cat_lines = []
    for c in categories:
        min_p = f"{c.min_price:,}".replace(',', '.')
        max_p = f"{c.max_price:,}".replace(',', '.')
        cat_lines.append(f"- {c.name}: {min_p}đ–{max_p}đ/{c.unit}")

    top_techs = sorted(approved_techs, key=lambda t: (-t.reputation_score, -t.completed_jobs))[:3]
    tech_lines = [
        f"- {t.user.full_name} ({t.specialty}, {t.reputation_score:.1f}★, {'Rảnh' if t.is_available else 'Bận'})"
        for t in top_techs
    ]

    context_text = (
        "Bạn là Trợ lý AI của RADIX (dịch vụ sửa chữa nhà cửa TP. Đà Nẵng). "
        "Trả lời tiếng Việt ngắn gọn 2–4 câu, đúng số liệu sau, không bịa giá. "
        "Chính sách: khảo sát 0đ, bảo hành 30 ngày, thanh toán Tiền mặt/VietQR.\n"
        "Bảng giá:\n"
        + "\n".join(cat_lines)
        + f"\nThợ rảnh ({len(available_techs)}/{len(approved_techs)}):\n"
        + "\n".join(tech_lines)
    )
    return context_text, categories, approved_techs, available_techs


def _infer_action(user_text: str):
    q = (user_text or '').lower()
    if any(k in q for k in ('điện', 'aptomat', 'ổ cắm', 'cầu dao', 'chập', 'bóng đèn')):
        return {'label': 'Đặt thợ Sửa điện ngay', 'to': '/matching?cat=electric'}
    if any(k in q for k in ('nước', 'ống', 'bồn', 'vòi', 'bơm', 'tắc', 'nghẹt')):
        return {'label': 'Đặt thợ Ống nước ngay', 'to': '/matching?cat=plumbing'}
    if any(k in q for k in ('điều hòa', 'máy lạnh', 'gas', 'tủ lạnh', 'lạnh')):
        return {'label': 'Đặt thợ Điện lạnh ngay', 'to': '/matching?cat=hvac'}
    if any(k in q for k in ('máy giặt', 'nóng lạnh', 'bếp từ', 'lọc nước', 'gia dụng')):
        return {'label': 'Đặt thợ Gia dụng ngay', 'to': '/matching?cat=appliances'}
    if any(k in q for k in ('khóa', 'cửa', 'chìa', 'bản lề')):
        return {'label': 'Gọi thợ Khóa 24/7', 'to': '/matching?cat=locksmith'}
    if any(k in q for k in ('thấm', 'dột', 'nứt', 'mái', 'trần')):
        return {'label': 'Đặt thợ Chống thấm', 'to': '/matching?cat=waterproofing'}
    if any(k in q for k in ('danh bạ', 'thợ nào', 'uy tín', 'xếp hạng')):
        return {'label': 'Xem danh bạ thợ Đà Nẵng', 'to': '/technicians'}
    if any(k in q for k in ('đơn hàng', 'bảo hành', 'vietqr', 'thanh toán')):
        return {'label': 'Mở Đơn hàng của tôi', 'to': '/my-orders'}
    return {'label': 'Đặt thợ ngay', 'to': '/matching'}


def _pick_ollama_model():
    """Kiểm tra Ollama có đang chạy không và chọn model tốt nhất hiện có trên máy."""
    req = urllib.request.Request(f"{OLLAMA_BASE_URL}/api/tags", method='GET')
    with urllib.request.urlopen(req, timeout=2.0) as resp:
        data = json.loads(resp.read().decode('utf-8'))
    models = [m.get('name', '') for m in data.get('models', []) if m.get('name')]
    if not models:
        return None
    for m in models:
        if m == OLLAMA_DEFAULT_MODEL or m.startswith(OLLAMA_DEFAULT_MODEL.split(':')[0]):
            return m
    return models[0]


def _call_ollama(system_prompt: str, user_message: str, history: list):
    model_name = _pick_ollama_model()
    if not model_name:
        return None, None

    messages = [{'role': 'system', 'content': system_prompt}]
    for item in (history or [])[-6:]:
        role = 'assistant' if item.get('sender') == 'bot' else 'user'
        content = (item.get('text') or '').strip()
        if content:
            messages.append({'role': role, 'content': content[:600]})
    messages.append({'role': 'user', 'content': user_message})

    payload = json.dumps(
        {
            'model': model_name,
            'messages': messages,
            'stream': False,
            'keep_alive': '20m',
            'options': {
                'temperature': 0.4,
                'num_ctx': 2048,
                'num_predict': 180,
            },
        }
    ).encode('utf-8')

    req = urllib.request.Request(
        f"{OLLAMA_BASE_URL}/api/chat",
        data=payload,
        headers={'Content-Type': 'application/json'},
        method='POST',
    )
    with urllib.request.urlopen(req, timeout=90.0) as resp:
        res_data = json.loads(resp.read().decode('utf-8'))
    reply_text = (res_data.get('message') or {}).get('content', '').strip()
    return reply_text or None, model_name


def _fallback_db_reply(user_text: str, categories, available_techs):
    """Trả lời dự phòng đọc trực tiếp từ PostgreSQL khi máy chưa bật Ollama."""
    q = (user_text or '').lower()

    for cat in categories:
        if cat.name.lower() in q or cat.code.lower() in q:
            min_p = f"{cat.min_price:,}".replace(',', '.')
            max_p = f"{cat.max_price:,}".replace(',', '.')
            return (
                f"Dịch vụ **{cat.name}** tại RADIX Đà Nẵng có khung giá niêm yết **{min_p} đ – {max_p} đ / {cat.unit}** "
                f"(khảo sát 0đ, bảo hành điện tử 30 ngày).\n"
                f"Hiện đang có **{len(available_techs)} kỹ thuật viên rảnh** sẵn sàng di chuyển sau 15–30 phút!"
            )

    if any(k in q for k in ('giá', 'bao nhiêu', 'chi phí', 'bảng giá')):
        lines = [
            f"• **{c.name}:** {c.min_price:,}đ – {c.max_price:,}đ".replace(',', '.')
            for c in categories[:5]
        ]
        return (
            "Bảng giá tham khảo niêm yết trực tiếp trên hệ thống RADIX (**khảo sát 0đ**):\n"
            + "\n".join(lines)
            + "\nBạn có thể bấm **Đặt thợ ngay** để xem thợ gần nhà nhất!"
        )

    return (
        f"Hiện tại hệ thống RADIX Đà Nẵng đang có **{len(available_techs)} kỹ thuật viên rảnh** sẵn sàng hỗ trợ "
        f"({', '.join(c.name for c in categories[:4])}).\n"
        "Bạn hãy mô tả cụ thể sự cố (ví dụ: *hỏng aptomat*, *rò rỉ ống nước*, *vệ sinh máy lạnh*) để tôi báo đúng khoảng giá niêm yết và gợi ý thợ phù hợp nhất!"
    )


class LocalAIChatView(APIView):
    """POST /api/ai/chat/ — Trợ lý AI chạy Local (Ollama + PostgreSQL RAG + Fallback)."""

    permission_classes = [AllowAny]
    throttle_scope = 'ai_chat'

    def post(self, request):
        message = (request.data.get('message') or '').strip()
        history = request.data.get('history') or []
        if not message:
            return Response(
                {'detail': 'Vui lòng nhập nội dung câu hỏi.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if len(message) > 1000:
            message = message[:1000]
        if not isinstance(history, list):
            history = []

        system_prompt, categories, _, available_techs = _build_radix_rag_context()
        action = _infer_action(message)

        try:
            reply_text, used_model = _call_ollama(system_prompt, message, history)
            if reply_text:
                return Response(
                    {
                        'reply': reply_text,
                        'action': action,
                        'engine': 'ollama',
                        'model': used_model,
                    }
                )
        except (urllib.error.URLError, TimeoutError, OSError, ValueError):
            pass

        fallback_text = _fallback_db_reply(message, categories, available_techs)
        return Response(
            {
                'reply': fallback_text,
                'action': action,
                'engine': 'local-rag',
                'model': 'PostgreSQL RAG',
            }
        )
