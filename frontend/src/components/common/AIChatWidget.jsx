import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { backendApi } from '../../services/backendApi';
import {
  Bot,
  X,
  Minus,
  Send,
  Sparkles,
  ArrowRight,
  RotateCcw
} from 'lucide-react';

const QUICK_REPLIES = [
  'Báo giá sửa điều hòa?',
  'Tìm thợ điện gần tôi',
  'Cách đặt lịch sửa chữa?',
  'Điểm uy tín tính thế nào?',
  'Chính sách bảo hành?'
];

const formatVND = (amount) => Number(amount).toLocaleString('vi-VN') + ' đ';

const buildWelcomeMessage = () => ({
  id: 'ai-welcome',
  sender: 'bot',
  text: 'Xin chào! Tôi là Trợ lý AI của RADIX Repair. Tôi có thể giúp bạn tra cứu bảng giá niêm yết, tìm thợ gần nhất hoặc hướng dẫn đặt lịch sửa chữa chỉ trong 30 giây.',
  timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  action: {
    label: 'Đăng yêu cầu sửa chữa',
    to: '/matching'
  }
});

const generateBotReply = (userText, categories, technicians) => {
  const q = userText.toLowerCase().trim();

  const findCat = (code) => categories.find((c) => c.code === code);
  const countAvailable = (code) =>
    technicians.filter(
      (t) =>
        t.approvalStatus === 'approved' &&
        t.isAvailable &&
        t.categoryCodes?.includes(code)
    ).length;

  // 1. Điều hòa / Điện lạnh
  if (q.includes('điều hòa') || q.includes('máy lạnh') || q.includes('điện lạnh') || q.includes('nạp gas')) {
    const cat = findCat('hvac');
    const avail = countAvailable('hvac');
    const priceText = cat
      ? `${formatVND(cat.minPrice)} – ${formatVND(cat.maxPrice)} / ${cat.unit}`
      : '200.000 đ – 850.000 đ / máy';
    return {
      text: `Dịch vụ **${cat?.name || 'Điện lạnh & Điều hòa'}** có khoảng giá tham khảo niêm yết là **${priceText}**.\n\n• Vệ sinh bảo dưỡng điều hòa, nạp gas R32/R410A, xử lý chảy nước.\n• Hiện có **${avail} kỹ thuật viên** điện lạnh đang sẵn sàng nhận việc gần bạn.`,
      action: { label: 'Tìm thợ Điều hòa ngay', to: '/matching?cat=hvac' }
    };
  }

  // 2. Điện dân dụng
  if (q.includes('thợ điện') || q.includes('sửa điện') || q.includes('chập điện') || q.includes('aptomat') || q.includes('ổ cắm')) {
    const cat = findCat('electric');
    const avail = countAvailable('electric');
    const priceText = cat
      ? `${formatVND(cat.minPrice)} – ${formatVND(cat.maxPrice)} / ${cat.unit}`
      : '150.000 đ – 450.000 đ / lần sửa';
    return {
      text: `Hiện có **${avail} thợ điện dân dụng** đang bật trạng thái rảnh và sẵn sàng có mặt trong 15–30 phút!\n\n• Khoảng giá tham khảo: **${priceText}**.\n• Hỗ trợ xử lý chập cháy aptomat, thay ổ cắm, lắp đặt thiết bị điện an toàn.`,
      action: { label: 'Tìm thợ Điện gần tôi', to: '/matching?cat=electric' }
    };
  }

  // 3. Ống nước & Bơm
  if (q.includes('nước') || q.includes('ống') || q.includes('bồn cầu') || q.includes('máy bơm') || q.includes('thông tắc')) {
    const cat = findCat('plumbing');
    const avail = countAvailable('plumbing');
    const priceText = cat
      ? `${formatVND(cat.minPrice)} – ${formatVND(cat.maxPrice)} / ${cat.unit}`
      : '180.000 đ – 600.000 đ / lần sửa';
    return {
      text: `Dịch vụ **${cat?.name || 'Sửa ống nước & Bơm'}** có giá niêm yết tham khảo **${priceText}**.\n\n• Hiện có **${avail} thợ chuyên ngành** sẵn sàng dò rỉ nước ngầm, thông tắc và sửa máy bơm tăng áp.`,
      action: { label: 'Đặt thợ Nước ngay', to: '/matching?cat=plumbing' }
    };
  }

  // 4. Thiết bị gia dụng
  if (q.includes('máy giặt') || q.includes('tủ lạnh') || q.includes('bếp từ') || q.includes('gia dụng') || q.includes('nóng lạnh')) {
    const cat = findCat('appliances');
    const priceText = cat
      ? `${formatVND(cat.minPrice)} – ${formatVND(cat.maxPrice)} / ${cat.unit}`
      : '160.000 đ – 550.000 đ / thiết bị';
    return {
      text: `Dịch vụ **${cat?.name || 'Thiết bị gia dụng lớn'}** có khoảng giá tham khảo **${priceText}** (sửa máy giặt, bếp từ, bình nóng lạnh, máy lọc nước).`,
      action: { label: 'Đặt thợ Gia dụng', to: '/matching?cat=appliances' }
    };
  }

  // 5. Khóa cửa
  if (q.includes('khóa') || q.includes('cửa cuốn') || q.includes('bản lề')) {
    const cat = findCat('locksmith');
    const priceText = cat
      ? `${formatVND(cat.minPrice)} – ${formatVND(cat.maxPrice)} / ${cat.unit}`
      : '120.000 đ – 500.000 đ / bộ cửa';
    return {
      text: `Dịch vụ **${cat?.name || 'Khóa cửa & Bản lề kính'}** hỗ trợ cứu hộ 24/7 với khoảng giá tham khảo **${priceText}**. Thuật toán ưu tiên cao nhất thợ ở gần bạn nhất!`,
      action: { label: 'Gọi thợ Khóa khẩn cấp', to: '/matching?cat=locksmith' }
    };
  }

  // 6. Chống thấm
  if (q.includes('chống thấm') || q.includes('dột') || q.includes('nứt')) {
    const cat = findCat('waterproofing');
    const priceText = cat
      ? `${formatVND(cat.minPrice)} – ${formatVND(cat.maxPrice)} / ${cat.unit}`
      : '250.000 đ – 1.200.000 đ / m²';
    return {
      text: `Dịch vụ **${cat?.name || 'Chống thấm dột & Nứt trần'}** miễn phí khảo sát 100%, đơn giá tham khảo **${priceText}**.`,
      action: { label: 'Đặt lịch khảo sát ngay', to: '/matching?cat=waterproofing' }
    };
  }

  // 7. Quy trình đặt lịch
  if (q.includes('đặt lịch') || q.includes('cách đặt') || q.includes('quy trình') || q.includes('hướng dẫn')) {
    return {
      text: `Quy trình đặt thợ tại RADIX chỉ gồm **3 bước đơn giản**:\n\n1. **Mô tả sự cố & Vị trí:** Chọn nhóm dịch vụ, xem ngay khoảng giá niêm yết.\n2. **Chọn thợ đề xuất (Matching):** Hệ thống tự động xếp hạng thợ theo Điểm phù hợp, khoảng cách km & số sao uy tín.\n3. **Đặt lịch & Chat trực tiếp:** Trao đổi chi tiết với thợ và theo dõi tiến độ theo thời gian thực.`,
      action: { label: 'Đăng yêu cầu sửa chữa', to: '/matching' }
    };
  }

  // 8. Điểm uy tín & thuật toán Matching
  if (q.includes('uy tín') || q.includes('matching') || q.includes('tính điểm') || q.includes('xếp hạng') || q.includes('sao')) {
    return {
      text: `Hệ thống RADIX tính **Điểm phù hợp (Matching Score)** theo mô hình đa tiêu chí dựa trên 4 yếu tố:\n\n• **Khoảng cách địa lý (w₁):** Ưu tiên thợ gần nhà bạn nhất.\n• **Điểm uy tín (w₂):** Số sao đánh giá (1–5★) & tổng lượt nhận xét thực tế.\n• **Tỷ lệ nhận việc (w₃):** Mức độ phản hồi nhanh của thợ.\n• **Trạng thái rảnh (w₄):** Thợ đang sẵn sàng nhận đơn ngay.`,
      action: { label: 'Trải nghiệm tìm thợ ngay', to: '/matching' }
    };
  }

  // 9. Bảo hành & Khiếu nại
  if (q.includes('bảo hành') || q.includes('khiếu nại') || q.includes('an toàn') || q.includes('lừa đảo')) {
    return {
      text: `Mọi đơn hàng hoàn tất trên RADIX đều tự động kích hoạt **Bảo hành điện tử 30 ngày**.\n\nNếu phát sinh sự cố hoặc chênh lệch báo giá, bạn có thể gửi khiếu nại trực tiếp tại trang Theo dõi đơn hàng để Admin đối soát và bảo vệ quyền lợi 100%.`,
      action: { label: 'Xem đơn hàng của tôi', to: '/my-orders' }
    };
  }

  // 10. Bảng giá chung
  if (q.includes('giá') || q.includes('chi phí') || q.includes('bao nhiêu')) {
    const summary = categories
      .slice(0, 4)
      .map((c) => `• **${c.name}:** ${formatVND(c.minPrice)} – ${formatVND(c.maxPrice)}`)
      .join('\n');
    return {
      text: `Bảng giá tham khảo niêm yết một số dịch vụ phổ biến:\n\n${summary}\n\nBạn có thể chọn trực tiếp dịch vụ ở trang Đăng yêu cầu để xem chi tiết khoảng giá!`,
      action: { label: 'Đăng yêu cầu sửa chữa', to: '/matching' }
    };
  }

  // Fallback
  return {
    text: `Cảm ơn bạn đã nhắn tin! Hiện tôi có thể tư vấn nhanh về **bảng giá dịch vụ** (Điện, Nước, Điều hòa, Gia dụng, Khóa, Chống thấm), **cách đặt lịch** hoặc **cơ chế tính điểm uy tín thợ**.\n\nBạn hãy thử bấm các gợi ý bên dưới hoặc chuyển sang trang Đăng yêu cầu để tìm thợ ngay nhé!`,
    action: { label: 'Đăng yêu cầu sửa chữa', to: '/matching' }
  };
};

export const AIChatWidget = () => {
  const { categories, technicians } = useApp();
  const navigate = useNavigate();

  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState([buildWelcomeMessage()]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [aiEngineLabel, setAiEngineLabel] = useState('Local AI');

  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  useEffect(() => {
    if (isOpen && !isMinimized) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTyping, isOpen, isMinimized]);

  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    };
  }, []);

  const sendUserQuery = async (rawText) => {
    const text = rawText.trim();
    if (!text || isTyping) return;

    const userMsg = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const recentHistory = messages.slice(-6).map((m) => ({
      sender: m.sender,
      text: m.text,
    }));

    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setIsTyping(true);

    try {
      const res = await backendApi.askLocalAi(text, recentHistory);
      if (res?.reply) {
        setAiEngineLabel(
          res.engine === 'ollama'
            ? `Ollama · ${res.model || 'local'}`
            : 'Local RAG · PostgreSQL'
        );
        const botMsg = {
          id: `b-${Date.now()}`,
          sender: 'bot',
          text: res.reply,
          action: res.action || null,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        setMessages((prev) => [...prev, botMsg]);
        setIsTyping(false);
        return;
      }
    } catch {
      // Fallback sang bo tra loi offline khi Backend chua bat
    }

    typingTimeoutRef.current = setTimeout(() => {
      setAiEngineLabel('Local Offline');
      const reply = generateBotReply(text, categories, technicians);
      const botMsg = {
        id: `b-${Date.now()}`,
        sender: 'bot',
        text: reply.text,
        action: reply.action,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, botMsg]);
      setIsTyping(false);
    }, 450);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendUserQuery(inputValue);
  };

  const handleReset = () => {
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    setIsTyping(false);
    setMessages([buildWelcomeMessage()]);
  };

  const handleNavigate = (to) => {
    navigate(to);
    setIsMinimized(true);
  };

  // Render simple bold formatting (**text**) safely
  const renderFormattedText = (text) => {
    return text.split('\n').map((line, lineIdx) => {
      const parts = line.split(/(\*\*.*?\*\*)/g);
      return (
        <span key={lineIdx} className="block min-h-[1rem]">
          {parts.map((part, idx) => {
            if (part.startsWith('**') && part.endsWith('**')) {
              return (
                <strong key={idx} className="font-semibold">
                  {part.slice(2, -2)}
                </strong>
              );
            }
            return <span key={idx}>{part}</span>;
          })}
        </span>
      );
    });
  };

  // Nút bong bóng nổi khi đóng (Stitch Teal #0D9488 + Cobalt)
  if (!isOpen) {
    return (
      <div className="fixed bottom-5 right-5 z-50 flex items-center gap-3">
        <button
          type="button"
          onClick={() => {
            setIsOpen(true);
            setIsMinimized(false);
          }}
          className="hidden sm:flex items-center gap-2 bg-white hover:bg-teal-50 text-slate-800 border border-slate-200 shadow-lg rounded-full px-3.5 py-2 text-xs font-semibold transition-all hover:-translate-y-0.5"
        >
          <span className="w-2 h-2 rounded-full bg-teal-500 animate-pulse"></span>
          <span>Cần báo giá nhanh? Hỏi AI ngay</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setIsOpen(true);
            setIsMinimized(false);
          }}
          aria-label="Mở Trợ lý AI RADIX"
          className="group relative w-14 h-14 rounded-full bg-teal-600 hover:bg-teal-700 text-white shadow-lg shadow-teal-600/30 ring-4 ring-teal-500/15 flex items-center justify-center transition-all hover:-translate-y-0.5 active:scale-95"
        >
          <Bot className="w-7 h-7" />
          <span className="absolute -top-0.5 -right-0.5 flex h-3.5 w-3.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-500 border-2 border-white"></span>
          </span>
        </button>
      </div>
    );
  }

  // Thanh thu gọn khi bấm Minimized
  if (isMinimized) {
    return (
      <div className="fixed bottom-5 right-5 z-50">
        <div className="bg-teal-700 text-white rounded-full shadow-lg shadow-teal-700/25 pl-4 pr-2 py-2 flex items-center gap-3 border border-teal-600">
          <button
            type="button"
            onClick={() => setIsMinimized(false)}
            className="flex items-center gap-2 text-sm font-semibold hover:opacity-90"
          >
            <Bot className="w-4 h-4" />
            <span>Trợ lý AI RADIX</span>
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
          </button>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label="Đóng khung chat AI"
            className="p-1 rounded-full hover:bg-teal-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  // Khung Chat đầy đủ
  return (
    <div className="fixed bottom-5 right-5 z-50 w-[370px] max-w-[calc(100vw-2rem)] h-[540px] max-h-[calc(100vh-3rem)] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-700 to-teal-600 text-white px-4 py-3.5 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h3 className="text-sm font-bold leading-none">Trợ lý AI RADIX</h3>
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold bg-white/15 px-1.5 py-0.5 rounded-full">
                <Sparkles className="w-2.5 h-2.5" />
                24/7
              </span>
            </div>
            <p className="text-[11px] text-blue-100 mt-0.5 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block"></span>
              <span>{aiEngineLabel} · Đà Nẵng</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handleReset}
            title="Làm mới hội thoại"
            aria-label="Làm mới hội thoại"
            className="p-1.5 rounded-lg hover:bg-white/15 text-blue-100 hover:text-white transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setIsMinimized(true)}
            title="Thu nhỏ"
            aria-label="Thu nhỏ khung chat"
            className="p-1.5 rounded-lg hover:bg-white/15 text-blue-100 hover:text-white transition-colors"
          >
            <Minus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            title="Đóng"
            aria-label="Đóng khung chat"
            className="p-1.5 rounded-lg hover:bg-white/15 text-blue-100 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Message List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-slate-50">
        {messages.map((msg) => {
          const isUser = msg.sender === 'user';
          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-sm ${
                  isUser
                    ? 'bg-blue-600 text-white rounded-br-sm'
                    : 'bg-white text-slate-800 border border-slate-200 rounded-bl-sm'
                }`}
              >
                <div className="space-y-1">{renderFormattedText(msg.text)}</div>

                {!isUser && msg.action && (
                  <button
                    type="button"
                    onClick={() => handleNavigate(msg.action.to)}
                    className="mt-2.5 w-full px-3 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold text-xs flex items-center justify-between gap-2 transition-colors border border-blue-200/70"
                  >
                    <span>{msg.action.label}</span>
                    <ArrowRight className="w-3.5 h-3.5 flex-shrink-0" />
                  </button>
                )}
              </div>
              <span className="text-[10px] text-slate-400 mt-1 px-1">
                {msg.timestamp}
              </span>
            </div>
          );
        })}

        {/* Typing indicator */}
        {isTyping && (
          <div className="flex items-start">
            <div className="bg-white border border-slate-200 rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce [animation-delay:0ms]"></span>
              <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce [animation-delay:150ms]"></span>
              <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce [animation-delay:300ms]"></span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick Replies */}
      <div className="px-3 py-2 bg-white border-t border-slate-100 flex items-center gap-1.5 overflow-x-auto flex-shrink-0">
        {QUICK_REPLIES.map((qr) => (
          <button
            key={qr}
            type="button"
            disabled={isTyping}
            onClick={() => sendUserQuery(qr)}
            className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200 border border-slate-200 text-slate-700 text-[11px] font-medium whitespace-nowrap transition-colors disabled:opacity-50"
          >
            {qr}
          </button>
        ))}
      </div>

      {/* Input Form */}
      <form
        onSubmit={handleSubmit}
        className="p-3 bg-white border-t border-slate-200 flex items-center gap-2 flex-shrink-0"
      >
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Nhập câu hỏi (giá sửa, tìm thợ...)"
          className="flex-1 px-3.5 py-2 rounded-xl bg-slate-100 border border-transparent focus:bg-white focus:border-blue-500 focus:outline-none text-xs text-slate-900 placeholder:text-slate-400"
        />
        <button
          type="submit"
          disabled={!inputValue.trim() || isTyping}
          aria-label="Gửi tin nhắn"
          className="w-9 h-9 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-400 text-white flex items-center justify-center transition-colors flex-shrink-0"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
