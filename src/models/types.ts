/**
 * Доменні типи застосунку.
 * Всі сутності описані як прості інтерфейси (Plain Old Data),
 * бізнес-логіка винесена в services — це полегшує тестування та підміну сховища.
 */

/** Послуга, яку можна замовити разом із залом (наприклад, проєктор, Wi-Fi). */
export interface Service {
  id: string;
  name: string;
  price: number; // вартість у гривнях, фіксована сума за бронювання
}

/** Конференц-зал. */
export interface Room {
  id: string;
  name: string;
  capacity: number;
  basePricePerHour: number;
  services: Service[];
  createdAt: string;
  updatedAt: string;
}

/** Дані для створення нового залу. */
export interface CreateRoomInput {
  name: string;
  capacity: number;
  basePricePerHour: number;
  services?: Array<{ name: string; price: number }>;
}

/** Дані для часткового оновлення залу. */
export interface UpdateRoomInput {
  name?: string;
  capacity?: number;
  basePricePerHour?: number;
  addServices?: Array<{ name: string; price: number }>;
  removeServiceIds?: string[];
}

export type BookingStatus = 'confirmed' | 'cancelled';

/** Бронювання конкретного залу на певний період часу. */
export interface Booking {
  id: string;
  roomId: string;
  date: string; // формат YYYY-MM-DD
  startTime: string; // формат HH:mm
  durationHours: number;
  selectedServiceIds: string[];
  status: BookingStatus;
  priceBreakdown: PriceBreakdown;
  totalPrice: number;
  createdAt: string;
}

/** Вхідні дані для створення бронювання. */
export interface CreateBookingInput {
  roomId: string;
  date: string;
  startTime: string;
  durationHours: number;
  selectedServiceIds?: string[];
}

/** Вхідні дані для пошуку доступних залів. */
export interface RoomSearchQuery {
  date: string;
  startTime: string;
  endTime: string;
  capacity?: number;
}

/** Деталізація розрахунку вартості по годинних сегментах. */
export interface HourSegmentPrice {
  hourStart: string; // HH:mm
  hourEnd: string; // HH:mm
  category: 'morning' | 'standard' | 'peak' | 'evening';
  multiplier: number;
  basePrice: number;
  price: number;
}

export interface PriceBreakdown {
  roomBaseCost: number;
  servicesCost: number;
  segments: HourSegmentPrice[];
  total: number;
}
