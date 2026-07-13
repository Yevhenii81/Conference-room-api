import { Booking } from '../models/types';

export interface IBookingRepository {
  findAll(): Promise<Booking[]>;
  findById(id: string): Promise<Booking | null>;
  findByRoomAndDate(roomId: string, date: string): Promise<Booking[]>;
  create(booking: Booking): Promise<Booking>;
  update(id: string, booking: Booking): Promise<Booking>;
}

export class InMemoryBookingRepository implements IBookingRepository {
  private readonly bookings: Map<string, Booking> = new Map();

  async findAll(): Promise<Booking[]> {
    return Array.from(this.bookings.values());
  }

  async findById(id: string): Promise<Booking | null> {
    return this.bookings.get(id) ?? null;
  }

  async findByRoomAndDate(roomId: string, date: string): Promise<Booking[]> {
    return Array.from(this.bookings.values()).filter(
      (b) => b.roomId === roomId && b.date === date && b.status === 'confirmed'
    );
  }

  async create(booking: Booking): Promise<Booking> {
    this.bookings.set(booking.id, booking);
    return booking;
  }

  async update(id: string, booking: Booking): Promise<Booking> {
    this.bookings.set(id, booking);
    return booking;
  }
}
