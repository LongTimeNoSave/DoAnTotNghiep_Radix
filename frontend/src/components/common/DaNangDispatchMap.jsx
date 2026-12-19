import { useState, useEffect, useMemo, useRef } from 'react';
import {
  resolveDaNangCoords,
  resolveTechnicianCoords
} from '../../services/mockApi';
import {
  reverseGeocodeCoords,
  fetchDrivingRoute
} from '../../utils/daNangGeo';
import { resolveAvatarSrc } from '../../utils/avatarUtils';
import {
  MapPin,
  Navigation,
  Star,
  ChevronRight,
  Radar,
  Car
} from 'lucide-react';

const DISTRICT_ANCHORS = [
  {
    name: 'Hải Châu',
    lat: 16.0604,
    lng: 108.2158,
    sampleAddr: 'Đường Nguyễn Văn Linh, Phường Nam Dương, Quận Hải Châu, TP. Đà Nẵng',
  },
  {
    name: 'Thanh Khê',
    lat: 16.0658,
    lng: 108.1915,
    sampleAddr: 'Đường Điện Biên Phủ, Phường Chính Gián, Quận Thanh Khê, TP. Đà Nẵng',
  },
  {
    name: 'Sơn Trà',
    lat: 16.0712,
    lng: 108.2385,
    sampleAddr: 'Đường Phạm Văn Đồng, Phường An Hải Bắc, Quận Sơn Trà, TP. Đà Nẵng',
  },
  {
    name: 'Ngũ Hành Sơn',
    lat: 16.0462,
    lng: 108.2408,
    sampleAddr: 'Đường Ngũ Hành Sơn, Phường Mỹ An, Quận Ngũ Hành Sơn, TP. Đà Nẵng',
  },
  {
    name: 'Liên Chiểu',
    lat: 16.0685,
    lng: 108.1585,
    sampleAddr: 'Đường Tôn Đức Thắng, Phường Hòa Minh, Quận Liên Chiểu, TP. Đà Nẵng',
  },
  {
    name: 'Cẩm Lệ',
    lat: 16.0245,
    lng: 108.2108,
    sampleAddr: 'Đường Cách Mạng Tháng 8, Phường Khuê Trung, Quận Cẩm Lệ, TP. Đà Nẵng',
  },
];

export const DaNangDispatchMap = ({
  customerAddress,
  customerCoords,
  onChangeLocation,
  onChangeAddress,
  matchedTechnicians = [],
  onSelectTechnician
}) => {
  const mapElRef = useRef(null);
  const mapRef = useRef(null);
  const custMarkerRef = useRef(null);
  const radiusCircleRef = useRef(null);
  const techLayerRef = useRef(null);
  const routeLineRef = useRef(null);

  const [selectedTechId, setSelectedTechId] = useState(null);
  const [routeInfo, setRouteInfo] = useState(null);
  const [isReverseLoading, setIsReverseLoading] = useState(false);

  const resolvedCustCoords = useMemo(() => {
    if (customerCoords?.lat && customerCoords?.lng) {
      return {
        lat: Number(customerCoords.lat),
        lng: Number(customerCoords.lng)
      };
    }
    return resolveDaNangCoords(customerAddress);
  }, [customerCoords?.lat, customerCoords?.lng, customerAddress]);

  const techPins = useMemo(
    () =>
      matchedTechnicians.slice(0, 6).map((tech, idx) => {
        const coords = resolveTechnicianCoords(tech);
        return {
          ...tech,
          rank: idx + 1,
          lat: coords.lat,
          lng: coords.lng
        };
      }),
    [matchedTechnicians]
  );

  // Mặc định chọn thợ hạng #1 để hiển thị ngay đường xe chạy thực tế tới nhà khách
  const activeTech = useMemo(() => {
    if (techPins.length === 0) return null;
    return techPins.find((t) => t.id === selectedTechId) || techPins[0];
  }, [techPins, selectedTechId]);

  const emitLocationUpdate = (fullAddress, lat, lng) => {
    if (onChangeLocation) {
      onChangeLocation({ fullAddress, lat, lng });
    } else if (onChangeAddress) {
      onChangeAddress(fullAddress);
    }
  };

  // 1. Khởi tạo Bản đồ đường phố thực tế Leaflet + OpenStreetMap
  useEffect(() => {
    const L = window.L;
    if (!L || !mapElRef.current || mapRef.current) return;

    const map = L.map(mapElRef.current, {
      center: [resolvedCustCoords.lat, resolvedCustCoords.lng],
      zoom: 14,
      zoomControl: true,
      attributionControl: false
    });

    L.tileLayer('https://{s}.google.com/vt/lyrs=m&hl=vi&x={x}&y={y}&z={z}', {
      maxZoom: 20,
      subdomains: ['mt0', 'mt1', 'mt2', 'mt3']
    }).addTo(map);

    const custIcon = L.divIcon({
      className: 'radix-cust-marker',
      html: `
        <div style="position:relative;width:42px;height:42px;display:flex;align-items:center;justify-content:center;">
          <span style="position:absolute;inset:0;border-radius:9999px;background:rgba(29,78,216,0.22);border:1.5px solid rgba(29,78,216,0.45);"></span>
          <div style="position:relative;width:26px;height:26px;border-radius:9999px;background:#1D4ED8;border:3px solid #FFFFFF;box-shadow:0 4px 12px rgba(29,78,216,0.45);display:flex;align-items:center;justify-content:center;color:#fff;font-size:10px;font-weight:800;">KH</div>
        </div>
      `,
      iconSize: [42, 42],
      iconAnchor: [21, 21]
    });

    const custMarker = L.marker([resolvedCustCoords.lat, resolvedCustCoords.lng], {
      draggable: true,
      icon: custIcon,
      zIndexOffset: 900
    }).addTo(map);

    const circle = L.circle([resolvedCustCoords.lat, resolvedCustCoords.lng], {
      radius: 4500,
      color: '#0D9488',
      weight: 1.5,
      dashArray: '6 6',
      fillColor: '#0D9488',
      fillOpacity: 0.05
    }).addTo(map);

    const handlePickedPoint = async (lat, lng) => {
      setIsReverseLoading(true);
      const addr = await reverseGeocodeCoords(lat, lng);
      setIsReverseLoading(false);
      emitLocationUpdate(addr, Number(lat.toFixed(6)), Number(lng.toFixed(6)));
    };

    custMarker.on('dragend', () => {
      const p = custMarker.getLatLng();
      handlePickedPoint(p.lat, p.lng);
    });

    map.on('click', (e) => {
      custMarker.setLatLng(e.latlng);
      handlePickedPoint(e.latlng.lat, e.latlng.lng);
    });

    techLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;
    custMarkerRef.current = custMarker;
    radiusCircleRef.current = circle;

    setTimeout(() => map.invalidateSize(), 150);

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // 2. Di chuyển mượt ghim Khách hàng khi chọn địa chỉ từ ô Autocomplete
  useEffect(() => {
    const map = mapRef.current;
    const custMarker = custMarkerRef.current;
    const circle = radiusCircleRef.current;
    if (!map || !custMarker || !circle) return;

    const { lat, lng } = resolvedCustCoords;
    custMarker.setLatLng([lat, lng]);
    circle.setLatLng([lat, lng]);
    map.flyTo([lat, lng], Math.max(map.getZoom(), 14), { duration: 0.75 });
  }, [resolvedCustCoords.lat, resolvedCustCoords.lng]);

  // 3. Vẽ các Ghim Kỹ thuật viên xung quanh trên bản đồ thật
  useEffect(() => {
    const L = window.L;
    const layer = techLayerRef.current;
    if (!L || !layer) return;

    layer.clearLayers();

    techPins.forEach((tech) => {
      const isSelected = activeTech?.id === tech.id;
      const bg = isSelected ? '#0D9488' : tech.isAvailable ? '#0F172A' : '#64748B';
      const ring = isSelected ? '0 0 0 4px rgba(13,148,136,0.28)' : '0 3px 8px rgba(15,23,42,0.28)';

      const icon = L.divIcon({
        className: 'radix-tech-marker',
        html: `
          <div style="display:inline-flex;align-items:center;gap:4px;padding:3px 8px;border-radius:9999px;background:${bg};color:#FFFFFF;border:2px solid #FFFFFF;box-shadow:${ring};font-family:'JetBrains Mono',monospace;font-size:11px;font-weight:700;white-space:nowrap;cursor:pointer;">
            <span>#${tech.rank}</span>
            <span style="color:#FBBF24;">★</span>
            <span>${tech.matchingScore}</span>
          </div>
        `,
        iconSize: [74, 28],
        iconAnchor: [37, 14]
      });

      const m = L.marker([tech.lat, tech.lng], {
        icon,
        zIndexOffset: isSelected ? 800 : 500
      });

      m.on('click', (ev) => {
        L.DomEvent.stopPropagation(ev);
        setSelectedTechId(tech.id);
      });

      layer.addLayer(m);
    });
  }, [techPins, activeTech?.id]);

  // 4. Tính toán & vẽ đường lộ trình xe chạy thực tế (OSRM) từ Thợ đang chọn -> Nhà khách
  useEffect(() => {
    const L = window.L;
    const map = mapRef.current;
    if (!L || !map) return;

    if (routeLineRef.current) {
      map.removeLayer(routeLineRef.current);
      routeLineRef.current = null;
    }

    if (!activeTech) {
      setRouteInfo(null);
      return;
    }

    let cancelled = false;
    const loadRoute = async () => {
      const route = await fetchDrivingRoute(
        activeTech.lat,
        activeTech.lng,
        resolvedCustCoords.lat,
        resolvedCustCoords.lng
      );
      if (cancelled || !mapRef.current) return;

      setRouteInfo(route);
      const polyline = L.polyline(route.coordinates, {
        color: '#1D4ED8',
        weight: 4.5,
        opacity: 0.9,
        lineCap: 'round',
        lineJoin: 'round',
        dashArray: route.isRealRoad ? null : '8 6'
      }).addTo(mapRef.current);

      // Hiệu ứng vẽ tia lộ trình xe chạy từ vị trí Thợ -> Nhà Khách trong 620ms
      if (route.isRealRoad) {
        const pathEl = polyline.getElement?.();
        if (pathEl && typeof pathEl.getTotalLength === 'function') {
          const totalLen = pathEl.getTotalLength();
          if (totalLen > 0) {
            pathEl.style.transition = 'none';
            pathEl.style.strokeDasharray = `${totalLen} ${totalLen}`;
            pathEl.style.strokeDashoffset = `${totalLen}`;
            pathEl.getBoundingClientRect();
            pathEl.style.transition =
              'stroke-dashoffset 620ms cubic-bezier(0.22, 1, 0.36, 1)';
            pathEl.style.strokeDashoffset = '0';
          }
        }
      }

      routeLineRef.current = polyline;
    };

    loadRoute();
    return () => {
      cancelled = true;
    };
  }, [
    activeTech?.id,
    activeTech?.lat,
    activeTech?.lng,
    resolvedCustCoords.lat,
    resolvedCustCoords.lng
  ]);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
      {/* Header Bản đồ Điều phối */}
      <div className="px-4 py-3 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2 bg-slate-50/70">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-700">
            <Radar className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
              <span>Bản đồ Đường phố &amp; Lộ trình Thợ TP. Đà Nẵng</span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-mono">
                PostGIS + OSRM Live
              </span>
            </h3>
            <p className="text-[11px] text-slate-500">
              {isReverseLoading
                ? 'Đang xác định tên đường tại vị trí bạn vừa ghim...'
                : 'Kéo thả ghim KH (xanh dương) hoặc bấm chọn thợ trên bản đồ để xem đường xe chạy'}
            </p>
          </div>
        </div>

        <span className="text-[11px] font-mono font-semibold text-slate-500">
          {resolvedCustCoords.lat.toFixed(4)}°N, {resolvedCustCoords.lng.toFixed(4)}°E
        </span>
      </div>

      {/* Vùng Bản đồ Thực tế Leaflet */}
      <div className="relative">
        <div ref={mapElRef} className="w-full h-[330px] sm:h-[360px] bg-slate-100 z-0" />

        {/* Thẻ nổi Lộ trình xe chạy từ Thợ -> Nhà khách */}
        {activeTech && (
          <div className="absolute bottom-3 left-3 right-3 bg-white/95 backdrop-blur-md border border-slate-200/90 rounded-xl p-3 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 z-[400]">
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src={resolveAvatarSrc(activeTech.avatar)}
                alt={activeTech.fullName}
                className="w-10 h-10 rounded-xl object-cover border border-slate-200 bg-slate-50 flex-shrink-0"
              />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="px-1.5 py-0.5 rounded bg-teal-600 text-white font-mono text-[10px] font-bold">
                    Hạng #{activeTech.rank}
                  </span>
                  <p className="text-xs font-bold text-slate-900 truncate">
                    {activeTech.fullName}
                  </p>
                  <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-amber-600">
                    <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                    {activeTech.rating}
                  </span>
                </div>

                <div className="flex items-center gap-2 text-[11px] text-slate-600 mt-0.5 flex-wrap">
                  <span className="inline-flex items-center gap-1 font-semibold text-blue-700">
                    <Car className="w-3.5 h-3.5" />
                    {routeInfo
                      ? `Lộ trình xe chạy: ${routeInfo.distanceKm} km · ~${routeInfo.durationMin} phút`
                      : `Cách ${activeTech.distanceKm} km`}
                  </span>
                  <span>•</span>
                  <span className="font-mono font-semibold text-teal-700">
                    Điểm ghép: {activeTech.matchingScore}/100
                  </span>
                </div>
              </div>
            </div>

            {onSelectTechnician && (
              <button
                type="button"
                onClick={() => onSelectTechnician(activeTech)}
                className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center justify-center gap-1 flex-shrink-0 transition-colors shadow-2xs"
              >
                <span>Đặt thợ này</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Thanh chọn nhanh 6 Quận trung tâm Đà Nẵng */}
      <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-100 flex items-center gap-1.5 overflow-x-auto">
        <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1 mr-1 whitespace-nowrap">
          <Navigation className="w-3 h-3 text-blue-600" />
          Di chuyển nhanh:
        </span>
        {DISTRICT_ANCHORS.map((d) => {
          const isCurrent = (customerAddress || '')
            .toLowerCase()
            .includes(d.name.toLowerCase());
          return (
            <button
              key={d.name}
              type="button"
              onClick={() => emitLocationUpdate(d.sampleAddr, d.lat, d.lng)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-colors border ${
                isCurrent
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <MapPin className="w-2.5 h-2.5 inline mr-1 -mt-0.5" />
              {d.name}
            </button>
          );
        })}
      </div>
    </div>
  );
};
