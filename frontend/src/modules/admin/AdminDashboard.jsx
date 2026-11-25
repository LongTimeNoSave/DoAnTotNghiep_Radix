import { useApp } from '../../context/AppContext';
import { ADMIN_STATS } from '../../data/mockData';
import { Link } from 'react-router-dom';
import {
  TrendingUp,
  Users,
  CheckCircle2,
  Clock,
  Sparkles,
  Sliders,
  AlertTriangle,
  ArrowUpRight,
  ShieldCheck,
  ChevronRight,
  Activity
} from 'lucide-react';

export const AdminDashboard = () => {
  const { technicians, orders, disputes, reviews } = useApp();

  const pendingTechs = technicians.filter(t => t.approvalStatus === 'pending');
  const openDisputes = disputes.filter(d => d.status !== 'resolved');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-200 pb-6">
        <div>
          <div className="flex items-center gap-2 text-indigo-600 font-semibold text-xs tracking-wider uppercase mb-1">
            <ShieldCheck className="w-4 h-4" />
            <span>RADIX Central Dispatch & Operations</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 tracking-tight">
            Bảng điều khiển & Thống kê Hệ thống
          </h1>
          <p className="text-sm text-zinc-500 mt-1">
            Giám sát thời gian thực luồng ghép cặp thợ, sản lượng đơn hàng và tình trạng vận hành nền tảng
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/admin/algorithm"
            className="px-4 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl text-sm font-semibold flex items-center gap-1.5 transition-colors border border-indigo-200"
          >
            <Sliders className="w-4 h-4" />
            <span>Cấu hình Trọng số Matching</span>
          </Link>
          <Link
            to="/admin/approvals"
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Duyệt thợ ({pendingTechs.length})</span>
          </Link>
        </div>
      </div>

      {/* 4 Key Performance Indicators (KPI Cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white p-5 rounded-2xl border border-zinc-200 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Tổng đơn hàng</span>
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-zinc-900">
              {ADMIN_STATS.totalOrders + (orders.length - 4)}
            </div>
            <div className="flex items-center gap-1 text-xs text-emerald-600 font-medium mt-1">
              <ArrowUpRight className="w-3.5 h-3.5" />
              <span>+18.4% so với tháng trước</span>
            </div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-zinc-200 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Tỷ lệ Ghép cặp thành công</span>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-zinc-900">
              {ADMIN_STATS.matchSuccessRate}%
            </div>
            <div className="flex items-center gap-1 text-xs text-zinc-500 font-medium mt-1">
              <span>Thuật toán tối ưu đa tiêu chí (MCDM)</span>
            </div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-zinc-200 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Thời gian phản hồi thợ</span>
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-zinc-900">
              {ADMIN_STATS.avgDispatchTimeSeconds}s
            </div>
            <div className="flex items-center gap-1 text-xs text-emerald-600 font-medium mt-1">
              <span>Nhanh hơn 35s so với thủ công</span>
            </div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-zinc-200 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Kỹ thuật viên hoạt động</span>
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-zinc-900">
              {technicians.filter(t => t.approvalStatus === 'approved').length} thợ
            </div>
            <div className="flex items-center gap-1 text-xs text-amber-600 font-medium mt-1">
              <span>{pendingTechs.length} hồ sơ đang đợi phê duyệt</span>
            </div>
          </div>
        </div>
      </div>

      {/* Visual Charts: Order volume by month & Category distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly Trend Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-zinc-900">Sản lượng đơn hàng & Tỷ lệ hoàn tất 6 tháng qua</h2>
              <p className="text-xs text-zinc-500">Dữ liệu thực tế đối soát từ tháng 6 đến tháng 11/2026</p>
            </div>
            <div className="flex items-center gap-4 text-xs font-medium">
              <span className="flex items-center gap-1.5 text-zinc-600">
                <span className="w-3 h-3 rounded-sm bg-blue-600 inline-block"></span>
                Tổng đơn
              </span>
              <span className="flex items-center gap-1.5 text-zinc-600">
                <span className="w-3 h-3 rounded-sm bg-emerald-500 inline-block"></span>
                Ghép thợ thành công
              </span>
            </div>
          </div>

          {/* Bar Chart Visualization */}
          <div className="pt-4">
            <div className="h-48 flex items-end justify-between gap-3 sm:gap-6 border-b border-zinc-200 pb-2">
              {ADMIN_STATS.orderChartData.map((item, idx) => {
                const maxOrders = 450;
                const totalHeight = (item.orders / maxOrders) * 100;
                const matchedHeight = (item.matched / maxOrders) * 100;

                return (
                  <div key={idx} className="flex-1 flex flex-col items-center gap-1 h-full justify-end group">
                    <div className="w-full flex items-end justify-center gap-1 sm:gap-1.5 h-full">
                      {/* Bar 1: Total */}
                      <div
                        style={{ height: `${totalHeight}%` }}
                        className="w-1/2 bg-blue-600 rounded-t-md transition-all group-hover:bg-blue-700 relative"
                      >
                        <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] font-bold text-zinc-700 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                          {item.orders}
                        </span>
                      </div>
                      {/* Bar 2: Matched */}
                      <div
                        style={{ height: `${matchedHeight}%` }}
                        className="w-1/2 bg-emerald-500 rounded-t-md transition-all group-hover:bg-emerald-600 relative"
                      >
                        <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] font-bold text-emerald-700 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                          {item.matched}
                        </span>
                      </div>
                    </div>
                    <span className="text-xs font-medium text-zinc-600 mt-2">{item.month}</span>
                  </div>
                );
              })}
            </div>
            <div className="flex justify-between text-[11px] text-zinc-400 pt-2">
              <span>Đơn vị tính: Đơn dịch vụ</span>
              <span>Nguồn: Dispatch Engine Logs</span>
            </div>
          </div>
        </div>

        {/* Category Share Distribution */}
        <div className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm space-y-5">
          <div>
            <h2 className="text-base font-bold text-zinc-900">Tỷ trọng yêu cầu theo dịch vụ</h2>
            <p className="text-xs text-zinc-500">Phân bố cơ cấu loại hình bảo trì tại nhà</p>
          </div>

          <div className="space-y-4 pt-2">
            {ADMIN_STATS.serviceDistribution.map((svc, idx) => {
              const colors = ['bg-blue-600', 'bg-cyan-500', 'bg-teal-500', 'bg-amber-500', 'bg-purple-500'];
              return (
                <div key={idx} className="space-y-1.5">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-zinc-700">{svc.name}</span>
                    <span className="font-bold text-zinc-900">{svc.percentage}%</span>
                  </div>
                  <div className="h-2 w-full bg-zinc-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${colors[idx % colors.length]}`}
                      style={{ width: `${svc.percentage}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-2 border-t border-zinc-100 flex items-center justify-between text-xs text-zinc-500">
            <span>Dịch vụ nhu cầu cao nhất:</span>
            <span className="font-bold text-blue-600">Sửa điện & Nước (58%)</span>
          </div>
        </div>
      </div>

      {/* Bottom Section: Pending Approvals & Urgent Disputes alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Hồ sơ thợ mới chờ duyệt */}
        <div className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
              <h3 className="font-bold text-zinc-900">Hồ sơ thợ mới chờ xét duyệt</h3>
            </div>
            <Link
              to="/admin/approvals"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
            >
              <span>Xem tất cả ({pendingTechs.length})</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {pendingTechs.length === 0 ? (
            <p className="text-sm text-zinc-500 py-4 text-center">Không có hồ sơ nào đang chờ duyệt.</p>
          ) : (
            <div className="space-y-3">
              {pendingTechs.slice(0, 3).map((tech) => (
                <div
                  key={tech.id}
                  className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-200 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={tech.avatar}
                      alt={tech.fullName}
                      className="w-10 h-10 rounded-xl object-cover border border-zinc-200"
                    />
                    <div>
                      <h4 className="text-sm font-bold text-zinc-900">{tech.fullName}</h4>
                      <p className="text-xs text-zinc-500">{tech.specialty} • {tech.experienceYears} năm KN</p>
                    </div>
                  </div>

                  <Link
                    to="/admin/approvals"
                    className="px-3 py-1.5 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-lg text-xs font-semibold transition-colors"
                  >
                    Xem xét duyệt
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Tranh chấp & Khiếu nại cần xử lý */}
        <div className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500"></span>
              <h3 className="font-bold text-zinc-900">Khiếu nại đang xử lý</h3>
            </div>
            <Link
              to="/admin/disputes"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
            >
              <span>Xem tất cả ({openDisputes.length})</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {openDisputes.length === 0 ? (
            <p className="text-sm text-zinc-500 py-4 text-center">Hiện không có tranh chấp nào tồn đọng.</p>
          ) : (
            <div className="space-y-3">
              {openDisputes.map((dispute) => (
                <div
                  key={dispute.id}
                  className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-200 flex items-start justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-semibold px-2 py-0.5 bg-red-100 text-red-700 rounded">
                        {dispute.id}
                      </span>
                      <span className="text-xs font-semibold text-zinc-800">{dispute.issueType}</span>
                    </div>
                    <p className="text-xs text-zinc-600 line-clamp-1">{dispute.description}</p>
                    <p className="text-[11px] text-zinc-400">
                      Khách: {dispute.customerName} vs Thợ: {dispute.technicianName}
                    </p>
                  </div>

                  <Link
                    to="/admin/disputes"
                    className="px-3 py-1.5 bg-red-50 text-red-700 hover:bg-red-100 rounded-lg text-xs font-semibold transition-colors flex-shrink-0"
                  >
                    Xử lý ngay
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
