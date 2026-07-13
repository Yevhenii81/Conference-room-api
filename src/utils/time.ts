import { ValidationError } from './errors';

const TIME_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

/** Переводить "HH:mm" у кількість хвилин від півночі. Кидає помилку при некоректному форматі. */
export function timeToMinutes(time: string): number {
  const match = TIME_REGEX.exec(time);
  if (!match) {
    throw new ValidationError(`Некоректний формат часу: "${time}". Очікується HH:mm`);
  }
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  return hours * 60 + minutes;
}

/** Переводить хвилини від півночі назад у рядок "HH:mm". */
export function minutesToTime(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60) % 24;
  const minutes = totalMinutes % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

/** Перевіряє формат дати YYYY-MM-DD та її валідність як календарної дати. */
export function assertValidDate(date: string): void {
  if (!DATE_REGEX.test(date)) {
    throw new ValidationError(`Некоректний формат дати: "${date}". Очікується YYYY-MM-DD`);
  }
  const parsed = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) {
    throw new ValidationError(`Некоректна дата: "${date}"`);
  }
}

/** Перевіряє, чи перетинаються два часових інтервали [aStart, aEnd) та [bStart, bEnd). */
export function intervalsOverlap(
  aStart: number,
  aEnd: number,
  bStart: number,
  bEnd: number
): boolean {
  return aStart < bEnd && bStart < aEnd;
}
