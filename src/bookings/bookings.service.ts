import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  type BookingItem,
  type CreateBookingDto,
  MEETING_ROOMS,
  type MeetingRoom,
} from './dto/create-booking.dto.js';

function isValidDateString(dateStr: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return false;
  }
  const [year, month, day] = dateStr.split('-').map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
}

@Injectable()
export class BookingsService {
  private readonly bookings: BookingItem[] = [
    {
      id: 1,
      room: 'R301',
      bookedBy: 'Somchai Prasert',
      date: '2026-12-01',
      startHour: 9,
      hours: 2,
    },
    {
      id: 2,
      room: 'R402',
      bookedBy: 'Nattapong',
      date: '2026-12-01',
      startHour: 13,
      hours: 3,
    },
    {
      id: 3,
      room: 'R302',
      bookedBy: 'Kanya',
      date: '2026-12-02',
      startHour: 10,
      hours: 1,
    },
  ];

  private nextId = 4;

  findAll(room?: string, date?: string): BookingItem[] {
    let normalizedRoom: MeetingRoom | undefined;
    if (room !== undefined && room.trim() !== '') {
      const trimmedRoom = room.trim();
      if (!MEETING_ROOMS.includes(trimmedRoom as MeetingRoom)) {
        throw new BadRequestException(
          'room must be one of: R301, R302, R401, R402',
        );
      }
      normalizedRoom = trimmedRoom as MeetingRoom;
    }

    let normalizedDate: string | undefined;
    if (date !== undefined && date.trim() !== '') {
      const trimmedDate = date.trim();
      if (!isValidDateString(trimmedDate)) {
        throw new BadRequestException('date must be a valid YYYY-MM-DD date');
      }
      normalizedDate = trimmedDate;
    }

    return this.bookings.filter((item) => {
      const matchesRoom =
        normalizedRoom === undefined ? true : item.room === normalizedRoom;
      const matchesDate =
        normalizedDate === undefined ? true : item.date === normalizedDate;
      return matchesRoom && matchesDate;
    });
  }

  search(q?: string): BookingItem[] {
    const keyword = (q ?? '').trim().toLowerCase();
    if (!keyword) {
      return [...this.bookings];
    }

    return this.bookings.filter((item) =>
      item.bookedBy.toLowerCase().includes(keyword),
    );
  }

  findOne(id: number): BookingItem {
    const found = this.bookings.find((item) => item.id === id);
    if (!found) {
      throw new NotFoundException(`Booking with id ${id} not found`);
    }
    return found;
  }

  create(dto: CreateBookingDto): BookingItem {
    if (!isValidDateString(dto.date)) {
      throw new BadRequestException('date must be a valid YYYY-MM-DD date');
    }

    const created: BookingItem = {
      id: this.nextId++,
      ...dto,
    };
    this.bookings.push(created);
    return created;
  }
}