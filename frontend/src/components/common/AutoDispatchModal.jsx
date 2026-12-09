import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { resolveAvatarSrc } from '../../utils/avatarUtils';
import {
  Radar,
  MapPin,
  Star,
  Phone,
  MessageSquare,
  CheckCircle2,
  X,
  Clock,
  ShieldCheck,
  Navigation,
  Sparkles
} from 'lucide-react';

const SCAN_STEPS = [
  'Đang định vị tọa độ & quét kỹ thuật viên trong bán kính 15 km...',
  'Chấm điểm đa tiêu chí MCDM (Cự ly · Uy tín · Tỷ lệ nhận · Độ rảnh)...',
  'Đang kết nối kỹ thuật viên có điểm phù hợp cao nhất gần bạn...'
];

export const AutoDispatchModal = ({
  isOpen,
  onClose,
  category,
  customerAddress,
  onCompleteDispatch
}) => {
  const navigate = useNavigate();
  const [phase, setPhase] = useState('scanning'); // 'scanning' | 'matched' | 'empty'
  const [scanStepIdx, setScanStepIdx] = useState(0);
  const [dispatchResult, setDispatchResult] = useState(null);
  const timersRef = useRef([]);

  useEffect(() => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];

    if (!isOpen) {
      setPhase('scanning');
      setScanStepIdx(0);
      setDispatchResult(null);
      return;
    }

    setPhase('scanning');
    setScanStepIdx(0);

    const t1 = setTimeout(() => setScanStepIdx(1), 500);
    const t2 = setTimeout(() => setScanStepIdx(2), 1000);
    const t3 = setTimeout(async () => {
      const result = await onCompleteDispatch();
      setDispatchResult(result);
      setPhase(result?.technician ? 'matched' : 'empty');
    }, 1500);

    timersRef.current = [t1, t2, t3];
    return () => {
      timersRef.current.forEach(clearTimeout);
    };
  }, [isOpen]);

  if (!isOpen || typeof document === 'undefined') return null;

  const handleCancelScanning = () => {
    timersRef.current.forEach(clearTimeout);
    onClose();
  };

  const matchedTech = dispatchResult?.technician;
  const createdOrder = dispatchResult?.order;
  const etaMinutes = matchedTech
    ? Math.max(8, Math.round((matchedTech.distanceKm || 1.2) * 6))
    : 15;

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-slate-900/65 backdrop-blur-xs radix-modal-backdrop"
        onClick={phase === 'scanning' ? undefined : onClose}
      />

      <div className="relative z-10 w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden radix-modal-panel">
        {/* PHASE 1: GRAB-STYLE RADAR SCANNING */}
        {phase === 'scanning' && (
          <div className="p-6 sm:p-8 text-center space-y-6">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5 text-teal-600" />
              <span>ĐIỀU PHỐI TỰ ĐỘNG NHƯ GRAB</span>
            </div>

            {/* Animated Radar Visual */}
            <div className="relative w-44 h-44 mx-auto flex items-center justify-center">
              <div className="absolute inset-0 rounded-full border border-teal-500/20" />
              <div className="absolute inset-6 rounded-full border border-blue-600/25" />
              <div className="radar-ping-1 absolute w-24 h-24 rounded-full border-2 border-teal-500/50 bg-teal-500/10 pointer-events-none" />
              <div className="radar-ping-2 absolute w-24 h-24 rounded-full border-2 border-blue-600/40 bg-blue-600/10 pointer-events-none" />

              <div className="relative z-10 w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-700 to-teal-600 text-white shadow-lg shadow-blue-700/30 flex items-center justify-center">
                <Radar className="w-8 h-8 animate-spin [animation-duration:3s]" />
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-lg font-headline font-extrabold text-slate-900">
                Đang tìm thợ {category?.name} gần bạn...
              </h3>
              <p className="text-xs text-teal-700 font-semibold min-h-[2rem] flex items-center justify-center">
                {SCAN_STEPS[scanStepIdx]}
              </p>
              <div className="inline-flex items-center gap-1.5 text-[11px] text-slate-500 bg-slate-100 px-3 py-1.5 rounded-full max-w-full">
                <MapPin className="w-3.5 h-3.5 text-blue-700 flex-shrink-0" />
                <span className="truncate">{customerAddress}</span>
              </div>
            </div>

            {/* Progress Dots */}
            <div className="flex items-center justify-center gap-2">
              {[0, 1, 2].map((step) => (
                <span
                  key={step}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    scanStepIdx >= step ? 'w-8 bg-teal-600' : 'w-2 bg-slate-200'
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={handleCancelScanning}
              className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-rose-50 hover:text-rose-600 text-slate-600 text-xs font-bold transition-colors"
            >
              Hủy tìm thợ
            </button>
          </div>
        )}

        {/* PHASE 2: MATCHED WORKER CARD */}
        {phase === 'matched' && matchedTech && (
          <div>
            {/* Top Success Header */}
            <div className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white p-5 relative">
              <button
                type="button"
                onClick={onClose}
                aria-label="Đóng"
                className="absolute top-4 right-4 p-1.5 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-2 text-emerald-100 text-xs font-bold uppercase tracking-wider">
                <CheckCircle2 className="w-4 h-4" />
                <span>Đã ghép thợ thành công!</span>
              </div>
              <h3 className="text-xl font-headline font-extrabold mt-1">
                Thợ đang chuẩn bị di chuyển tới bạn
              </h3>
              <div className="mt-2 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold">
                <Clock className="w-3.5 h-3.5" />
                <span>Dự kiến có mặt sau ~{etaMinutes} phút</span>
                <span>·</span>
                <span className="font-mono">#{createdOrder?.orderNumber}</span>
              </div>
            </div>

            {/* Worker Profile & Match Stats */}
            <div className="p-5 space-y-4">
              <div className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative flex-shrink-0">
                    <img
                      src={resolveAvatarSrc(matchedTech.avatar)}
                      alt={matchedTech.fullName}
                      className="w-14 h-14 rounded-2xl object-cover border-2 border-emerald-500 bg-slate-50"
                    />
                    <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-white" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <h4 className="text-base font-headline font-bold text-slate-900 truncate">
                        {matchedTech.fullName}
                      </h4>
                      <CheckCircle2 className="w-4 h-4 text-teal-600 flex-shrink-0" />
                    </div>
                    <p className="text-xs text-blue-700 font-semibold truncate">
                      {matchedTech.specialty}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-slate-600 mt-1">
                      <span className="flex items-center gap-1 font-semibold">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        {matchedTech.rating}
                      </span>
                      <span>·</span>
                      <span className="flex items-center gap-1 text-teal-700 font-mono font-semibold">
                        <Navigation className="w-3 h-3" />
                        {matchedTech.distanceKm} km
                      </span>
                    </div>
                  </div>
                </div>

                <div className="text-right flex-shrink-0 bg-emerald-50 border border-emerald-200 px-2.5 py-1.5 rounded-xl">
                  <span className="text-[10px] text-emerald-700 font-semibold block">
                    Điểm ghép
                  </span>
                  <span className="font-mono text-sm font-black text-emerald-700">
                    {matchedTech.matchingScore}/100
                  </span>
                </div>
              </div>

              {/* Order Summary */}
              <div className="space-y-2 text-xs bg-white p-3.5 rounded-2xl border border-slate-200">
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Hạng mục:</span>
                  <strong className="text-slate-900">{category?.name}</strong>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Điểm hẹn:</span>
                  <strong className="text-slate-900 text-right truncate max-w-[65%]">
                    {customerAddress}
                  </strong>
                </div>
                <div className="flex justify-between gap-2 pt-2 border-t border-slate-100">
                  <span className="text-slate-600 font-semibold">
                    Khung giá niêm yết:
                  </span>
                  <strong className="font-mono text-blue-700">
                    {createdOrder?.estimatedPrice}
                  </strong>
                </div>
              </div>

              <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                <ShieldCheck className="w-4 h-4 text-teal-600 flex-shrink-0" />
                <span>
                  Khảo sát 0đ · Báo giá trước khi sửa · Bảo hành điện tử 30 ngày
                </span>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    navigate(`/my-orders?chat=${createdOrder?.id}`);
                  }}
                  className="py-3 px-3 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <MessageSquare className="w-4 h-4 text-teal-700" />
                  <span>Chat với thợ</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    navigate('/my-orders');
                  }}
                  className="py-3 px-3 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors shadow-sm"
                >
                  <span>Theo dõi tiến độ</span>
                </button>
              </div>

              {matchedTech.phone && (
                <a
                  href={`tel:${matchedTech.phone}`}
                  className="w-full py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 text-slate-500" />
                  <span>Gọi trực tiếp: {matchedTech.phone}</span>
                </a>
              )}
            </div>
          </div>
        )}

        {/* PHASE 3: FALLBACK IF NO WORKER ONLINE FOR NEW CUSTOM CATEGORY */}
        {phase === 'empty' && (
          <div className="p-6 text-center space-y-4">
            <h3 className="text-base font-headline font-bold text-slate-900">
              Đã phát yêu cầu lên trạm điều phối!
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Hiện các kỹ thuật viên thuộc nhóm này đang bận ca trước. Đơn hàng{' '}
              <strong className="font-mono">#{createdOrder?.orderNumber}</strong> đã được chuyển sang chế độ ưu tiên để thợ gần nhất nhận ngay khi rảnh.
            </p>
            <button
              type="button"
              onClick={() => {
                onClose();
                navigate('/my-orders');
              }}
              className="w-full py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold"
            >
              Xem trạng thái đơn hàng
            </button>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
};
