import { HourSegmentPrice, PriceBreakdown, Room, Service } from '../models/types';
import { minutesToTime, timeToMinutes } from '../utils/time';
import { ValidationError } from '../utils/errors';

/**
 * Правила тарифікації за часом доби.
 * Пікові години (12:00-14:00) мають пріоритет над стандартними,
 * оскільки вони є їх підмножиною.
 */
const RATE_RULES: Array<{
  category: HourSegmentPrice['category'];
  startMinutes: number;
  endMinutes: number;
  multiplier: number;
  priority: number; // вищий пріоритет перекриває нижчий у разі перетину
}> = [
  { category: 'morning', startMinutes: 6 * 60, endMinutes: 9 * 60, multiplier: 0.9, priority: 1 },
  { category: 'standard', startMinutes: 9 * 60, endMinutes: 18 * 60, multiplier: 1.0, priority: 1 },
  { category: 'evening', startMinutes: 18 * 60, endMinutes: 23 * 60, multiplier: 0.8, priority: 1 },
  { category: 'peak', startMinutes: 12 * 60, endMinutes: 14 * 60, multiplier: 1.15, priority: 2 },
];

const EARLIEST_BOOKING_MINUTES = 6 * 60; // 06:00
const LATEST_BOOKING_MINUTES = 23 * 60; // 23:00

export class PricingService {
  /**
   * Розраховує вартість бронювання погодинно, враховуючи знижки/націнки
   * для кожної години в межах інтервалу бронювання, плюс вартість обраних послуг.
   */
  calculate(room: Room, startTime: string, durationHours: number, selectedServices: Service[]): PriceBreakdown {
    if (durationHours <= 0) {
      throw new ValidationError('Тривалість бронювання має бути більшою за 0');
    }
    if (!Number.isInteger(durationHours * 2)) {
      // дозволяємо крок 30 хв, забороняємо довільні дробові значення
      throw new ValidationError('Тривалість бронювання має бути кратною 0.5 години');
    }

    const startMinutes = timeToMinutes(startTime);
    const endMinutes = startMinutes + durationHours * 60;

    if (startMinutes < EARLIEST_BOOKING_MINUTES || endMinutes > LATEST_BOOKING_MINUTES) {
      throw new ValidationError(
        `Бронювання можливе лише в межах 06:00-23:00. Отримано інтервал ${startTime}-${minutesToTime(endMinutes)}`
      );
    }

    const segments: HourSegmentPrice[] = [];
    const stepMinutes = 30; // рахуємо півгодинними сегментами для точності на межах тарифних зон
    let roomBaseCost = 0;

    for (let segmentStart = startMinutes; segmentStart < endMinutes; segmentStart += stepMinutes) {
      const segmentEnd = Math.min(segmentStart + stepMinutes, endMinutes);
      const fractionOfHour = (segmentEnd - segmentStart) / 60;

      const rule = this.resolveRateRule(segmentStart);
      const segmentBasePrice = room.basePricePerHour * fractionOfHour;
      const segmentPrice = segmentBasePrice * rule.multiplier;

      roomBaseCost += segmentPrice;

      segments.push({
        hourStart: minutesToTime(segmentStart),
        hourEnd: minutesToTime(segmentEnd),
        category: rule.category,
        multiplier: rule.multiplier,
        basePrice: round(segmentBasePrice),
        price: round(segmentPrice),
      });
    }

    const servicesCost = selectedServices.reduce((sum, s) => sum + s.price, 0);
    const total = round(roomBaseCost) + servicesCost;

    return {
      roomBaseCost: round(roomBaseCost),
      servicesCost,
      segments: mergeAdjacentSegments(segments),
      total: round(total),
    };
  }

  private resolveRateRule(minuteOfDay: number) {
    const applicable = RATE_RULES.filter(
      (r) => minuteOfDay >= r.startMinutes && minuteOfDay < r.endMinutes
    );
    if (applicable.length === 0) {
      throw new ValidationError('Не вдалося визначити тарифну зону для заданого часу');
    }
    // обираємо правило з найвищим пріоритетом (пікові години перекривають стандартні)
    return applicable.reduce((best, current) => (current.priority > best.priority ? current : best));
  }
}

/** Об'єднує сусідні півгодинні сегменти з однаковою категорією для читабельності відповіді. */
function mergeAdjacentSegments(segments: HourSegmentPrice[]): HourSegmentPrice[] {
  const merged: HourSegmentPrice[] = [];
  for (const segment of segments) {
    const last = merged[merged.length - 1];
    if (last && last.category === segment.category && last.hourEnd === segment.hourStart) {
      last.hourEnd = segment.hourEnd;
      last.basePrice = round(last.basePrice + segment.basePrice);
      last.price = round(last.price + segment.price);
    } else {
      merged.push({ ...segment });
    }
  }
  return merged;
}

function round(value: number): number {
  return Math.round(value * 100) / 100;
}
