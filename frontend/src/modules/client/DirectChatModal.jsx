import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import {
  Send,
  Phone,
  X,
  Wrench,
  ShieldCheck,
  Image as ImageIcon,
  MapPin
} from 'lucide-react';

const CUSTOMER_CHIPS = [
  'Dạ anh tới đầu ngõ gọi em ra đón nhé!',
  'Khoảng bao nhiêu phút nữa anh có mặt ạ?',
  'Nhà em có thang nhôm sẵn rồi anh nhé!'
];

const WORKER_CHIPS = [
  'Mình đang di chuyển, khoảng 10-15 phút nữa có mặt ạ.',
  'Bạn tạm ngắt cầu dao / khóa van nước giúp mình nhé!',
  'Mình đã tới trước cổng nhà bạn rồi ạ.'
];

export const DirectChatModal = ({ isOpen, onClose, order }) => {
  const { chats, sendMessage, loadOrderMessages, isBackendOnline } = useApp();
  const { currentUser, role } = useAuth();

  const [inputText, setInputText] = useState('');
  const [imagePreview, setImagePreview] = useState(null);
  const [isOtherTyping, setIsOtherTyping] = useState(false);

  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const autoReplyTimeoutRef = useRef(null);

  const orderId = order?.id;
  const currentMessages = (orderId && chats[orderId]) || [];
  const isWorker = role === 'technician';

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [isOpen, currentMessages.length, isOtherTyping]);

  // Đồng bộ tin nhắn thời gian thực với Backend (Polling 2.5s khi mở modal)
  useEffect(() => {
    if (!isOpen || !orderId || !isBackendOnline) return;
    loadOrderMessages(orderId);
    const interval = setInterval(() => {
      loadOrderMessages(orderId);
    }, 2500);
    return () => clearInterval(interval);
  }, [isOpen, orderId, isBackendOnline]);

  useEffect(() => {
    return () => {
      if (autoReplyTimeoutRef.current) clearTimeout(autoReplyTimeoutRef.current);
    };
  }, []);

  if (!isOpen || !order) return null;

  const peerName = isWorker
    ? order.customerName || 'Khách hàng'
    : order.technicianName || 'Kỹ thuật viên đối tác';

  const peerPhone = isWorker ? order.customerPhone : order.technicianPhone;

  const peerAvatar = isWorker
    ? 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'
    : order.technicianAvatar ||
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80';

  const quickChips = isWorker ? WORKER_CHIPS : CUSTOMER_CHIPS;

  const handleImagePick = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setImagePreview(reader.result);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSend = (e) => {
    e.preventDefault();
    const text = inputText.trim();
    if (!text && !imagePreview) return;

    const myId = currentUser?.id || (isWorker ? 'usr-tech-1' : 'usr-client-1');
    const myName =
      currentUser?.fullName || (isWorker ? 'Kỹ thuật viên' : 'Khách hàng');

    const finalText = imagePreview
      ? `${text ? text + '\n' : ''}[Đã đính kèm ảnh hiện trường]`
      : text;

    sendMessage(orderId, finalText, myId, myName);
    setInputText('');
    setImagePreview(null);

    // Giả lập phản hồi tự động ở chế độ Demo Offline khi Khách nhắn tin
    if (!isBackendOnline && !isWorker && order.technicianName) {
      setIsOtherTyping(true);
      autoReplyTimeoutRef.current = setTimeout(() => {
        setIsOtherTyping(false);
        sendMessage(
          orderId,
          `Dạ mình đã nhận được thông tin từ bạn rồi ạ. Mình sẽ lưu ý khi kiểm tra đơn #${order.orderNumber}!`,
          order.technicianId || 'usr-tech-1',
          order.technicianName
        );
      }, 900);
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[100] overflow-hidden flex items-center justify-center p-3 sm:p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs radix-modal-backdrop"
        onClick={onClose}
      />

      {/* Chat Window */}
      <div className="relative bg-white w-full max-w-xl h-[580px] max-h-[calc(100vh-2rem)] rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden z-10 radix-modal-panel">
        {/* Header */}
        <div className="p-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="relative">
              <img
                src={peerAvatar}
                alt={peerName}
                className="w-10 h-10 rounded-full object-cover border border-white/20"
              />
              <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 border-2 border-slate-900"></span>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h4 className="text-sm font-bold text-white">{peerName}</h4>
                <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/20 text-emerald-300">
                  {isBackendOnline ? 'Live Sync' : 'Online'}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                <Wrench className="w-3 h-3" />
                <span className="font-mono">#{order.orderNumber}</span>
                <span>· {order.categoryName}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {peerPhone && (
              <a
                href={`tel:${peerPhone}`}
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
                title={`Gọi điện (${peerPhone})`}
              >
                <Phone className="w-4 h-4" />
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng khung chat"
              className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Order Context & Safety Banner */}
        <div className="bg-blue-50 px-4 py-2 border-b border-blue-100 flex flex-wrap items-center justify-between gap-2 text-xs text-blue-900 flex-shrink-0">
          <div className="flex items-center gap-1.5">
            {isWorker ? (
              <>
                <MapPin className="w-3.5 h-3.5 text-blue-600 flex-shrink-0" />
                <span className="truncate max-w-[280px]">{order.customerAddress}</span>
              </>
            ) : (
              <>
                <ShieldCheck className="w-4 h-4 text-blue-600 flex-shrink-0" />
                <span>Kênh trao đổi chính thức · Bảo vệ báo giá niêm yết</span>
              </>
            )}
          </div>
          <span className="font-mono font-semibold text-blue-700">
            {order.finalPrice
              ? `${order.finalPrice.toLocaleString('vi-VN')} đ`
              : order.estimatedPrice}
          </span>
        </div>

        {/* Message Stream */}
        <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50">
          {currentMessages.length === 0 ? (
            <div className="text-center py-12 text-slate-400 text-xs space-y-2">
              <p>Chưa có tin nhắn nào trong đơn hàng này.</p>
              <p className="text-slate-500">
                Hãy gửi tin nhắn để trao đổi chi tiết về sự cố hoặc thời gian có mặt!
              </p>
            </div>
          ) : (
            currentMessages.map((msg) => {
              const myId = currentUser?.id || (isWorker ? 'usr-tech-1' : 'usr-client-1');
              const isMe = msg.senderId === myId;
              const isSystem = msg.senderId === 'system';

              if (isSystem) {
                return (
                  <div key={msg.id} className="text-center my-2">
                    <span className="inline-block px-3 py-1 rounded-full bg-slate-200/80 text-slate-600 text-[11px] font-medium">
                      {msg.text}
                    </span>
                  </div>
                );
              }

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                >
                  <span className="text-[10px] text-slate-400 mb-1 px-1">
                    {msg.senderName} • {msg.timestamp}
                  </span>
                  <div
                    className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-xs sm:text-sm leading-relaxed shadow-2xs whitespace-pre-line ${
                      isMe
                        ? 'bg-blue-600 text-white rounded-br-xs'
                        : 'bg-white text-slate-900 border border-slate-200 rounded-bl-xs'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              );
            })
          )}

          {isOtherTyping && (
            <div className="flex items-start">
              <div className="bg-white border border-slate-200 rounded-2xl rounded-bl-xs px-4 py-3 shadow-2xs flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce [animation-delay:0ms]"></span>
                <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce [animation-delay:150ms]"></span>
                <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce [animation-delay:300ms]"></span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Image Preview Bar */}
        {imagePreview && (
          <div className="px-4 py-2 bg-slate-100 border-t border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <img
                src={imagePreview}
                alt="Ảnh đính kèm"
                className="w-10 h-10 rounded-lg object-cover border border-slate-300"
              />
              <span className="text-xs font-medium text-slate-700">
                Ảnh hiện trường đính kèm
              </span>
            </div>
            <button
              type="button"
              onClick={() => setImagePreview(null)}
              className="p-1 text-slate-500 hover:text-rose-600"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Quick Suggestion Chips */}
        <div className="px-4 py-2 bg-white border-t border-slate-100 flex items-center gap-1.5 overflow-x-auto text-[11px] flex-shrink-0">
          <span className="text-slate-400 flex-shrink-0">Gợi ý nhanh:</span>
          {quickChips.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => setInputText(chip)}
              className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700 whitespace-nowrap transition-colors"
            >
              {chip}
            </button>
          ))}
        </div>

        {/* Input Form */}
        <form
          onSubmit={handleSend}
          className="p-3 bg-white border-t border-slate-200 flex items-center gap-2 flex-shrink-0"
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImagePick}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            title="Đính kèm ảnh hiện trường"
            aria-label="Đính kèm ảnh"
            className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors flex-shrink-0"
          >
            <ImageIcon className="w-4 h-4" />
          </button>

          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={
              isWorker
                ? 'Nhắn tin trao đổi với khách hàng...'
                : 'Nhập tin nhắn trao đổi với thợ...'
            }
            className="flex-1 px-4 py-2.5 rounded-xl bg-slate-100 border border-transparent focus:bg-white focus:border-blue-500 focus:outline-none text-xs sm:text-sm text-slate-900"
          />
          <button
            type="submit"
            disabled={!inputText.trim() && !imagePreview}
            className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-semibold text-xs flex items-center gap-1.5 transition-colors shadow-2xs flex-shrink-0"
          >
            <Send className="w-4 h-4" />
            <span>Gửi</span>
          </button>
        </form>
      </div>
    </div>,
    document.body
  );
};
