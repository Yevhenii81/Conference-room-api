import { v4 as uuidv4 } from 'uuid';
import { IBookingRepository } from '../repositories/BookingRepository';
import { IRoomRepository } from '../repositories/RoomRepository';
import { PricingService } from './PricingService';
import { Booking, CreateBookingInput, Service } from '../models/types';
import { ConflictError, NotFoundError, ValidationError } from '../utils/errors';
import { assertValidDate, intervalsOverlap, timeToMinutes } from '../utils/time';

export class BookingService {
  constructor(
    private readonly bookingRepository: IBookingRepository,
    private readonly roomRepository: IRoomRepository,
    private readonly pricingService: PricingService
  ) {}

  async createBooking(input: CreateBookingInput): Promise<Booking> {
    assertValidDate(input.date);

    const room = await this.roomRepository.findById(input.roomId);
    if (!room) {
      throw new NotFoundError('Зал', input.roomId);
    }

    const selectedServices: Service[] = this.resolveServices(
      room.services,
      input.selectedServiceIds ?? []
    );

    // Перевіряємо, чи не перетинається новий інтервал з наявними підтвердженими бронюваннями.
    await this.assertNoOverlap(room.id, input.date, input.startTime, input.durationHours);

    const priceBreakdown = this.pricingService.calculate(
      room,
      input.startTime,
      input.durationHours,
      selectedServices
    );

    const booking: Booking = {
      id: uuidv4(),
      roomId: room.id,
      date: input.date,
      startTime: input.startTime,
      durationHours: input.durationHours,
      selectedServiceIds: selectedServices.map((s) => s.id),
      status: 'confirmed',
      priceBreakdown,
      totalPrice: priceBreakdown.total,
      createdAt: new Date().toISOString(),
    };

    return this.bookingRepository.create(booking);
  }

  async getBooking(id: string): Promise<Booking> {
    const booking = await this.bookingRepository.findById(id);
    if (!booking) {
      throw new NotFoundError('Бронювання', id);
    }
    return booking;
  }

  async getAllBookings(): Promise<Booking[]> {
    return this.bookingRepository.findAll();
  }

  async cancelBooking(id: string): Promise<Booking> {
    const booking = await this.getBooking(id);
    if (booking.status === 'cancelled') {
      throw new ConflictError('Бронювання вже скасовано');
    }
    booking.status = 'cancelled';
    return this.bookingRepository.update(id, booking);
  }

  private resolveServices(availableServices: Service[], selectedIds: string[]): Service[] {
    const byId = new Map(availableServices.map((s) => [s.id, s]));
    return selectedIds.map((id) => {
      const service = byId.get(id);
      if (!service) {
        throw new ValidationError(`Послуга з ID "${id}" недоступна для цього залу`);
      }
      return service;
    });
  }

  private async assertNoOverlap(
    roomId: string,
    date: string,
    startTime: string,
    durationHours: number
  ): Promise<void> {
    const newStart = timeToMinutes(startTime);
    const newEnd = newStart + durationHours * 60;

    const existing = await this.bookingRepository.findByRoomAndDate(roomId, date);
    const conflict = existing.some((booking) => {
      const bookingStart = timeToMinutes(booking.startTime);
      const bookingEnd = bookingStart + booking.durationHours * 60;
      return intervalsOverlap(newStart, newEnd, bookingStart, bookingEnd);
    });

    if (conflict) {
      throw new ConflictError('Зал вже заброньовано на обраний період часу');
    }
  }
}
