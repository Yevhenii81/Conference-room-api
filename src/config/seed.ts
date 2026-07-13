import { Container } from '../container';

/**
 * Наповнює сховище початковими даними, описаними в технічному завданні,
 * щоб API одразу можна було випробувати без ручного створення залів.
 */
export async function seedInitialData(container: Container): Promise<void> {
  const { roomService } = container.services;

  await roomService.createRoom({
    name: 'Зал А',
    capacity: 50,
    basePricePerHour: 2000,
    services: [
      { name: 'Проєктор', price: 500 },
      { name: 'Wi-Fi', price: 300 },
      { name: 'Звук', price: 700 },
    ],
  });

  await roomService.createRoom({
    name: 'Зал B',
    capacity: 100,
    basePricePerHour: 3500,
    services: [
      { name: 'Проєктор', price: 500 },
      { name: 'Wi-Fi', price: 300 },
      { name: 'Звук', price: 700 },
    ],
  });

  await roomService.createRoom({
    name: 'Зал C',
    capacity: 30,
    basePricePerHour: 1500,
    services: [
      { name: 'Проєктор', price: 500 },
      { name: 'Wi-Fi', price: 300 },
      { name: 'Звук', price: 700 },
    ],
  });
}
