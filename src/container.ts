import { InMemoryRoomRepository } from './repositories/RoomRepository';
import { InMemoryBookingRepository } from './repositories/BookingRepository';
import { RoomService } from './services/RoomService';
import { BookingService } from './services/BookingService';
import { PricingService } from './services/PricingService';
import { ReportService } from './services/ReportService';
import { RoomController } from './controllers/RoomController';
import { BookingController } from './controllers/BookingController';
import { ReportController } from './controllers/ReportController';

/**
 * Простий Composition Root (ручний DI без фреймворку).
 * Тут відбувається "проводка" залежностей: repository -> service -> controller.
 * Дозволяє легко підмінити in-memory репозиторії на реальну БД в одному місці.
 */
export function buildContainer() {
  const roomRepository = new InMemoryRoomRepository();
  const bookingRepository = new InMemoryBookingRepository();

  const pricingService = new PricingService();
  const roomService = new RoomService(roomRepository, bookingRepository);
  const bookingService = new BookingService(bookingRepository, roomRepository, pricingService);
  const reportService = new ReportService(bookingRepository, roomRepository);

  const roomController = new RoomController(roomService);
  const bookingController = new BookingController(bookingService);
  const reportController = new ReportController(reportService);

  return {
    repositories: { roomRepository, bookingRepository },
    services: { pricingService, roomService, bookingService, reportService },
    controllers: { roomController, bookingController, reportController },
  };
}

export type Container = ReturnType<typeof buildContainer>;
