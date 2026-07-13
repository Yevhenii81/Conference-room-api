import { Room } from '../models/types';

/**
 * Абстракція над сховищем залів.
 * Дозволяє в майбутньому підмінити InMemoryRoomRepository на реалізацію
 * поверх PostgreSQL/MongoDB без зміни бізнес-логіки (Dependency Inversion).
 */
export interface IRoomRepository {
  findAll(): Promise<Room[]>;
  findById(id: string): Promise<Room | null>;
  create(room: Room): Promise<Room>;
  update(id: string, room: Room): Promise<Room>;
  delete(id: string): Promise<boolean>;
  exists(id: string): Promise<boolean>;
}

export class InMemoryRoomRepository implements IRoomRepository {
  private readonly rooms: Map<string, Room> = new Map();

  async findAll(): Promise<Room[]> {
    return Array.from(this.rooms.values());
  }

  async findById(id: string): Promise<Room | null> {
    return this.rooms.get(id) ?? null;
  }

  async create(room: Room): Promise<Room> {
    this.rooms.set(room.id, room);
    return room;
  }

  async update(id: string, room: Room): Promise<Room> {
    this.rooms.set(id, room);
    return room;
  }

  async delete(id: string): Promise<boolean> {
    return this.rooms.delete(id);
  }

  async exists(id: string): Promise<boolean> {
    return this.rooms.has(id);
  }
}
