import { useState, useMemo } from 'react';
import {
  resolveDaNangCoords,
  resolveTechnicianCoords
} from '../../services/mockApi';
import { MapPin, Navigation, Star, ChevronRight, Radar } from 'lucide-react';

// Khung chiếu tọa độ địa lý trung tâm TP. Đà Nẵng -> SVG (720 x 340)
const BOUNDS = {
  minLng: 108.125,
  maxLng: 108.268,
  minLat: 16.005,
  maxLat: 16.098,
  w: 720,
  h: 340,
};

const projectLatLng = (lat, lng) => {
  const clampedLng = Math.max(BOUNDS.minLng, Math.min(BOUNDS.maxLng, lng));
  const clampedLat = Math.max(BOUNDS.minLat, Math.min(BOUNDS.maxLat, lat));
  const x =
    ((clampedLng - BOUNDS.minLng) / (BOUNDS.maxLng - BOUNDS.minLng)) *
    (BOUNDS.w - 64) +
    32;
  const y =
    (1 - (clampedLat - BOUNDS.minLat) / (BOUNDS.maxLat - BOUNDS.minLat)) *
      (BOUNDS.h - 56) +
    28;
  return { x, y };
};

const DISTRICT_ANCHORS = [
  {
    name: 'Liên Chiểu',
    lat: 16.068,
    lng: 108.152,
    sampleAddr: 'Đường Tôn Đức Thắng, Quận Liên Chiểu, TP. Đà Nẵng',
  },
  {
    name: 'Thanh Khê',
    lat: 16.066,
    lng: 108.188,
    sampleAddr: 'Đường Điện Biên Phủ, Quận Thanh Khê, TP. Đà Nẵng',
  },
  {
    name: 'Hải Châu',
    lat: 16.0544,
    lng: 108.2022,
    sampleAddr: 'Đường Nguyễn Văn Linh, Quận Hải Châu, TP. Đà Nẵng',
  },
  {
    name: 'Sơn Trà',
    lat: 16.077,
    lng: 108.235,
    sampleAddr: 'Đường Phạm Văn Đồng, Quận Sơn Trà, TP. Đà Nẵng',
  },
  {
    name: 'Cẩm Lệ',
    lat: 16.02,
    lng: 108.208,
    sampleAddr: 'Đường Cách Mạng Tháng 8, Quận Cẩm Lệ, TP. Đà Nẵng',
  },
  {
    name: 'Ngũ Hành Sơn',
    lat: 16.036,
    lng: 108.243,
    sampleAddr: 'Đường Lê Văn Hiến, Quận Ngũ Hành Sơn, TP. Đà Nẵng',
  },
];

export const DaNangDispatchMap = ({
  customerAddress,
  onChangeAddress,
  matchedTechnicians = [],
  onSelectTechnician
}) => {
  const [activePinId, setActivePinId] = useState(null);

  const custCoords = useMemo(
    () => resolveDaNangCoords(customerAddress),
    [customerAddress]
  );
  const custPt = useMemo(
    () => projectLatLng(custCoords.lat, custCoords.lng),
    [custCoords]
  );

  const techPins = useMemo(() => {
    return matchedTechnicians.slice(0, 6).map((tech, idx) => {
      const coords = resolveTechnicianCoords(tech);
      // Offset nhẹ vài pixel nếu nhiều thợ trùng tâm quận để không đè lên nhau
      const basePt = projectLatLng(coords.lat, coords.lng);
      const offsetAngle = idx * 1.15;
      const offsetR = idx === 0 ? 0 : 12;
      return {
        tech,
        isBest: idx === 0,
        coords,
        x: basePt.x + Math.cos(offsetAngle) * offsetR,
        y: basePt.y + Math.sin(offsetAngle) * offsetR,
      };
    });
  }, [matchedTechnicians]);

  const focusedPin =
    techPins.find((p) => p.tech.id === activePinId) || techPins[0] || null;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
      {/* Top Bar */}
      <div className="px-5 py-3.5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Radar className="w-4 h-4 text-teal-600" />
          <h3 className="text-sm font-bold text-slate-900">
            Bản đồ Tọa độ Không gian (PostGIS · Bán kính 15 km Đà Nẵng)
          </h3>
        </div>
        <span className="text-[11px] font-mono text-slate-500">
          Tâm khách: {custCoords.lat.toFixed(4)}°N, {custCoords.lng.toFixed(4)}°E · Bấm tên quận để đổi vị trí
        </span>
      </div>

      {/* Interactive Cartographic Canvas */}
      <div className="relative bg-[#EFF6FA] w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${BOUNDS.w} ${BOUNDS.h}`}
          className="w-full min-w-[500px] h-auto block select-none"
        >
          {/* Landmass Polygon of Da Nang Coastline & Han River */}
          <path
            d="M 0,48 L 150,42 C 215,58 265,62 325,52 L 395,28 C 445,16 505,18 545,42 C 562,58 552,92 542,126 L 598,248 L 625,340 L 0,340 Z"
            fill="#F8FAFC"
            stroke="#CBD5E1"
            strokeWidth="1.2"
          />

          {/* Han River Ribbon */}
          <path
            d="M 382,340 C 388,265 404,205 415,148 C 422,108 420,68 402,32"
            fill="none"
            stroke="#BAE6FD"
            strokeWidth="14"
            strokeLinecap="round"
          />

          {/* Subtle Coordinate Grid */}
          {[90, 170, 250].map((gy) => (
            <line
              key={gy}
              x1="0"
              y1={gy}
              x2={BOUNDS.w}
              y2={gy}
              stroke="#E2E8F0"
              strokeDasharray="3 4"
              strokeWidth="1"
            />
          ))}
          {[160, 320, 480, 620].map((gx) => (
            <line
              key={gx}
              x1={gx}
              y1="0"
              x2={gx}
              y2={BOUNDS.h}
              stroke="#E2E8F0"
              strokeDasharray="3 4"
              strokeWidth="1"
            />
          ))}

          {/* Sea Label */}
          <text
            x="638"
            y="88"
            textAnchor="middle"
            className="fill-sky-500/70 text-[10px] font-semibold tracking-wider"
          >
            BIỂN ĐÀ NẴNG
          </text>
          <text
            x="435"
            y="196"
            className="fill-sky-600/70 text-[9px] font-medium"
          >
            Sông Hàn
          </text>

          {/* Clickable District Labels */}
          {DISTRICT_ANCHORS.map((d) => {
            const pt = projectLatLng(d.lat, d.lng);
            const isCurrentDistrict = customerAddress
              .toLowerCase()
              .includes(d.name.toLowerCase());
            return (
              <g
                key={d.name}
                onClick={() => onChangeAddress?.(d.sampleAddr)}
                className="cursor-pointer group"
              >
                <rect
                  x={pt.x - 42}
                  y={pt.y + 14}
                  width="84"
                  height="18"
                  rx="6"
                  fill={isCurrentDistrict ? '#DBEAFE' : '#FFFFFF'}
                  fillOpacity="0.9"
                  stroke={isCurrentDistrict ? '#2563EB' : '#E2E8F0'}
                  strokeWidth="1"
                />
                <text
                  x={pt.x}
                  y={pt.y + 26}
                  textAnchor="middle"
                  className={`text-[10px] font-semibold ${
                    isCurrentDistrict ? 'fill-blue-800' : 'fill-slate-500'
                  }`}
                >
                  {d.name}
                </text>
              </g>
            );
          })}

          {/* 15km Scan Radius Circle around Customer */}
          <circle
            cx={custPt.x}
            cy={custPt.y}
            r="118"
            fill="#0D9488"
            fillOpacity="0.05"
            stroke="#0D9488"
            strokeOpacity="0.35"
            strokeDasharray="5 5"
            strokeWidth="1.2"
          />

          {/* Route Line from Customer to Focused / #1 Technician */}
          {focusedPin && (
            <line
              x1={custPt.x}
              y1={custPt.y}
              x2={focusedPin.x}
              y2={focusedPin.y}
              stroke="#2563EB"
              strokeWidth="2"
              strokeDasharray="5 4"
            />
          )}

          {/* Technician Pins */}
          {techPins.map((pin) => {
            const isSelected = focusedPin?.tech.id === pin.tech.id;
            return (
              <g
                key={pin.tech.id}
                onClick={() => setActivePinId(pin.tech.id)}
                className="cursor-pointer"
              >
                <circle
                  cx={pin.x}
                  cy={pin.y}
                  r={isSelected ? 15 : 12}
                  fill={pin.isBest ? '#0D9488' : '#2563EB'}
                  stroke="#FFFFFF"
                  strokeWidth="2.5"
                />
                <text
                  x={pin.x}
                  y={pin.y + 3.5}
                  textAnchor="middle"
                  className="fill-white font-mono text-[9px] font-bold"
                >
                  {Math.round(pin.tech.matchingScore)}
                </text>
                {pin.tech.isAvailable && (
                  <circle
                    cx={pin.x + 10}
                    cy={pin.y - 10}
                    r="4"
                    fill="#10B981"
                    stroke="#FFFFFF"
                    strokeWidth="1.5"
                  />
                )}
              </g>
            );
          })}

          {/* Customer Center Marker */}
          <g>
            <circle
              cx={custPt.x}
              cy={custPt.y}
              r="16"
              fill="#E11D48"
              fillOpacity="0.16"
            />
            <circle
              cx={custPt.x}
              cy={custPt.y}
              r="8"
              fill="#E11D48"
              stroke="#FFFFFF"
              strokeWidth="2.5"
            />
            <text
              x={custPt.x}
              y={custPt.y - 13}
              textAnchor="middle"
              className="fill-rose-700 text-[10px] font-bold"
            >
              Vị trí của bạn
            </text>
          </g>
        </svg>
      </div>

      {/* Selected Pin Quick Bar */}
      {focusedPin && (
        <div className="px-5 py-3 bg-slate-50 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={focusedPin.tech.avatar}
              alt={focusedPin.tech.fullName}
              className="w-9 h-9 rounded-xl object-cover border border-slate-200 flex-shrink-0"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900 truncate">
                  {focusedPin.tech.fullName}
                </span>
                {focusedPin.isBest && (
                  <span className="px-2 py-0.5 rounded bg-teal-600 text-white text-[10px] font-semibold">
                    Đề xuất #1
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 text-[11px] text-slate-500">
                <span className="inline-flex items-center gap-1 font-mono text-blue-700 font-semibold">
                  <Navigation className="w-3 h-3" />
                  {focusedPin.tech.distanceKm} km
                </span>
                <span>·</span>
                <span className="inline-flex items-center gap-0.5">
                  <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                  {focusedPin.tech.rating}
                </span>
                <span>·</span>
                <span className="font-mono font-semibold text-teal-700">
                  Điểm MCDM: {focusedPin.tech.matchingScore}/100
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onSelectTechnician?.(focusedPin.tech)}
            className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs inline-flex items-center gap-1 transition-colors flex-shrink-0"
          >
            <span>Đặt lịch thợ này</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
};
