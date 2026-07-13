import { IBookingRepository } from '../repositories/BookingRepository';
import { IRoomRepository } from '../repositories/RoomRepository';

export interface RevenueReport {
  periodFrom: string | null;
  periodTo: string | null;
  totalRevenue: number;
  totalBookings: number;
  averageBookingValue: number;
}

export interface RoomUtilization {
  roomId: string;
  roomName: string;
  bookingsCount: number;
  totalHoursBooked: number;
  totalRevenue: number;
}

export interface ServicePopularity {
  serviceName: string;
  timesOrdered: number;
  totalRevenue: number;
}

/**
 * Звіти та аналітика для бізнесу.
 * Джерело даних — підтверджені бронювання; скасовані виключаються з розрахунків доходу.
 */
export class ReportService {
  constructor(
    private readonly bookingRepository: IBookingRepository,
    private readonly roomRepository: IRoomRepository
  ) {}

  /** Загальний дохід та кількість бронювань за опційний період [from, to] (включно), формат YYYY-MM-DD. */
  async getRevenueReport(from?: string, to?: string): Promise<RevenueReport> {
    const bookings = (await this.bookingRepository.findAll()).filter(
      (b) => b.status === 'confirmed' && (!from || b.date >= from) && (!to || b.date <= to)
    );

    const totalRevenue = bookings.reduce((sum, b) => sum + b.totalPrice, 0);

    return {
      periodFrom: from ?? null,
      periodTo: to ?? null,
      totalRevenue: round(totalRevenue),
      totalBookings: bookings.length,
      averageBookingValue: bookings.length ? round(totalRevenue / bookings.length) : 0,
    };
  }

  /** Завантаженість кожного залу: скільки разів і на скільки годин його бронювали, який дохід приніс. */
  async getRoomUtilizationReport(): Promise<RoomUtilization[]> {
    const [rooms, bookings] = await Promise.all([
      this.roomRepository.findAll(),
      this.bookingRepository.findAll(),
    ]);

    const confirmed = bookings.filter((b) => b.status === 'confirmed');

    return rooms.map((room) => {
      const roomBookings = confirmed.filter((b) => b.roomId === room.id);
      return {
        roomId: room.id,
        roomName: room.name,
        bookingsCount: roomBookings.length,
        totalHoursBooked: round(roomBookings.reduce((sum, b) => sum + b.durationHours, 0)),
        totalRevenue: round(roomBookings.reduce((sum, b) => sum + b.totalPrice, 0)),
      };
    });
  }

  /** Популярність додаткових послуг: скільки разів замовляли та який дохід вони принесли. */
  async getServicePopularityReport(): Promise<ServicePopularity[]> {
    const [rooms, bookings] = await Promise.all([
      this.roomRepository.findAll(),
      this.bookingRepository.findAll(),
    ]);

    const serviceNameById = new Map<string, string>();
    const servicePriceById = new Map<string, number>();
    for (const room of rooms) {
      for (const service of room.services) {
        serviceNameById.set(service.id, service.name);
        servicePriceById.set(service.id, service.price);
      }
    }

    const stats = new Map<string, { timesOrdered: number; totalRevenue: number }>();
    for (const booking of bookings.filter((b) => b.status === 'confirmed')) {
      for (const serviceId of booking.selectedServiceIds) {
        const name = serviceNameById.get(serviceId) ?? 'Невідома послуга';
        const price = servicePriceById.get(serviceId) ?? 0;
        const current = stats.get(name) ?? { timesOrdered: 0, totalRevenue: 0 };
        current.timesOrdered += 1;
        current.totalRevenue += price;
        stats.set(name, current);
      }
    }

    return Array.from(stats.entries())
      .map(([serviceName, s]) => ({ serviceName, ...s, totalRevenue: round(s.totalRevenue) }))
      .sort((a, b) => b.timesOrdered - a.timesOrdered);
  }
}

function round(value: number): number {
  return Math.round(value * 100) / 100;
}
