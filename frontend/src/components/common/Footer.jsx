import { Link } from 'react-router-dom';
import { RadixLogo } from './RadixLogo';
import { ShieldCheck, MapPin, Mail, Clock } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 mt-auto">
      <div className="wrap max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-3.5">
            <RadixLogo size={36} darkText showSubtitle={false} />
            <p className="text-xs text-slate-400 leading-relaxed">
              Nền tảng điều phối kỹ thuật viên sửa chữa dân dụng tại TP. Đà Nẵng (Hải Châu, Thanh Khê, Sơn Trà, Ngũ Hành Sơn, Liên Chiểu, Cẩm Lệ).
            </p>
            <div className="flex items-center gap-2 text-xs text-teal-400 font-medium">
              <ShieldCheck className="w-4 h-4 flex-shrink-0" />
              <span>Thẩm định lý lịch &amp; bảo hành điện tử 30 ngày</span>
            </div>
          </div>

          {/* Customer links */}
          <div>
            <h4 className="text-xs font-headline font-bold text-white uppercase tracking-wider mb-3">
              Dành cho Khách hàng
            </h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <Link to="/matching" className="hover:text-white transition-colors">
                  Đăng yêu cầu &amp; Ghép thợ tự động
                </Link>
              </li>
              <li>
                <Link to="/technicians" className="hover:text-white transition-colors">
                  Tìm kiếm thợ theo tên
                </Link>
              </li>
              <li>
                <Link to="/favorites" className="hover:text-white transition-colors">
                  Danh sách thợ yêu thích
                </Link>
              </li>
              <li>
                <Link to="/my-orders" className="hover:text-white transition-colors">
                  Theo dõi tiến độ &amp; Bảo hành
                </Link>
              </li>
            </ul>
          </div>

          {/* Partner & Operations */}
          <div>
            <h4 className="text-xs font-headline font-bold text-white uppercase tracking-wider mb-3">
              Đối tác &amp; Điều hành
            </h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <Link to="/register?role=technician" className="hover:text-white transition-colors">
                  Đăng ký làm Thợ đối tác
                </Link>
              </li>
              <li>
                <Link to="/worker/dashboard" className="hover:text-white transition-colors">
                  Dashboard Kỹ thuật viên
                </Link>
              </li>
              <li>
                <Link to="/admin/dashboard" className="hover:text-white transition-colors">
                  Trung tâm Quản trị Admin
                </Link>
              </li>
              <li>
                <Link to="/admin/algorithm" className="hover:text-white transition-colors">
                  Cấu hình trọng số Matching
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-xs font-headline font-bold text-white uppercase tracking-wider mb-3">
              Trạm điều phối Đà Nẵng
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-teal-400 flex-shrink-0 mt-0.5" />
                <span>Đường Nguyễn Văn Linh, Quận Hải Châu, TP. Đà Nẵng</span>
              </li>
              <li className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-teal-400 flex-shrink-0" />
                <span>Hoạt động mỗi ngày: 07:00 – 22:00</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-teal-400 flex-shrink-0" />
                <span>hotro@radixrepair.example</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800 mt-10 pt-6 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-slate-500">
          <p>© 2026 RADIX Repair Platform · Đồ án Tốt nghiệp Công nghệ Thông tin.</p>
          <p>Ảnh minh họa kỹ thuật viên từ Unsplash · Thiết kế đồng bộ Google Stitch.</p>
        </div>
      </div>
    </footer>
  );
};
