import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { INITIAL_ALGORITHM_WEIGHTS } from '../../data/mockData';
import {
  Sliders,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  Navigation,
  Star,
  CheckSquare,
  Clock,
  Calculator,
  Save
} from 'lucide-react';

export const AlgorithmConfig = () => {
  const { categories, algorithmWeights, updateAlgorithmWeights } = useApp();

  const [selectedCategoryCode, setSelectedCategoryCode] = useState('electric');
  const currentWeights = algorithmWeights[selectedCategoryCode] || {
    w1_distance: 0.35,
    w2_reputation: 0.30,
    w3_acceptance: 0.20,
    w4_availability: 0.15
  };

  const [weights, setWeights] = useState({
    w1_distance: currentWeights.w1_distance,
    w2_reputation: currentWeights.w2_reputation,
    w3_acceptance: currentWeights.w3_acceptance,
    w4_availability: currentWeights.w4_availability
  });

  const [saveSuccess, setSaveSuccess] = useState(false);

  // Khi chuyển đổi loại dịch vụ, nạp trọng số tương ứng
  const handleSelectCategory = (code) => {
    setSelectedCategoryCode(code);
    const catWeights = algorithmWeights[code] || INITIAL_ALGORITHM_WEIGHTS[code] || {
      w1_distance: 0.35,
      w2_reputation: 0.30,
      w3_acceptance: 0.20,
      w4_availability: 0.15
    };
    setWeights({
      w1_distance: catWeights.w1_distance,
      w2_reputation: catWeights.w2_reputation,
      w3_acceptance: catWeights.w3_acceptance,
      w4_availability: catWeights.w4_availability
    });
  };

  const handleSliderChange = (key, val) => {
    const num = Math.round(parseFloat(val) * 100) / 100;
    setWeights(prev => ({ ...prev, [key]: num }));
  };

  // Tính tổng trọng số
  const totalWeight = Math.round((weights.w1_distance + weights.w2_reputation + weights.w3_acceptance + weights.w4_availability) * 100) / 100;
  const isValid = Math.abs(totalWeight - 1.0) < 0.001;

  const handleSave = (e) => {
    e.preventDefault();
    if (!isValid) return;
    updateAlgorithmWeights(selectedCategoryCode, weights);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3500);
  };

  const handleResetDefault = () => {
    const defaultVal = INITIAL_ALGORITHM_WEIGHTS[selectedCategoryCode] || {
      w1_distance: 0.35,
      w2_reputation: 0.30,
      w3_acceptance: 0.20,
      w4_availability: 0.15
    };
    setWeights(defaultVal);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-200 pb-6">
        <div>
          <div className="flex items-center gap-2 text-indigo-600 font-semibold text-xs tracking-wider uppercase mb-1">
            <Sliders className="w-4 h-4" />
            <span>MCDM Matching Optimization Engine</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 tracking-tight">
            Cấu hình Trọng số Ghép cặp Đa tiêu chí
          </h1>
          <p className="text-sm text-zinc-500 mt-1">
            Điều chỉnh trọng số quyết định (w₁, w₂, w₃, w₄) để tối ưu độ hài lòng và tốc độ phản hồi cho từng nhóm dịch vụ
          </p>
        </div>
      </div>

      {/* Tabs chọn danh mục dịch vụ */}
      <div className="bg-white p-3 rounded-2xl border border-zinc-200 shadow-sm flex items-center gap-2 overflow-x-auto">
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => handleSelectCategory(cat.code)}
            className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              selectedCategoryCode === cat.code
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Công thức toán học & Nguyên lý */}
      <div className="bg-gradient-to-r from-indigo-900 to-zinc-900 text-white p-6 rounded-2xl shadow-sm space-y-3">
        <div className="flex items-center gap-2 text-indigo-300 text-xs font-bold uppercase tracking-wider">
          <Calculator className="w-4 h-4" />
          <span>Mô hình tính điểm Matching Score tự động</span>
        </div>
        <p className="text-sm text-zinc-300 leading-relaxed">
          Hệ thống áp dụng phương pháp Đánh giá Đa tiêu chí (MCDM). Mỗi thợ trong bán kính hoạt động sẽ nhận điểm phù hợp tổng hợp theo công thức:
        </p>
        <div className="bg-black/40 p-4 rounded-xl font-mono text-sm sm:text-base text-amber-300 border border-white/10 overflow-x-auto">
          Score = (w₁ · S_khoang_cach + w₂ · S_uy_tin + w₃ · S_nhan_viec + w₄ · S_tinh_trang_ranh) × 100
        </div>
        <div className="flex items-center gap-4 text-xs text-zinc-400 pt-1">
          <span>Ràng buộc hệ thống: <strong>w₁ + w₂ + w₃ + w₄ = 1.0 (100%)</strong></span>
          <span>•</span>
          <span>Thang điểm kết quả: <strong>0 – 100 điểm</strong></span>
        </div>
      </div>

      {/* Form điều chỉnh 4 trọng số */}
      <form onSubmit={handleSave} className="bg-white rounded-2xl border border-zinc-200 shadow-sm p-6 sm:p-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-100 pb-4">
          <div>
            <h2 className="text-lg font-bold text-zinc-900">
              Điều chỉnh trọng số cho: <span className="text-indigo-600 font-extrabold">{categories.find(c => c.code === selectedCategoryCode)?.name}</span>
            </h2>
            <p className="text-xs text-zinc-500 mt-0.5">Kéo thanh trượt hoặc nhập số thập phân trực tiếp</p>
          </div>

          {/* Ràng buộc tổng = 1.0 indicator */}
          <div className="flex items-center gap-3">
            <div className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 border ${
              isValid
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-red-50 text-red-800 border-red-200 animate-pulse'
            }`}>
              {isValid ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Tổng trọng số: {(totalWeight * 100).toFixed(0)}% (Hợp lệ)</span>
                </>
              ) : (
                <>
                  <AlertTriangle className="w-4 h-4 text-red-600" />
                  <span>Tổng trọng số: {(totalWeight * 100).toFixed(0)}% (Cần bằng 100%)</span>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={handleResetDefault}
              className="p-2 rounded-xl text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 transition-colors"
              title="Khôi phục mặc định"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 4 Sliders */}
        <div className="space-y-6">
          {/* w1: Khoảng cách */}
          <div className="p-5 rounded-2xl bg-zinc-50/70 border border-zinc-200/80 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center">
                  <Navigation className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-zinc-900">
                    Trọng số Khoảng cách địa lý (w₁)
                  </h3>
                  <p className="text-xs text-zinc-500">Ưu tiên thợ có vị trí thực tế gần khách hàng nhất</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  step="0.05"
                  min="0"
                  max="1"
                  value={weights.w1_distance}
                  onChange={e => handleSliderChange('w1_distance', e.target.value)}
                  className="w-20 px-2.5 py-1 text-right font-mono font-bold text-sm rounded-lg border border-zinc-300 focus:ring-2 focus:ring-indigo-600"
                />
                <span className="text-xs font-bold text-zinc-700 w-10">({(weights.w1_distance * 100).toFixed(0)}%)</span>
              </div>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={weights.w1_distance}
              onChange={e => handleSliderChange('w1_distance', e.target.value)}
              className="w-full accent-blue-600 h-2 bg-zinc-200 rounded-lg cursor-pointer"
            />
          </div>

          {/* w2: Điểm uy tín */}
          <div className="p-5 rounded-2xl bg-zinc-50/70 border border-zinc-200/80 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center">
                  <Star className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-zinc-900">
                    Trọng số Điểm uy tín & Đánh giá (w₂)
                  </h3>
                  <p className="text-xs text-zinc-500">Dựa trên số sao trung bình và số lượt đánh giá thực tế</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  step="0.05"
                  min="0"
                  max="1"
                  value={weights.w2_reputation}
                  onChange={e => handleSliderChange('w2_reputation', e.target.value)}
                  className="w-20 px-2.5 py-1 text-right font-mono font-bold text-sm rounded-lg border border-zinc-300 focus:ring-2 focus:ring-indigo-600"
                />
                <span className="text-xs font-bold text-zinc-700 w-10">({(weights.w2_reputation * 100).toFixed(0)}%)</span>
              </div>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={weights.w2_reputation}
              onChange={e => handleSliderChange('w2_reputation', e.target.value)}
              className="w-full accent-amber-500 h-2 bg-zinc-200 rounded-lg cursor-pointer"
            />
          </div>

          {/* w3: Tỷ lệ nhận việc */}
          <div className="p-5 rounded-2xl bg-zinc-50/70 border border-zinc-200/80 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
                  <CheckSquare className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-zinc-900">
                    Trọng số Tỷ lệ nhận việc (w₃)
                  </h3>
                  <p className="text-xs text-zinc-500">Tỷ lệ thợ phản hồi nhận việc khi có đơn đề xuất</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  step="0.05"
                  min="0"
                  max="1"
                  value={weights.w3_acceptance}
                  onChange={e => handleSliderChange('w3_acceptance', e.target.value)}
                  className="w-20 px-2.5 py-1 text-right font-mono font-bold text-sm rounded-lg border border-zinc-300 focus:ring-2 focus:ring-indigo-600"
                />
                <span className="text-xs font-bold text-zinc-700 w-10">({(weights.w3_acceptance * 100).toFixed(0)}%)</span>
              </div>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={weights.w3_acceptance}
              onChange={e => handleSliderChange('w3_acceptance', e.target.value)}
              className="w-full accent-emerald-500 h-2 bg-zinc-200 rounded-lg cursor-pointer"
            />
          </div>

          {/* w4: Tình trạng rảnh */}
          <div className="p-5 rounded-2xl bg-zinc-50/70 border border-zinc-200/80 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-zinc-900">
                    Trọng số Tình trạng sẵn sàng nhận việc (w₄)
                  </h3>
                  <p className="text-xs text-zinc-500">Cộng điểm ưu tiên cho thợ đang bật nút Trạng thái rảnh</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  step="0.05"
                  min="0"
                  max="1"
                  value={weights.w4_availability}
                  onChange={e => handleSliderChange('w4_availability', e.target.value)}
                  className="w-20 px-2.5 py-1 text-right font-mono font-bold text-sm rounded-lg border border-zinc-300 focus:ring-2 focus:ring-indigo-600"
                />
                <span className="text-xs font-bold text-zinc-700 w-10">({(weights.w4_availability * 100).toFixed(0)}%)</span>
              </div>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={weights.w4_availability}
              onChange={e => handleSliderChange('w4_availability', e.target.value)}
              className="w-full accent-indigo-600 h-2 bg-zinc-200 rounded-lg cursor-pointer"
            />
          </div>
        </div>

        {/* Notifications and Submit */}
        {saveSuccess && (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center gap-3 text-sm font-medium">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
            <span>Cấu hình trọng số cho danh mục đã được áp dụng ngay vào thuật toán matching!</span>
          </div>
        )}

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-100">
          <button
            type="submit"
            disabled={!isValid}
            className={`px-6 py-3 rounded-xl font-semibold text-sm flex items-center gap-2 transition-all shadow-sm ${
              isValid
                ? 'bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer'
                : 'bg-zinc-200 text-zinc-400 cursor-not-allowed'
            }`}
          >
            <Save className="w-4 h-4" />
            <span>Lưu cấu hình trọng số ({categories.find(c => c.code === selectedCategoryCode)?.name})</span>
          </button>
        </div>
      </form>
    </div>
  );
};
