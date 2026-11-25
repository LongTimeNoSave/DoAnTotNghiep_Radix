import { Wrench, Phone, Mail, ShieldCheck, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Footer = () => {
  return (
    <footer className="bg-zinc-950 text-zinc-400 border-t border-zinc-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 mb-10">
          {/* Brand info */}
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white">
                <Wrench className="w-4 h-4" />
              </div>
              <span className="text-xl font-bold tracking-tight text-white">
                RADIX <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Repair</span>
              </span>
            </div>

            <p className="text-xs text-zinc-400 max-w-sm leading-relaxed">
              Nền tảng kết nối trực tiếp kỹ thuật viên sửa chữa gia đình tiêu chuẩn. 100% thợ qua thẩm định tay nghề, lý lịch rõ ràng, báo giá niêm yết và hỗ trợ bảo hành chính thức 30 ngày.
            </p>

            <div className="space-y-2 text-xs">
              <div className="flex items-center gap-2 text-zinc-300">
                <Phone className="w-4 h-4 text-blue-500" />
                <span>Tổng đài miễn cước: <strong className="text-white">1800 8122</strong> (24/7)</span>
              </div>
              <div className="flex items-center gap-2 text-zinc-300">
                <Mail className="w-4 h-4 text-blue-500" />
                <span>Email hỗ trợ kỹ thuật: <strong className="text-white">hotro@radix.vn</strong></span>
              </div>
              <div className="flex items-center gap-2 text-emerald-400">
                <ShieldCheck className="w-4 h-4" />
                <span>Cam kết minh bạch giá &amp; Bảo hành kỹ thuật 30 ngày</span>
              </div>
            </div>
          </div>

          {/* Dịch vụ */}
          <div className="lg:col-span-4 space-y-3">
            <h4 className="font-semibold text-white text-xs uppercase tracking-wider">
              Danh mục sửa chữa phổ biến
            </h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/matching?cat=electric" className="hover:text-white transition-colors">Sửa chữa điện dân dụng &amp; Chập aptomat</Link></li>
              <li><Link to="/matching?cat=plumbing" className="hover:text-white transition-colors">Sửa ống nước ngầm, rò rỉ &amp; Máy bơm</Link></li>
              <li><Link to="/matching?cat=hvac" className="hover:text-white transition-colors">Bảo dưỡng điều hòa &amp; Nạp gas Inverter</Link></li>
              <li><Link to="/matching?cat=appliances" className="hover:text-white transition-colors">Sửa máy giặt, bếp từ, bình nóng lạnh</Link></li>
              <li><Link to="/matching?cat=locksmith" className="hover:text-white transition-colors">Mở khóa khẩn cấp &amp; Cửa kính thủy lực</Link></li>
              <li><Link to="/matching?cat=waterproofing" className="hover:text-white transition-colors">Chống thấm dột trần, sàn ban công</Link></li>
            </ul>
          </div>

          {/* Dành cho Đối tác & Quy định */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="font-semibold text-white text-xs uppercase tracking-wider">
              Chính sách &amp; Đối tác
            </h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/register?role=technician" className="text-amber-400 hover:text-amber-300 font-medium">Đăng ký trở thành Thợ đối tác</Link></li>
              <li><a href="#rules" className="hover:text-white transition-colors">Quy chuẩn thẩm định tay nghề</a></li>
              <li><a href="#warranty" className="hover:text-white transition-colors">Chính sách bảo hành 30 ngày</a></li>
              <li><a href="#pricing" className="hover:text-white transition-colors">Biểu phí niêm yết toàn sàn</a></li>
              <li><a href="#safety" className="hover:text-white transition-colors">Quy định an toàn lao động</a></li>
            </ul>
          </div>
        </div>

        {/* Bottom copyright */}
        <div className="pt-6 border-t border-zinc-800/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-500">
          <p>© 2026 Đề tài tốt nghiệp: Hệ thống website kết nối dịch vụ sửa chữa tại nhà (RADIX Repair Platform).</p>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1 text-zinc-400">
              <Clock className="w-3.5 h-3.5" /> Điều phối tức thì 15-30 phút
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};
