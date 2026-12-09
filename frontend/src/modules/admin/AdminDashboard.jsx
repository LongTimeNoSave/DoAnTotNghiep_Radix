import { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { resolveAvatarSrc } from '../../utils/avatarUtils';
import {
  MoreHorizontal,
  Zap,
  Droplets,
  Wind,
  Tv,
  Key,
  ShieldAlert,
  Wrench,
  CheckCircle2,
  AlertTriangle,
  Sliders,
  ChevronRight
} from 'lucide-react';

// Nội suy đường cong mượt Catmull-Rom -> Cubic Bezier cho SVG
function buildSmoothSvgPath(points, tension = 0.35) {
  if (!points || points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i === 0 ? 0 : i - 1];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2 < points.length ? i + 2 : i + 1];

    const cp1x = p1.x + (p2.x - p0.x) * tension * 0.5;
    const cp1y = p1.y + (p2.y - p0.y) * tension * 0.5;
    const cp2x = p2.x - (p3.x - p1.x) * tension * 0.5;
    const cp2y = p2.y - (p3.y - p1.y) * tension * 0.5;

    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

// Component đếm số KPI mượt mà trong 680ms (tôn trọng định dạng tiền tệ/phần trăm Việt Nam)
const AnimatedKpiValue = ({ targetNum, decimals = 0, suffix = '', useDotThousands = false }) => {
  const [val, setVal] = useState(0);

  useEffect(() => {
    const end = Number(targetNum) || 0;
    let raf = null;
    const duration = 680;
    const startTs = performance.now();

    const step = (now) => {
      const elapsed = Math.min(1, (now - startTs) / duration);
      const eased = 1 - Math.pow(1 - elapsed, 3);
      setVal(end * eased);
      if (elapsed < 1) {
        raf = requestAnimationFrame(step);
      }
    };
    raf = requestAnimationFrame(step);
    return () => {
      if (raf) cancelAnimationFrame(raf);
    };
  }, [targetNum]);

  const formatted =
    decimals > 0
      ? val.toFixed(decimals).replace('.', decimals === 1 && suffix.includes('tr') ? ',' : '.')
      : useDotThousands
      ? Math.round(val).toLocaleString('vi-VN')
      : String(Math.round(val));

  return (
    <>
      {formatted}
      {suffix}
    </>
  );
};

export const AdminDashboard = () => {
  const { categories, technicians, orders, disputes } = useApp();
  const [hoveredMonthIdx, setHoveredMonthIdx] = useState(null);
  const [chartPeriod, setChartPeriod] = useState('12m'); // '12m' | '6m'

  const approvedTechs = useMemo(
    () => technicians.filter((t) => t.approvalStatus === 'approved'),
    [technicians]
  );
  const pendingTechs = useMemo(
    () => technicians.filter((t) => t.approvalStatus === 'pending'),
    [technicians]
  );
  const openDisputes = useMemo(
    () => disputes.filter((d) => d.status !== 'resolved'),
    [disputes]
  );

  // Tính 100% số liệu thật từ đơn hàng thực tế trên PostgreSQL
  const liveMetrics = useMemo(() => {
    const total = orders.length;
    const finished = orders.filter((o) => o.status === 'finished');
    const cancelled = orders.filter((o) => o.status === 'cancelled');
    const active = orders.filter((o) =>
      ['pending', 'accepted', 'in_progress', 'completed'].includes(o.status)
    );
    const pricedOrders = orders.filter(
      (o) => ['completed', 'finished'].includes(o.status) && Number(o.finalPrice) > 0
    );
    const totalRevenueVnd = pricedOrders.reduce(
      (sum, o) => sum + (Number(o.finalPrice) || 0),
      0
    );
    const avgCostVnd =
      pricedOrders.length > 0 ? Math.round(totalRevenueVnd / pricedOrders.length) : 0;

    const nonCancelled = orders.filter((o) => o.status !== 'cancelled');
    const matchedOrders = nonCancelled.filter((o) => Boolean(o.technicianId));
    const matchRatePct =
      nonCancelled.length > 0
        ? Math.round((matchedOrders.length / nonCancelled.length) * 1000) / 10
        : 0;

    return {
      total,
      finishedCount: finished.length,
      activeCount: active.length,
      cancelledCount: cancelled.length,
      pricedCount: pricedOrders.length,
      totalRevenueVnd,
      avgCostVnd,
      matchRatePct,
      onlineTechsCount: approvedTechs.filter((t) => t.isAvailable).length,
    };
  }, [orders, approvedTechs]);

  // Tổng hợp chuỗi 12 tháng trực tiếp từ orders.createdAt
  const realMonthlySeries = useMemo(() => {
    const buckets = Array.from({ length: 12 }, (_, idx) => ({
      month: `T${idx + 1}`,
      requests: 0,
      autoMatched: 0,
      revenueVnd: 0,
    }));

    orders.forEach((ord) => {
      const d = ord.createdAt ? new Date(ord.createdAt) : null;
      const mIdx = d && !Number.isNaN(d.getTime()) ? d.getMonth() : new Date().getMonth();
      buckets[mIdx].requests += 1;
      if (ord.technicianId && ord.status !== 'cancelled') {
        buckets[mIdx].autoMatched += 1;
      }
      if (['completed', 'finished'].includes(ord.status) && Number(ord.finalPrice) > 0) {
        buckets[mIdx].revenueVnd += Number(ord.finalPrice) || 0;
      }
    });

    return buckets.map((b) => ({
      ...b,
      revenueTr: (b.revenueVnd / 1_000_000).toFixed(2),
    }));
  }, [orders]);

  const visibleSeries = useMemo(
    () => (chartPeriod === '6m' ? realMonthlySeries.slice(6) : realMonthlySeries),
    [chartPeriod, realMonthlySeries]
  );

  // Tọa độ SVG cho Biểu đồ Đường cong Kép (tự co giãn trục Y theo dữ liệu thật)
  const chartGeom = useMemo(() => {
    const width = 760;
    const height = 260;
    const padLeft = 44;
    const padRight = 18;
    const padTop = 18;
    const padBottom = 34;
    const plotW = width - padLeft - padRight;
    const plotH = height - padTop - padBottom;
    const peakVal = Math.max(
      1,
      ...visibleSeries.map((d) => Math.max(d.requests, d.autoMatched))
    );
    const maxY = Math.max(4, Math.ceil(peakVal * 1.25 / 4) * 4);
    const yTicks = [0, maxY * 0.25, maxY * 0.5, maxY * 0.75, maxY];

    const stepX =
      visibleSeries.length > 1 ? plotW / (visibleSeries.length - 1) : plotW;

    const reqPts = visibleSeries.map((d, i) => ({
      x: padLeft + i * stepX,
      y: padTop + plotH - (d.requests / maxY) * plotH,
      data: d,
    }));

    const matchPts = visibleSeries.map((d, i) => ({
      x: padLeft + i * stepX,
      y: padTop + plotH - (d.autoMatched / maxY) * plotH,
      data: d,
    }));

    const reqPath = buildSmoothSvgPath(reqPts);
    const matchPath = buildSmoothSvgPath(matchPts);
    const areaPath =
      reqPts.length > 1
        ? `${reqPath} L ${reqPts[reqPts.length - 1].x.toFixed(1)} ${(
            padTop + plotH
          ).toFixed(1)} L ${reqPts[0].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`
        : '';

    return {
      width,
      height,
      padLeft,
      padRight,
      padTop,
      padBottom,
      plotW,
      plotH,
      maxY,
      yTicks,
      reqPts,
      matchPts,
      reqPath,
      matchPath,
      areaPath,
    };
  }, [visibleSeries]);

  // Xếp hạng Top Kỹ thuật viên tiêu biểu Đà Nẵng
  const topTechnicians = useMemo(() => {
    return [...approvedTechs]
      .sort((a, b) => (b.completedJobs || 0) - (a.completedJobs || 0))
      .slice(0, 5);
  }, [approvedTechs]);

  const getCategoryIcon = (code) => {
    switch (code) {
      case 'electric':
        return <Zap className="w-4 h-4 text-amber-500" />;
      case 'plumbing':
        return <Droplets className="w-4 h-4 text-sky-600" />;
      case 'hvac':
        return <Wind className="w-4 h-4 text-teal-600" />;
      case 'appliances':
        return <Tv className="w-4 h-4 text-blue-600" />;
      case 'locksmith':
        return <Key className="w-4 h-4 text-emerald-600" />;
      case 'waterproofing':
        return <ShieldAlert className="w-4 h-4 text-rose-500" />;
      default:
        return <Wrench className="w-4 h-4 text-slate-600" />;
    }
  };

  const getCategoryGroupLabel = (code) => {
    switch (code) {
      case 'electric':
        return 'Điện dân dụng';
      case 'plumbing':
        return 'Cấp thoát nước';
      case 'hvac':
        return 'Nhiệt lạnh';
      case 'appliances':
        return 'Thiết bị điện tử';
      case 'locksmith':
        return 'Cơ khí & Khóa';
      case 'waterproofing':
        return 'Xây dựng & Chống thấm';
      default:
        return 'Bảo trì tổng hợp';
    }
  };

  // 3 Vòng cung Đồng tâm tính theo tỷ lệ TRẠNG THÁI ĐƠN THẬT
  const radialChannels = useMemo(() => {
    const base = Math.max(1, liveMetrics.total);
    const finishedPct = Math.round((liveMetrics.finishedCount / base) * 100);
    const activePct = Math.round((liveMetrics.activeCount / base) * 100);
    const cancelledPct =
      liveMetrics.total > 0
        ? Math.max(0, 100 - finishedPct - activePct)
        : 0;
    return [
      {
        label: 'Hoàn tất',
        share: finishedPct,
        radius: 82,
        sweepPct: Math.max(0.03, (finishedPct / 100) * 0.85),
        color: '#2563EB',
        startDeg: -90,
      },
      {
        label: 'Đang xử lý',
        share: activePct,
        radius: 65,
        sweepPct: Math.max(0.03, (activePct / 100) * 0.85),
        color: '#0EA5E9',
        startDeg: -90,
      },
      {
        label: 'Đã hủy',
        share: cancelledPct,
        radius: 48,
        sweepPct: Math.max(0.03, (cancelledPct / 100) * 0.85),
        color: '#F43F5E',
        startDeg: -90,
      },
    ];
  }, [liveMetrics]);

  const useMillionUnit = liveMetrics.totalRevenueVnd >= 1_000_000;
  const kpiCards = [
    {
      title: 'Chi phí sửa trung bình',
      period: 'Dữ liệu thật',
      num: liveMetrics.avgCostVnd,
      decimals: 0,
      useDotThousands: true,
      suffix: ' ₫',
      subNote: `${liveMetrics.pricedCount} đơn đã chốt giá`,
      progress: liveMetrics.pricedCount > 0 ? 100 : 0,
      barColor: 'bg-sky-500',
    },
    {
      title: 'Tổng doanh thu dịch vụ',
      period: 'Dữ liệu thật',
      num: useMillionUnit
        ? Number((liveMetrics.totalRevenueVnd / 1_000_000).toFixed(1))
        : liveMetrics.totalRevenueVnd,
      decimals: useMillionUnit ? 1 : 0,
      useDotThousands: !useMillionUnit,
      suffix: useMillionUnit ? ' tr ₫' : ' ₫',
      subNote: `${liveMetrics.finishedCount} đơn quyết toán`,
      progress: liveMetrics.totalRevenueVnd > 0 ? 100 : 0,
      barColor: 'bg-rose-500',
    },
    {
      title: 'Tổng đơn trên hệ thống',
      period: 'PostgreSQL',
      num: liveMetrics.total,
      decimals: 0,
      useDotThousands: true,
      suffix: '',
      subNote: `${liveMetrics.activeCount} đang chạy`,
      progress:
        liveMetrics.total > 0
          ? Math.round((liveMetrics.finishedCount / liveMetrics.total) * 100)
          : 0,
      barColor: 'bg-amber-400',
    },
    {
      title: 'Tỷ lệ ghép thợ thành công',
      period: `${liveMetrics.onlineTechsCount}/${approvedTechs.length} thợ rảnh`,
      num: liveMetrics.matchRatePct,
      decimals: 1,
      useDotThousands: false,
      suffix: '%',
      subNote: `${approvedTechs.length} thợ đã duyệt`,
      progress: Math.round(liveMetrics.matchRatePct),
      barColor: 'bg-emerald-500',
    },
  ];

  const stationBadgeTones = [
    'bg-rose-500 text-white',
    'bg-slate-800 text-white',
    'bg-teal-600 text-white',
    'bg-blue-600 text-white',
    'bg-amber-500 text-white',
  ];

  return (
    <div className="space-y-6">
      {/* ================= ROW 1: 4 CLEAN KPI CARDS WITH PROGRESS BARS ================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {kpiCards.map((card) => (
          <div
            key={card.title}
            className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-2xs flex flex-col justify-between radix-card-hover"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[13px] font-medium text-slate-600 truncate">
                {card.title}
              </span>
              <span className="px-2 py-0.5 rounded bg-teal-50 text-teal-700 text-[10px] font-semibold whitespace-nowrap flex-shrink-0">
                {card.period}
              </span>
            </div>

            <div className="mt-4 flex items-baseline justify-between gap-2">
              <span className="text-2xl font-semibold text-slate-900 font-mono tabular-nums tracking-tight">
                <AnimatedKpiValue
                  targetNum={card.num}
                  decimals={card.decimals}
                  suffix={card.suffix}
                  useDotThousands={card.useDotThousands}
                />
              </span>
              <span className="text-[11px] font-medium text-slate-500 whitespace-nowrap">
                {card.subNote}
              </span>
            </div>

            <div className="mt-4 h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className={`h-full rounded-full ${card.barColor}`}
                style={{ width: `${card.progress}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* ================= ROW 2: SMOOTH DUAL-CURVE CHART + CONCENTRIC RADIAL ARCS ================= */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left Card (8 Cols): Smooth Dual Spline Chart */}
        <div className="xl:col-span-8 bg-white rounded-xl border border-slate-200/80 p-5 sm:p-6 shadow-2xs flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-[15px] font-semibold text-slate-900">
                Sản lượng Yêu cầu &amp; Điều phối Tự động
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Đối soát toàn mạng lưới TP. Đà Nẵng năm 2026
              </p>
            </div>

            <div className="flex items-center gap-4">
              <div className="hidden sm:flex items-center gap-4 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-0.5 bg-rose-500 rounded-full inline-block" />
                  <span>Tổng yêu cầu</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-0.5 border-t-2 border-dashed border-sky-500 inline-block" />
                  <span>Ghép tự động</span>
                </span>
              </div>

              <div className="inline-flex rounded-lg bg-slate-100 p-0.5 text-[11px] font-medium">
                <button
                  type="button"
                  onClick={() => {
                    setChartPeriod('12m');
                    setHoveredMonthIdx(null);
                  }}
                  className={`px-2.5 py-1 rounded-md transition-colors ${
                    chartPeriod === '12m'
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  12 tháng
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setChartPeriod('6m');
                    setHoveredMonthIdx(null);
                  }}
                  className={`px-2.5 py-1 rounded-md transition-colors ${
                    chartPeriod === '6m'
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  6 tháng
                </button>
              </div>
            </div>
          </div>

          {/* Responsive SVG Smooth Spline Chart */}
          <div className="relative w-full overflow-x-auto">
            <svg
              viewBox={`0 0 ${chartGeom.width} ${chartGeom.height}`}
              className="w-full min-w-[520px] h-auto select-none"
              onMouseLeave={() => setHoveredMonthIdx(null)}
            >
              <defs>
                <linearGradient id="radixRoseFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#F43F5E" stopOpacity="0.08" />
                  <stop offset="100%" stopColor="#F43F5E" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Horizontal Grid Lines & Y-Axis Ticks */}
              {chartGeom.yTicks.map((val) => {
                const y =
                  chartGeom.padTop +
                  chartGeom.plotH -
                  (val / chartGeom.maxY) * chartGeom.plotH;
                return (
                  <g key={val}>
                    <line
                      x1={chartGeom.padLeft}
                      y1={y}
                      x2={chartGeom.width - chartGeom.padRight}
                      y2={y}
                      stroke="#F1F5F9"
                      strokeWidth="1"
                    />
                    <text
                      x={chartGeom.padLeft - 10}
                      y={y + 4}
                      textAnchor="end"
                      className="fill-slate-400 font-mono text-[10px]"
                    >
                      {Math.round(val)}
                    </text>
                  </g>
                );
              })}

              {/* Soft Area Fill under Primary Curve */}
              {chartGeom.areaPath && (
                <path d={chartGeom.areaPath} fill="url(#radixRoseFill)" />
              )}

              {/* Secondary Curve (Dashed Sky-Cyan) */}
              <path
                d={chartGeom.matchPath}
                fill="none"
                stroke="#0EA5E9"
                strokeWidth="2"
                strokeDasharray="4 4"
                strokeLinecap="round"
              />

              {/* Primary Curve (Solid Coral-Rose with smooth stroke draw) */}
              <path
                key={chartPeriod}
                d={chartGeom.reqPath}
                pathLength="1"
                fill="none"
                stroke="#E11D48"
                strokeWidth="2.2"
                strokeLinecap="round"
                className="radix-chart-line-draw"
              />

              {/* Hover Guide & Interactive Columns */}
              {chartGeom.reqPts.map((pt, idx) => {
                const matchPt = chartGeom.matchPts[idx];
                const isHovered = hoveredMonthIdx === idx;
                const colWidth =
                  chartGeom.plotW / Math.max(1, visibleSeries.length);

                return (
                  <g key={pt.data.month}>
                    {/* X-Axis Month Label */}
                    <text
                      x={pt.x}
                      y={chartGeom.height - 10}
                      textAnchor="middle"
                      className={`font-mono text-[11px] transition-colors ${
                        isHovered ? 'fill-slate-900 font-semibold' : 'fill-slate-400'
                      }`}
                    >
                      {pt.data.month}
                    </text>

                    {/* Active Vertical Hairline & Dots */}
                    {isHovered && (
                      <>
                        <line
                          x1={pt.x}
                          y1={chartGeom.padTop}
                          x2={pt.x}
                          y2={chartGeom.padTop + chartGeom.plotH}
                          stroke="#CBD5E1"
                          strokeDasharray="3 3"
                          strokeWidth="1"
                        />
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r="4.5"
                          fill="#FFFFFF"
                          stroke="#E11D48"
                          strokeWidth="2.5"
                        />
                        <circle
                          cx={matchPt.x}
                          cy={matchPt.y}
                          r="4.5"
                          fill="#FFFFFF"
                          stroke="#0EA5E9"
                          strokeWidth="2.5"
                        />
                      </>
                    )}

                    {/* Invisible Hover Hit Target */}
                    <rect
                      x={pt.x - colWidth / 2}
                      y={chartGeom.padTop}
                      width={colWidth}
                      height={chartGeom.plotH}
                      fill="transparent"
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredMonthIdx(idx)}
                    />
                  </g>
                );
              })}
            </svg>

            {/* Floating Hover Readout Pill */}
            {hoveredMonthIdx !== null && visibleSeries[hoveredMonthIdx] && (
              <div className="mt-2 px-3.5 py-2 rounded-lg bg-slate-900 text-white text-xs flex flex-wrap items-center justify-between gap-3">
                <span className="font-semibold">
                  Tháng {visibleSeries[hoveredMonthIdx].month.replace('T', '')}/2026
                </span>
                <div className="flex items-center gap-4 font-mono text-[11px]">
                  <span className="text-rose-300">
                    Yêu cầu: {visibleSeries[hoveredMonthIdx].requests} đơn
                  </span>
                  <span className="text-sky-300">
                    Ghép tự động: {visibleSeries[hoveredMonthIdx].autoMatched} đơn
                  </span>
                  <span className="text-emerald-300">
                    GMV: {visibleSeries[hoveredMonthIdx].revenueTr} tr ₫
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Card (4 Cols): Concentric Radial Arc Rings */}
        <div className="xl:col-span-4 bg-white rounded-xl border border-slate-200/80 p-5 sm:p-6 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-[15px] font-semibold text-slate-900">
                Tỷ trọng Trạng thái Đơn hàng
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Phân bổ trực tiếp từ PostgreSQL
              </p>
            </div>
            <Link
              to="/admin/algorithm"
              title="Cấu hình thuật toán ghép cặp"
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <MoreHorizontal className="w-4 h-4" />
            </Link>
          </div>

          {/* Concentric SVG Arcs */}
          <div className="my-3 flex items-center justify-center">
            <svg viewBox="0 0 220 220" className="w-52 h-52">
              {radialChannels.map((ring) => {
                const circumference = 2 * Math.PI * ring.radius;
                const dashLen = circumference * ring.sweepPct;
                return (
                  <g key={ring.label}>
                    {/* Subtle Track Circle */}
                    <circle
                      cx="110"
                      cy="110"
                      r={ring.radius}
                      fill="none"
                      stroke="#F1F5F9"
                      strokeWidth="10"
                    />
                    {/* Foreground Rounded Arc */}
                    <circle
                      cx="110"
                      cy="110"
                      r={ring.radius}
                      fill="none"
                      stroke={ring.color}
                      strokeWidth="10"
                      strokeLinecap="round"
                      strokeDasharray={`${dashLen.toFixed(1)} ${circumference.toFixed(1)}`}
                      transform={`rotate(${ring.startDeg} 110 110)`}
                    />
                  </g>
                );
              })}

              {/* Center Metric */}
              <text
                x="110"
                y="106"
                textAnchor="middle"
                className="fill-slate-900 font-mono text-lg font-semibold"
              >
                {liveMetrics.total}
              </text>
              <text
                x="110"
                y="123"
                textAnchor="middle"
                className="fill-slate-400 text-[10px]"
              >
                tổng đơn thật
              </text>
            </svg>
          </div>

          {/* Legend Dots (Xeloro Bottom Row) */}
          <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-slate-600">
            {radialChannels.map((ring) => (
              <div key={ring.label} className="inline-flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                  style={{ backgroundColor: ring.color }}
                />
                <span>{ring.label}</span>
                <span className="font-mono text-[11px] font-semibold text-slate-800">
                  {ring.share}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ================= ROW 3: TWO SIDE-BY-SIDE DATA TABLES (SERVICES & TOP WORKERS) ================= */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left Table (6 Cols): Service Dispatch Overview */}
        <div className="xl:col-span-6 bg-white rounded-xl border border-slate-200/80 p-5 sm:p-6 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="text-[15px] font-semibold text-slate-900">
              Danh mục Dịch vụ &amp; Trạng thái Trạm thợ
            </h2>
            <Link
              to="/admin/users-services?tab=categories"
              className="text-xs font-medium text-sky-600 hover:text-sky-700 underline underline-offset-2"
            >
              Xem tất cả
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-semibold text-slate-500 whitespace-nowrap">
                  <th className="py-2.5 pr-1.5">Hạng mục dịch vụ</th>
                  <th className="py-2.5 px-1.5">Nhóm</th>
                  <th className="py-2.5 px-1.5">Khung giá</th>
                  <th className="py-2.5 pl-1.5 text-right">Trạng thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {categories.slice(0, 5).map((cat) => {
                  const workersInCat = approvedTechs.filter((t) =>
                    t.categoryCodes?.includes(cat.code)
                  );
                  const onlineCount = workersInCat.filter(
                    (t) => t.isAvailable
                  ).length;
                  const isReady = onlineCount > 0;

                  return (
                    <tr
                      key={cat.id}
                      className="hover:bg-slate-50/70 transition-colors"
                    >
                      <td className="py-3 pr-1.5">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200/70 flex items-center justify-center flex-shrink-0">
                            {getCategoryIcon(cat.code)}
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium text-slate-900 truncate max-w-[138px]">
                              {cat.name}
                            </p>
                            <p className="text-[10px] font-mono text-slate-400">
                              {cat.code.toUpperCase()}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-1.5 text-slate-600 whitespace-nowrap">
                        {getCategoryGroupLabel(cat.code)}
                      </td>
                      <td className="py-3 px-1.5 font-mono text-slate-800 tabular-nums whitespace-nowrap">
                        {Math.round(cat.minPrice / 1000)}k–
                        {Math.round(cat.maxPrice / 1000)}k
                      </td>
                      <td className="py-3 pl-1.5 text-right whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                          <span
                            className={`w-2 h-2 rounded-full ${
                              isReady ? 'bg-emerald-500' : 'bg-amber-400'
                            }`}
                          />
                          <span>
                            {isReady ? `${onlineCount} thợ rảnh` : 'Kín lịch'}
                          </span>
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Table (6 Cols): Top Technicians Leaderboard */}
        <div className="xl:col-span-6 bg-white rounded-xl border border-slate-200/80 p-5 sm:p-6 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="text-[15px] font-semibold text-slate-900">
              Bảng xếp hạng Kỹ thuật viên tiêu biểu
            </h2>
            <Link
              to="/admin/approvals"
              className="text-xs font-medium text-sky-600 hover:text-sky-700 underline underline-offset-2"
            >
              Xem tất cả
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-semibold text-slate-500 whitespace-nowrap">
                  <th className="py-2.5 pr-1.5">Trạm khu vực</th>
                  <th className="py-2.5 px-1.5">Kỹ thuật viên</th>
                  <th className="py-2.5 px-1.5 text-right">Đơn xong</th>
                  <th className="py-2.5 px-1.5 text-right">Doanh thu</th>
                  <th className="py-2.5 pl-1.5 text-right">Tỷ lệ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {topTechnicians.map((tech, idx) => {
                  const primaryArea = tech.operatingAreas?.[0] || 'Hải Châu';
                  const estRevenueMillion = (
                    ((tech.completedJobs ?? 0) * 285000) /
                    1_000_000
                  ).toFixed(1);
                  const initials = tech.fullName
                    .split(' ')
                    .slice(-2)
                    .map((w) => w[0])
                    .join('')
                    .toUpperCase();

                  return (
                    <tr
                      key={tech.id}
                      className="hover:bg-slate-50/70 transition-colors"
                    >
                      <td className="py-3 pr-1.5">
                        <div className="flex items-center gap-2.5">
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0 ${
                              stationBadgeTones[idx % stationBadgeTones.length]
                            }`}
                          >
                            {initials}
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium text-slate-900 truncate max-w-[115px]">
                              {primaryArea}
                            </p>
                            <p className="text-[10px] text-slate-400 truncate max-w-[115px]">
                              {tech.specialty}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-1.5">
                        <p className="font-medium text-slate-900 truncate max-w-[125px]">
                          {tech.fullName}
                        </p>
                        <p className="text-[10px] font-mono text-slate-400 whitespace-nowrap">
                          {tech.phone}
                        </p>
                      </td>
                      <td className="py-3 px-1.5 text-right font-mono text-slate-700 tabular-nums whitespace-nowrap">
                        {tech.completedJobs}
                      </td>
                      <td className="py-3 px-1.5 text-right font-mono font-medium text-slate-900 tabular-nums whitespace-nowrap">
                        {estRevenueMillion.replace('.', ',')} tr
                      </td>
                      <td className="py-3 pl-1.5 text-right font-mono text-emerald-600 font-semibold tabular-nums whitespace-nowrap">
                        {tech.acceptanceRate}%
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* ================= ROW 4: ACTIONABLE ADMIN QUEUES (APPROVALS, DISPUTES & MCDM) ================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Pending Worker Approvals */}
        <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200/80 p-5 shadow-2xs space-y-3.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              <h3 className="text-sm font-semibold text-slate-900">
                Hồ sơ thợ chờ xét duyệt ({pendingTechs.length})
              </h3>
            </div>
            <Link
              to="/admin/approvals"
              className="text-xs font-medium text-blue-600 hover:text-blue-700 inline-flex items-center gap-0.5"
            >
              <span>Chi tiết</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {pendingTechs.length === 0 ? (
            <p className="text-xs text-slate-400 py-4 text-center">
              Tất cả hồ sơ kỹ thuật viên đã được phê duyệt
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {pendingTechs.slice(0, 3).map((tech) => (
                <div
                  key={tech.id}
                  className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={resolveAvatarSrc(tech.avatar)}
                      alt={tech.fullName}
                      className="w-9 h-9 rounded-full object-cover border border-slate-200 bg-slate-50 flex-shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-900 truncate">
                        {tech.fullName}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">
                        {tech.specialty} · {tech.experienceYears} năm KN
                      </p>
                    </div>
                  </div>
                  <Link
                    to="/admin/approvals"
                    className="px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-medium inline-flex items-center gap-1 flex-shrink-0 transition-colors"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Thẩm định</span>
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Open Disputes */}
        <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200/80 p-5 shadow-2xs space-y-3.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-rose-500" />
              <h3 className="text-sm font-semibold text-slate-900">
                Khiếu nại cần xử lý ({openDisputes.length})
              </h3>
            </div>
            <Link
              to="/admin/disputes"
              className="text-xs font-medium text-blue-600 hover:text-blue-700 inline-flex items-center gap-0.5"
            >
              <span>Giải quyết</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {openDisputes.length === 0 ? (
            <p className="text-xs text-slate-400 py-4 text-center">
              Không có tranh chấp tồn đọng
            </p>
          ) : (
            <div className="space-y-2.5">
              {openDisputes.slice(0, 2).map((dsp) => (
                <div
                  key={dsp.id}
                  className="p-3 rounded-lg bg-slate-50 border border-slate-200/70 space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-semibold text-rose-700">
                      #{dsp.id} · {dsp.orderId}
                    </span>
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                  </div>
                  <p className="text-xs font-medium text-slate-800 truncate">
                    {dsp.issueType}
                  </p>
                  <p className="text-[11px] text-slate-500 truncate">
                    Khách {dsp.customerName} · Thợ {dsp.technicianName}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* MCDM Weight Shortcut Card */}
        <div className="lg:col-span-3 bg-white rounded-xl border border-slate-200/80 p-5 shadow-2xs flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <Sliders className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-semibold text-slate-900">
              Cấu hình Trọng số MCDM
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Tinh chỉnh bộ tham số cự ly (w₁), uy tín (w₂), tỷ lệ nhận việc (w₃) và độ rảnh (w₄) cho từng hạng mục sửa chữa.
            </p>
          </div>
          <Link
            to="/admin/algorithm"
            className="w-full py-2 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium text-center transition-colors"
          >
            Mở bảng cấu hình w₁..w₄
          </Link>
        </div>
      </div>
    </div>
  );
};
