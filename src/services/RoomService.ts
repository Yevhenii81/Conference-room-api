import { v4 as uuidv4 } from 'uuid';
import { IRoomRepository } from '../repositories/RoomRepository';
import { IBookingRepository } from '../repositories/BookingRepository';
import { CreateRoomInput, Room, RoomSearchQuery, UpdateRoomInput } from '../models/types';
import { NotFoundError, ValidationError } from '../utils/errors';
import { assertValidDate, intervalsOverlap, timeToMinutes } from '../utils/time';

export class RoomService {
  constructor(
    private readonly roomRepository: IRoomRepository,
    private readonly bookingRepository: IBookingRepository
  ) {}

  async createRoom(input: CreateRoomInput): Promise<Room> {
    this.validateRoomFields(input.name, input.capacity, input.basePricePerHour);

    const now = new Date().toISOString();
    const room: Room = {
      id: uuidv4(),
      name: input.name.trim(),
      capacity: input.capacity,
      basePricePerHour: input.basePricePerHour,
      services: (input.services ?? []).map((s) => this.buildService(s.name, s.price)),
      createdAt: now,
      updatedAt: now,
    };

    return this.roomRepository.create(room);
  }

  async getRoom(id: string): Promise<Room> {
    const room = await this.roomRepository.findById(id);
    if (!room) {
      throw new NotFoundError('Зал', id);
    }
    return room;
  }

  async getAllRooms(): Promise<Room[]> {
    return this.roomRepository.findAll();
  }

  async updateRoom(id: string, input: UpdateRoomInput): Promise<Room> {
    const room = await this.getRoom(id);

    if (input.name !== undefined) {
      if (!input.name.trim()) {
        throw new ValidationError('Назва залу не може бути порожньою');
      }
      room.name = input.name.trim();
    }
    if (input.capacity !== undefined) {
      if (input.capacity <= 0) {
        throw new ValidationError('Місткість залу має бути більшою за 0');
      }
      room.capacity = input.capacity;
    }
    if (input.basePricePerHour !== undefined) {
      if (input.basePricePerHour <= 0) {
        throw new ValidationError('Базова вартість оренди має бути більшою за 0');
      }
      room.basePricePerHour = input.basePricePerHour;
    }
    if (input.addServices?.length) {
      const newServices = input.addServices.map((s) => this.buildService(s.name, s.price));
      room.services = [...room.services, ...newServices];
    }
    if (input.removeServiceIds?.length) {
      const toRemove = new Set(input.removeServiceIds);
      room.services = room.services.filter((s) => !toRemove.has(s.id));
    }

    room.updatedAt = new Date().toISOString();
    return this.roomRepository.update(id, room);
  }

  async deleteRoom(id: string): Promise<void> {
    const exists = await this.roomRepository.exists(id);
    if (!exists) {
      throw new NotFoundError('Зал', id);
    }
    await this.roomRepository.delete(id);
  }

  /** Пошук залів, вільних у заданий інтервал часу та з достатньою місткістю. */
  async searchAvailableRooms(query: RoomSearchQuery): Promise<Room[]> {
    assertValidDate(query.date);
    const queryStart = timeToMinutes(query.startTime);
    const queryEnd = timeToMinutes(query.endTime);

    if (queryEnd <= queryStart) {
      throw new ValidationError('Час завершення має бути пізніше за час початку');
    }

    const allRooms = await this.roomRepository.findAll();
    const capacityFiltered = allRooms.filter(
      (room) => query.capacity === undefined || room.capacity >= query.capacity
    );

    const available: Room[] = [];
    for (const room of capacityFiltered) {
      const bookingsOnDate = await this.bookingRepository.findByRoomAndDate(room.id, query.date);
      const hasConflict = bookingsOnDate.some((booking) => {
        const bookingStart = timeToMinutes(booking.startTime);
        const bookingEnd = bookingStart + booking.durationHours * 60;
        return intervalsOverlap(queryStart, queryEnd, bookingStart, bookingEnd);
      });
      if (!hasConflict) {
        available.push(room);
      }
    }

    return available;
  }

  private validateRoomFields(name: string, capacity: number, basePricePerHour: number): void {
    if (!name || !name.trim()) {
      throw new ValidationError('Назва залу є обов’язковою');
    }
    if (!Number.isFinite(capacity) || capacity <= 0) {
      throw new ValidationError('Місткість залу має бути додатним числом');
    }
    if (!Number.isFinite(basePricePerHour) || basePricePerHour <= 0) {
      throw new ValidationError('Базова вартість оренди має бути додатним числом');
    }
  }

  private buildService(name: string, price: number): { id: string; name: string; price: number } {
    if (!name || !name.trim()) {
      throw new ValidationError('Назва послуги є обов’язковою');
    }
    if (!Number.isFinite(price) || price < 0) {
      throw new ValidationError('Вартість послуги має бути невід’ємним числом');
    }
    return { id: uuidv4(), name: name.trim(), price };
  }
}
