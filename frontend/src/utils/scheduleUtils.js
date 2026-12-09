/**
 * Tiện ích phân tích khung giờ hẹn & kiểm tra xung đột lịch làm việc của kỹ thuật viên.
 * Quy tắc nghiệp vụ:
 *  - Đơn Cấp tốc (immediate): chỉ được giữ tối đa 1 ca cấp tốc / đang thi công tại thời điểm hiện tại.
 *  - Đơn Hẹn giờ (scheduled): cho phép nhận trước kể cả khi đang làm ca khác, miễn cách nhau tối thiểu 2 giờ (120 phút).
 */

export const SCHEDULE_BUFFER_MINUTES = 120;

export const parseScheduledDateTime = (scheduledTime, fallbackCreatedAt = null) => {
  const raw = (scheduledTime || '').trim();
  if (!raw) return null;

  // 1. Định dạng ISO / datetime-local: "2026-11-20T19:30" hoặc "2026-11-20 19:30"
  const isoMatch = raw.match(/(\d{4})-(\d{1,2})-(\d{1,2})[T\s](\d{1,2}):(\d{2})/);
  if (isoMatch) {
    const [, y, m, d, hh, mm] = isoMatch;
    return new Date(Number(y), Number(m) - 1, Number(d), Number(hh), Number(mm));
  }

  // 2. Định dạng tiếng Việt: "Hôm nay, 19:30", "Ngày mai, 09:00", "20/11/2026 14:00", "09:30 sáng"
  const lower = raw.toLowerCase();
  const timeMatch = lower.match(/(\d{1,2})[:h](\d{2})/);
  if (timeMatch) {
    let hh = Number(timeMatch[1]);
    const mm = Number(timeMatch[2]);
    if ((lower.includes('chiều') || lower.includes('tối')) && hh < 12) {
      hh += 12;
    }

    const dmyMatch = lower.match(/(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?/);
    const base = fallbackCreatedAt ? new Date(fallbackCreatedAt) : new Date();
    const result = new Date(
      base.getFullYear(),
      base.getMonth(),
      base.getDate(),
      hh,
      mm,
      0,
      0
    );

    if (dmyMatch) {
      result.setDate(Number(dmyMatch[1]));
      result.setMonth(Number(dmyMatch[2]) - 1);
      if (dmyMatch[3]) result.setFullYear(Number(dmyMatch[3]));
    } else if (lower.includes('ngày mai') || lower.includes('mai')) {
      result.setDate(result.getDate() + 1);
    } else if (lower.includes('ngày kia') || lower.includes('mốt')) {
      result.setDate(result.getDate() + 2);
    }
    return result;
  }

  return null;
};

/**
 * Kiểm tra xem kỹ thuật viên có thể nhận `targetOrder` hay bị xung đột với `existingActiveOrders`
 * (gồm các đơn của thợ đang ở trạng thái 'accepted' hoặc 'in_progress').
 */
export const evaluateOrderAcceptConflict = (
  targetOrder,
  existingActiveOrders = [],
  bufferMinutes = SCHEDULE_BUFFER_MINUTES
) => {
  if (!targetOrder) return { allowed: false, reason: 'Đơn hàng không hợp lệ.' };

  const others = existingActiveOrders.filter(
    (ord) =>
      ord.id !== targetOrder.id && ['accepted', 'in_progress'].includes(ord.status)
  );
  if (others.length === 0) return { allowed: true, reason: '' };

  const targetIsScheduled = targetOrder.urgency === 'scheduled';

  // Trường hợp 1: Đơn mới là CẤP TỐC (immediate) -> chặn nếu thợ đang sửa (in_progress) hoặc đã nhận 1 đơn cấp tốc khác
  if (!targetIsScheduled) {
    const busyImmediate = others.find(
      (o) => o.status === 'in_progress' || o.urgency !== 'scheduled'
    );
    if (busyImmediate) {
      return {
        allowed: false,
        reason: `Bạn đang xử lý ca cấp tốc #${busyImmediate.orderNumber}. Hoàn thành ca hiện tại trước khi nhận thêm đơn cấp tốc.`,
      };
    }

    // Kiểm tra xem có lịch hẹn nào sắp diễn ra trong vòng < 2 tiếng tính từ hiện tại không
    const now = new Date();
    for (const schedOrd of others) {
      const schedDt = parseScheduledDateTime(schedOrd.scheduledTime);
      if (schedDt) {
        const diffMin = Math.abs(schedDt.getTime() - now.getTime()) / 60000;
        if (diffMin < bufferMinutes) {
          return {
            allowed: false,
            reason: `Bạn sắp đến giờ lịch hẹn #${schedOrd.orderNumber} (${schedOrd.scheduledTime}). Không đủ khoảng đệm 2 giờ cho đơn cấp tốc.`,
          };
        }
      }
    }

    return { allowed: true, reason: '' };
  }

  // Trường hợp 2: Đơn mới là HẸN GIỜ (scheduled) -> cho phép nhận trước nếu KHÔNG trùng khung giờ (< 2 tiếng)
  const targetDt = parseScheduledDateTime(targetOrder.scheduledTime);
  const targetNorm = (targetOrder.scheduledTime || '').trim().toLowerCase();

  for (const existing of others) {
    if (existing.urgency === 'scheduled') {
      const existingDt = parseScheduledDateTime(existing.scheduledTime);
      if (targetDt && existingDt) {
        const diffMin = Math.abs(targetDt.getTime() - existingDt.getTime()) / 60000;
        if (diffMin < bufferMinutes) {
          return {
            allowed: false,
            reason: `Trùng khung giờ với lịch hẹn #${existing.orderNumber} (${existing.scheduledTime}). Hai lịch hẹn cần cách nhau tối thiểu 2 giờ.`,
          };
        }
      } else if (
        targetNorm &&
        targetNorm === (existing.scheduledTime || '').trim().toLowerCase()
      ) {
        return {
          allowed: false,
          reason: `Trùng thời gian hẹn (${existing.scheduledTime}) với đơn #${existing.orderNumber}.`,
        };
      }
    } else {
      // Thợ đang có 1 đơn cấp tốc -> chỉ chặn nếu lịch hẹn mới nằm quá gần thời điểm hiện tại (< 2 giờ)
      if (targetDt) {
        const diffFromNowMin = (targetDt.getTime() - Date.now()) / 60000;
        if (diffFromNowMin >= -30 && diffFromNowMin < bufferMinutes) {
          return {
            allowed: false,
            reason: `Lịch hẹn #${targetOrder.orderNumber} (${targetOrder.scheduledTime}) quá sát ca cấp tốc đang làm #${existing.orderNumber} (cần cách tối thiểu 2 giờ).`,
          };
        }
      }
    }
  }

  return { allowed: true, reason: '' };
};
