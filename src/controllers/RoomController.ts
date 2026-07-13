import { Request, Response } from 'express';
import { RoomService } from '../services/RoomService';

export class RoomController {
  constructor(private readonly roomService: RoomService) {}

  create = async (req: Request, res: Response): Promise<void> => {
    const room = await this.roomService.createRoom(req.body);
    res.status(201).json({ message: 'Зал успішно створено', data: room });
  };

  getAll = async (_req: Request, res: Response): Promise<void> => {
    const rooms = await this.roomService.getAllRooms();
    res.status(200).json({ data: rooms });
  };

  getById = async (req: Request, res: Response): Promise<void> => {
    const room = await this.roomService.getRoom(req.params.id);
    res.status(200).json({ data: room });
  };

  update = async (req: Request, res: Response): Promise<void> => {
    const room = await this.roomService.updateRoom(req.params.id, req.body);
    res.status(200).json({ message: 'Зал успішно оновлено', data: room });
  };

  remove = async (req: Request, res: Response): Promise<void> => {
    await this.roomService.deleteRoom(req.params.id);
    res.status(200).json({ message: 'Зал успішно видалено' });
  };

  search = async (req: Request, res: Response): Promise<void> => {
    const query = req.query as unknown as {
      date: string;
      startTime: string;
      endTime: string;
      capacity?: number;
    };
    const rooms = await this.roomService.searchAvailableRooms(query);
    res.status(200).json({ data: rooms });
  };
}
