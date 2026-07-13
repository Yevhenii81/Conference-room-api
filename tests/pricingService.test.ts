import { PricingService } from '../src/services/PricingService';
import { Room, Service } from '../src/models/types';

const pricingService = new PricingService();

const room: Room = {
  id: 'room-1',
  name: 'Зал А',
  capacity: 50,
  basePricePerHour: 2000,
  services: [],
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

describe('PricingService', () => {
  it('розраховує стандартну ціну без знижок/націнок (09:00-11:00)', () => {
    const result = pricingService.calculate(room, '09:00', 2, []);
    expect(result.roomBaseCost).toBe(4000);
    expect(result.total).toBe(4000);
  });

  it('застосовує ранкову знижку 10% (06:00-08:00)', () => {
    const result = pricingService.calculate(room, '06:00', 2, []);
    expect(result.roomBaseCost).toBe(3600); // 2000*2*0.9
  });

  it('застосовує вечірню знижку 20% (18:00-20:00)', () => {
    const result = pricingService.calculate(room, '18:00', 2, []);
    expect(result.roomBaseCost).toBe(3200); // 2000*2*0.8
  });

  it('застосовує пікову націнку 15% для перетину 12:00-14:00', () => {
    // 10:00-14:00: 10-12 стандарт (2*2000=4000), 12-14 пік (2*2000*1.15=4600)
    const result = pricingService.calculate(room, '10:00', 4, []);
    expect(result.roomBaseCost).toBe(8600);
  });

  it('додає вартість обраних послуг як фіксовану суму', () => {
    const services: Service[] = [
      { id: 's1', name: 'Проєктор', price: 500 },
      { id: 's2', name: 'Wi-Fi', price: 300 },
    ];
    const result = pricingService.calculate(room, '09:00', 1, services);
    expect(result.servicesCost).toBe(800);
    expect(result.total).toBe(2000 + 800);
  });

  it('відхиляє бронювання поза межами 06:00-23:00', () => {
    expect(() => pricingService.calculate(room, '22:00', 2, [])).toThrow();
  });
});
