import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type {
  BookingRoom,
  CreateBookingInput,
  GetBookingsQuery,
  UpdateBookingInput,
} from './schemas/booking.schema.js';

export interface BookingItem {
  id: number;
  room: BookingRoom;
  bookedBy: string;
  date: string;
  startHour: number;
  hours: number;
}

@Injectable()
export class BookingsService {
  private readonly items: BookingItem[] = [
    {
      id: 1,
      room: 'R301',
      bookedBy: 'สมชาย ใจดี',
      date: '2026-12-15',
      startHour: 9,
      hours: 2,
    },
    {
      id: 2,
      room: 'R402',
      bookedBy: 'สมหญิง มีสุข',
      date: '2026-12-16',
      startHour: 14,
      hours: 3,
    },
  ];
  private nextId = 3;

  findAll(query: GetBookingsQuery) {
    const filtered = this.items.filter((item) => {
      if (query.room && item.room !== query.room) {
        return false;
      }
      if (query.date && item.date !== query.date) {
        return false;
      }
      return true;
    });

    const total = filtered.length;
    const totalPages = total === 0 ? 0 : Math.ceil(total / query.limit);
    const start = (query.page - 1) * query.limit;

    return {
      data: filtered.slice(start, start + query.limit),
      meta: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages,
      },
    };
  }

  findOne(id: number): BookingItem {
    const item = this.items.find((b) => b.id === id);
    if (!item) {
      throw new NotFoundException(`ไม่พบการจองห้องประชุมรหัส ${id}`);
    }
    return item;
  }

  create(dto: CreateBookingInput): BookingItem {
    const created: BookingItem = {
      id: this.nextId++,
      room: dto.room,
      bookedBy: dto.bookedBy,
      date: dto.date,
      startHour: dto.startHour,
      hours: dto.hours,
    };
    this.items.push(created);
    return created;
  }

  update(id: number, dto: UpdateBookingInput): BookingItem {
    const item = this.findOne(id);
    const nextStartHour = dto.startHour ?? item.startHour;
    const nextHours = dto.hours ?? item.hours;

    if (nextStartHour + nextHours > 20) {
      throw new BadRequestException({
        statusCode: 400,
        message: 'Validation failed',
        errors: [
          {
            field: 'hours',
            message: 'end time (startHour + hours) must not exceed 20',
          },
        ],
      });
    }

    if (dto.room !== undefined) item.room = dto.room;
    if (dto.bookedBy !== undefined) item.bookedBy = dto.bookedBy;
    if (dto.date !== undefined) item.date = dto.date;
    item.startHour = nextStartHour;
    item.hours = nextHours;

    return item;
  }

  remove(id: number): void {
    const index = this.items.findIndex((b) => b.id === id);
    if (index === -1) {
      throw new NotFoundException(`ไม่พบการจองห้องประชุมรหัส ${id}`);
    }
    this.items.splice(index, 1);
  }
}