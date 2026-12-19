import { useEffect, useRef, useState } from 'react';
import { reverseGeocodeCoords, DANANG_BOUNDS } from '../../utils/daNangGeo';
import { MapPin, Move } from 'lucide-react';

export const CompactMapPicker = ({
  lat = DANANG_BOUNDS.centerLat,
  lng = DANANG_BOUNDS.centerLng,
  onPickLocation,
  heightClass = 'h-52',
  label = 'Chạm lên bản đồ hoặc kéo thả ghim xanh để chọn chính xác vị trí nhà'
}) => {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerRef = useRef(null);
  const onPickRef = useRef(onPickLocation);
  const [isUpdatingAddr, setIsUpdatingAddr] = useState(false);

  useEffect(() => {
    onPickRef.current = onPickLocation;
  }, [onPickLocation]);

  useEffect(() => {
    const L = window.L;
    if (!L || !mapContainerRef.current || mapInstanceRef.current) return;

    const initLat = Number(lat) || DANANG_BOUNDS.centerLat;
    const initLng = Number(lng) || DANANG_BOUNDS.centerLng;

    const map = L.map(mapContainerRef.current, {
      center: [initLat, initLng],
      zoom: 15,
      zoomControl: true,
      attributionControl: false
    });

    L.tileLayer('https://{s}.google.com/vt/lyrs=m&hl=vi&x={x}&y={y}&z={z}', {
      maxZoom: 20,
      subdomains: ['mt0', 'mt1', 'mt2', 'mt3']
    }).addTo(map);

    const pinIcon = L.divIcon({
      className: 'radix-compact-pin',
      html: `
        <div style="position:relative;width:34px;height:34px;display:flex;align-items:center;justify-content:center;">
          <span style="position:absolute;inset:2px;border-radius:9999px;background:rgba(29,78,216,0.22);"></span>
          <div style="position:relative;width:24px;height:24px;border-radius:9999px;background:#1D4ED8;border:3px solid #FFFFFF;box-shadow:0 4px 10px rgba(15,23,42,0.35);"></div>
        </div>
      `,
      iconSize: [34, 34],
      iconAnchor: [17, 17]
    });

    const marker = L.marker([initLat, initLng], {
      draggable: true,
      icon: pinIcon
    }).addTo(map);

    const emitPickedCoords = async (pickedLat, pickedLng) => {
      setIsUpdatingAddr(true);
      const addr = await reverseGeocodeCoords(pickedLat, pickedLng);
      setIsUpdatingAddr(false);
      onPickRef.current?.({
        lat: Number(pickedLat.toFixed(6)),
        lng: Number(pickedLng.toFixed(6)),
        fullAddress: addr
      });
    };

    marker.on('dragend', () => {
      const pos = marker.getLatLng();
      emitPickedCoords(pos.lat, pos.lng);
    });

    map.on('click', (e) => {
      marker.setLatLng(e.latlng);
      emitPickedCoords(e.latlng.lat, e.latlng.lng);
    });

    // Đảm bảo kích thước khung bản đồ chuẩn khi nằm trong Modal hoặc Tab
    setTimeout(() => map.invalidateSize(), 180);

    mapInstanceRef.current = map;
    markerRef.current = marker;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      markerRef.current = null;
    };
  }, []);

  // Bay mượt tới tọa độ mới khi người dùng chọn địa chỉ từ ô Autocomplete
  useEffect(() => {
    const map = mapInstanceRef.current;
    const marker = markerRef.current;
    if (!map || !marker || !lat || !lng) return;

    const nextLat = Number(lat);
    const nextLng = Number(lng);
    const cur = marker.getLatLng();
    const diff = Math.abs(cur.lat - nextLat) + Math.abs(cur.lng - nextLng);
    if (diff > 0.00005) {
      marker.setLatLng([nextLat, nextLng]);
      map.flyTo([nextLat, nextLng], Math.max(map.getZoom(), 15), {
        duration: 0.7
      });
    }
  }, [lat, lng]);

  return (
    <div className="rounded-2xl border border-slate-200 overflow-hidden bg-slate-100 shadow-2xs">
      <div className="relative">
        <div ref={mapContainerRef} className={`w-full ${heightClass} z-0`} />

        <div className="absolute bottom-2.5 left-2.5 right-2.5 pointer-events-none flex items-center justify-between gap-2 z-[400]">
          <span className="px-2.5 py-1 rounded-lg bg-white/95 backdrop-blur-xs border border-slate-200 shadow-xs text-[11px] font-medium text-slate-700 flex items-center gap-1.5">
            <Move className="w-3 h-3 text-blue-600 flex-shrink-0" />
            <span className="truncate">
              {isUpdatingAddr ? 'Đang lấy tên đường tại điểm ghim...' : label}
            </span>
          </span>

          <span className="hidden sm:inline-flex px-2 py-1 rounded-lg bg-slate-900/85 text-white font-mono text-[10px] items-center gap-1">
            <MapPin className="w-3 h-3 text-teal-400" />
            {Number(lat).toFixed(4)}, {Number(lng).toFixed(4)}
          </span>
        </div>
      </div>
    </div>
  );
};
