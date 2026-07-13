import { Request, Response } from 'express';
import { BookingService } from '../services/BookingService';

export class BookingController {
  constructor(private readonly bookingService: BookingService) {}

  create = async (req: Request, res: Response): Promise<void> => {
    const booking = await this.bookingService.createBooking(req.body);
    res.status(201).json({ message: 'Бронювання успішно створено', data: booking });
  };

  getAll = async (_req: Request, res: Response): Promise<void> => {
    const bookings = await this.bookingService.getAllBookings();
    res.status(200).json({ data: bookings });
  };

  getById = async (req: Request, res: Response): Promise<void> => {
    const booking = await this.bookingService.getBooking(req.params.id);
    res.status(200).json({ data: booking });
  };

  cancel = async (req: Request, res: Response): Promise<void> => {
    const booking = await this.bookingService.cancelBooking(req.params.id);
    res.status(200).json({ message: 'Бронювання скасовано', data: booking });
  };
}
