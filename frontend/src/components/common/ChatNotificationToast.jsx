import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { MessageSquare, X, ArrowRight, Image as ImageIcon } from 'lucide-react';

export const ChatNotificationToast = () => {
  const {
    latestIncomingChatToast,
    dismissIncomingChatToast,
    markChatAsRead
  } = useApp();
  const navigate = useNavigate();

  if (!latestIncomingChatToast) return null;

  const { orderId, orderNumber, senderName, text, imageUrl, role, unreadCount } =
    latestIncomingChatToast;

  const handleReply = () => {
    markChatAsRead(orderId);
    dismissIncomingChatToast();
    const targetPath =
      role === 'technician'
        ? `/worker/dashboard?chat=${orderId}`
        : `/my-orders?chat=${orderId}`;
    navigate(targetPath);
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-20 right-4 z-[95] w-[340px] max-w-[calc(100vw-2rem)] bg-white rounded-2xl border border-blue-200 shadow-xl p-3.5 flex items-start gap-3 radix-modal-panel"
    >
      <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center flex-shrink-0 relative shadow-xs">
        <MessageSquare className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-black flex items-center justify-center border-2 border-white">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-extrabold text-slate-900 truncate">
            Tin nhắn mới · {senderName}
          </p>
          <button
            type="button"
            onClick={dismissIncomingChatToast}
            aria-label="Đóng thông báo tin nhắn"
            className="p-0.5 text-slate-400 hover:text-slate-700 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        <p className="text-[11px] text-slate-500 font-mono mt-0.5">
          Đơn #{orderNumber}
        </p>

        <p className="text-xs text-slate-700 mt-1 line-clamp-2 leading-snug">
          {text ? (
            text
          ) : imageUrl ? (
            <span className="inline-flex items-center gap-1 text-blue-700 font-medium">
              <ImageIcon className="w-3.5 h-3.5" /> Đã gửi một ảnh hiện trường
            </span>
          ) : (
            'Bạn có tin nhắn mới'
          )}
        </p>

        <div className="mt-2.5 flex items-center gap-2">
          <button
            type="button"
            onClick={handleReply}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold transition-colors shadow-2xs"
          >
            <span>Trả lời ngay</span>
            <ArrowRight className="w-3 h-3" />
          </button>
          <button
            type="button"
            onClick={dismissIncomingChatToast}
            className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-slate-500 hover:bg-slate-100 transition-colors"
          >
            Để sau
          </button>
        </div>
      </div>
    </div>
  );
};
