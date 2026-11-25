import { useState, useRef, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { Send, Phone, MapPin, X, Wrench, ShieldCheck } from 'lucide-react';

export const DirectChatModal = ({ isOpen, onClose, order }) => {
  const { chats, sendMessage } = useApp();
  const { currentUser } = useAuth();
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef(null);

  const orderId = order?.id;
  const currentMessages = (orderId && chats[orderId]) || [];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [isOpen, currentMessages]);

  if (!isOpen || !order) return null;

  const handleSend = (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    sendMessage(
      orderId,
      inputText,
      currentUser?.id || 'usr-client-1',
      currentUser?.fullName || 'Khách hàng'
    );
    setInputText('');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex items-center justify-center p-3 sm:p-4">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-zinc-900/60 backdrop-blur-sm" onClick={onClose} />

      {/* Chat Window */}
      <div className="relative bg-white w-full max-w-xl h-[560px] rounded-2xl shadow-2xl border border-zinc-200 flex flex-col overflow-hidden z-10">
        {/* Header */}
        <div className="p-4 bg-zinc-900 text-white flex items-center justify-between border-b border-zinc-800">
          <div className="flex items-center gap-3">
            <div className="relative">
              <img
                src={order.technicianAvatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&q=80'}
                alt={order.technicianName}
                className="w-10 h-10 rounded-full object-cover border border-white/20"
              />
              <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 border-2 border-zinc-900"></span>
            </div>

            <div>
              <div className="flex items-center gap-1.5">
                <h4 className="text-sm font-bold text-white">{order.technicianName || 'Kỹ thuật viên đối tác'}</h4>
                <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/20 text-emerald-300">
                  Online
                </span>
              </div>
              <p className="text-[11px] text-zinc-400 flex items-center gap-1 mt-0.5">
                <Wrench className="w-3 h-3" />
                <span>Đơn: #{order.orderNumber} ({order.categoryName})</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {order.technicianPhone && (
              <a
                href={`tel:${order.technicianPhone}`}
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
                title="Gọi điện trực tiếp"
              >
                <Phone className="w-4 h-4" />
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Safety Banner */}
        <div className="bg-blue-50 px-4 py-2 border-b border-blue-100 flex items-center justify-between text-xs text-blue-800">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-blue-600 flex-shrink-0" />
            <span>Kênh trao đổi bảo mật chính thức. Báo giá sửa chữa đã niêm yết trên đơn hàng.</span>
          </div>
          <span className="font-semibold text-blue-900">{order.estimatedPrice}</span>
        </div>

        {/* Message Stream */}
        <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-zinc-50">
          {currentMessages.length === 0 ? (
            <div className="text-center py-12 text-zinc-400 text-xs space-y-2">
              <p>Chưa có tin nhắn nào trong đơn hàng này.</p>
              <p className="text-zinc-500">Hãy gửi tin nhắn để trao đổi chi tiết về sự cố hoặc mốc thời gian có mặt!</p>
            </div>
          ) : (
            currentMessages.map((msg) => {
              const isMe = msg.senderId === currentUser?.id || msg.senderId === 'usr-client-1';
              const isSystem = msg.senderId === 'system';

              if (isSystem) {
                return (
                  <div key={msg.id} className="text-center my-2">
                    <span className="inline-block px-3 py-1 rounded-full bg-zinc-200/80 text-zinc-600 text-[11px] font-medium">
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
                  <span className="text-[10px] text-zinc-400 mb-1 px-1">
                    {msg.senderName} • {msg.timestamp}
                  </span>
                  <div
                    className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-xs sm:text-sm leading-relaxed shadow-2xs ${
                      isMe
                        ? 'bg-blue-600 text-white rounded-br-xs'
                        : 'bg-white text-zinc-900 border border-zinc-200 rounded-bl-xs'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick Suggestion Chips */}
        <div className="px-4 py-2 bg-white border-t border-zinc-100 flex items-center gap-1.5 overflow-x-auto text-[11px]">
          <span className="text-zinc-400 flex-shrink-0">Gợi ý nhanh:</span>
          <button
            type="button"
            onClick={() => setInputText('Dạ anh tới đầu ngõ gọi em ra đón nhé!')}
            className="px-2.5 py-1 rounded-full bg-zinc-100 hover:bg-zinc-200 text-zinc-700 whitespace-nowrap transition-colors"
          >
            "Anh tới đầu ngõ gọi em nhé"
          </button>
          <button
            type="button"
            onClick={() => setInputText('Khoảng bao nhiêu phút nữa anh có mặt ạ?')}
            className="px-2.5 py-1 rounded-full bg-zinc-100 hover:bg-zinc-200 text-zinc-700 whitespace-nowrap transition-colors"
          >
            "Bao nhiêu phút nữa anh tới?"
          </button>
          <button
            type="button"
            onClick={() => setInputText('Nhà em có thang nhôm sẵn rồi anh nhé!')}
            className="px-2.5 py-1 rounded-full bg-zinc-100 hover:bg-zinc-200 text-zinc-700 whitespace-nowrap transition-colors"
          >
            "Nhà có sẵn thang nhôm"
          </button>
        </div>

        {/* Input Form */}
        <form onSubmit={handleSend} className="p-3 bg-white border-t border-zinc-200 flex items-center gap-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Nhập tin nhắn trao đổi với thợ..."
            className="flex-1 px-3.5 py-2.5 rounded-xl bg-zinc-50 border border-zinc-300 text-xs sm:text-sm text-zinc-900 focus:bg-white focus:border-blue-600 outline-none"
          />
          <button
            type="submit"
            className="p-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white transition-colors flex-shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
