import { useState, useEffect, useRef } from 'react';
import {
  searchLocalDaNangPlaces,
  searchDaNangAddressesOnline,
  reverseGeocodeCoords,
  DANANG_BOUNDS
} from '../../utils/daNangGeo';
import { MapPin, LocateFixed, Loader2, X, Navigation } from 'lucide-react';

export const AddressAutocompleteInput = ({
  id,
  value,
  onChange,
  onSelectPlace,
  placeholder = 'Nhập số nhà, tên đường, phường, quận tại Đà Nẵng...',
  required = false,
  showGpsButton = true,
  inputClassName = ''
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef(null);
  const skipNextSearchRef = useRef(false);

  // Đóng dropdown khi click ra ngoài
  useEffect(() => {
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  // Tìm kiếm Hybrid: Tức thì (0ms) trên danh bạ Đà Nẵng + Debounce (280ms) OpenStreetMap
  useEffect(() => {
    if (!isOpen) return;
    if (skipNextSearchRef.current) {
      skipNextSearchRef.current = false;
      return;
    }

    const instant = searchLocalDaNangPlaces(value, 6);
    setSuggestions(instant);
    setActiveIndex(-1);

    const trimmed = (value || '').trim();
    if (trimmed.length < 2) {
      setIsSearching(false);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setIsSearching(true);
      const merged = await searchDaNangAddressesOnline(trimmed, controller.signal);
      if (!controller.signal.aborted) {
        setSuggestions(merged);
        setIsSearching(false);
      }
    }, 280);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [value, isOpen]);

  const handleChoose = (item) => {
    skipNextSearchRef.current = true;
    onChange?.(item.fullAddress);
    onSelectPlace?.({
      fullAddress: item.fullAddress,
      lat: item.lat,
      lng: item.lng,
      district: item.district
    });
    setIsOpen(false);
  };

  const handleKeyDown = (e) => {
    if (!isOpen || suggestions.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % suggestions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? suggestions.length - 1 : prev - 1));
    } else if (e.key === 'Enter' && activeIndex >= 0) {
      e.preventDefault();
      handleChoose(suggestions[activeIndex]);
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  const handleUseGps = () => {
    if (!navigator.geolocation) {
      const fallback = {
        fullAddress: 'Đường Bạch Đằng, Phường Hải Châu 1, Quận Hải Châu, TP. Đà Nẵng',
        lat: 16.0678,
        lng: 108.2244,
        district: 'Hải Châu'
      };
      skipNextSearchRef.current = true;
      onChange?.(fallback.fullAddress);
      onSelectPlace?.(fallback);
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        let { latitude: lat, longitude: lng } = pos.coords;
        // Nếu GPS máy tính ở tỉnh khác ngoài Đà Nẵng, giữ trong tâm Hải Châu để kiểm thử mượt
        const outOfDaNang =
          lat < DANANG_BOUNDS.minLat - 0.15 ||
          lat > DANANG_BOUNDS.maxLat + 0.15 ||
          lng < DANANG_BOUNDS.minLng - 0.15 ||
          lng > DANANG_BOUNDS.maxLng + 0.15;
        if (outOfDaNang) {
          lat = 16.0611;
          lng = 108.2225;
        }
        const addrText = await reverseGeocodeCoords(lat, lng);
        setIsLocating(false);
        skipNextSearchRef.current = true;
        onChange?.(addrText);
        onSelectPlace?.({ fullAddress: addrText, lat, lng });
        setIsOpen(false);
      },
      () => {
        setIsLocating(false);
        const fallback = {
          fullAddress: 'Đường Bạch Đằng, Phường Hải Châu 1, Quận Hải Châu, TP. Đà Nẵng',
          lat: 16.0678,
          lng: 108.2244,
          district: 'Hải Châu'
        };
        skipNextSearchRef.current = true;
        onChange?.(fallback.fullAddress);
        onSelectPlace?.(fallback);
      },
      { timeout: 4500 }
    );
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <div className="relative flex items-center">
        <MapPin className="w-4 h-4 text-blue-600 absolute left-3.5 pointer-events-none" />
        <input
          id={id}
          type="text"
          required={required}
          autoComplete="off"
          value={value}
          onFocus={() => setIsOpen(true)}
          onChange={(e) => {
            onChange?.(e.target.value);
            setIsOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className={
            inputClassName ||
            `w-full pl-9 ${
              showGpsButton ? 'pr-24' : 'pr-9'
            } py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 outline-none transition-all`
          }
        />

        <div className="absolute right-1.5 flex items-center gap-1">
          {isSearching && (
            <Loader2 className="w-3.5 h-3.5 text-blue-600 animate-spin mr-0.5" />
          )}

          {value && (
            <button
              type="button"
              onClick={() => {
                onChange?.('');
                setIsOpen(true);
              }}
              title="Xóa địa chỉ để nhập lại"
              className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}

          {showGpsButton && (
            <button
              type="button"
              onClick={handleUseGps}
              disabled={isLocating}
              title="Định vị GPS hiện tại"
              className="px-2 py-1 rounded-lg bg-teal-50 hover:bg-teal-100 border border-teal-200/80 text-teal-800 text-[11px] font-bold flex items-center gap-1 transition-colors"
            >
              {isLocating ? (
                <Loader2 className="w-3 h-3 animate-spin text-teal-600" />
              ) : (
                <LocateFixed className="w-3 h-3 text-teal-600" />
              )}
              <span>GPS</span>
            </button>
          )}
        </div>
      </div>

      {/* Dropdown Gợi ý Địa chỉ */}
      {isOpen && suggestions.length > 0 && (
        <div className="absolute left-0 right-0 mt-1.5 bg-white rounded-2xl border border-slate-200 shadow-xl z-50 overflow-hidden radix-dropdown-enter">
          <div className="px-3 py-1.5 bg-slate-50 border-b border-slate-100 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-500">
            <span>Gợi ý địa điểm tại TP. Đà Nẵng</span>
            <span className="text-teal-700">Chọn để xem bản đồ</span>
          </div>

          <ul className="max-h-64 overflow-y-auto divide-y divide-slate-100">
            {suggestions.map((item, idx) => {
              const isHighlighted = idx === activeIndex;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => handleChoose(item)}
                    className={`w-full px-3.5 py-2.5 text-left flex items-start justify-between gap-2.5 transition-colors ${
                      isHighlighted ? 'bg-blue-50' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <div className="mt-0.5 w-6 h-6 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0">
                        <Navigation className="w-3.5 h-3.5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 truncate">
                          {item.title}
                        </p>
                        <p className="text-[11px] text-slate-500 truncate mt-0.5">
                          {item.subtitle}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-md flex-shrink-0 mt-0.5 ${
                        item.source === 'osm'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {item.source === 'osm' ? 'OSM Map' : item.district}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
};
