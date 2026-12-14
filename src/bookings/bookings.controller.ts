import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js';
import {
  createBookingSchema,
  type CreateBookingInput,
  getBookingsQuerySchema,
  type GetBookingsQuery,
  updateBookingSchema,
  type UpdateBookingInput,
} from './schemas/booking.schema.js';
import { BookingsService } from './bookings.service.js';

@Controller('v1/bookings')
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Get()
  findAll(
    @Query(new ZodValidationPipe(getBookingsQuerySchema))
    query: GetBookingsQuery,
  ) {
    return this.bookingsService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.bookingsService.findOne(id);
  }

  @Post()
  @HttpCode(201)
  create(
    @Body(new ZodValidationPipe(createBookingSchema))
    body: CreateBookingInput,
  ) {
    return this.bookingsService.create(body);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body(new ZodValidationPipe(updateBookingSchema))
    body: UpdateBookingInput,
  ) {
    return this.bookingsService.update(id, body);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number): void {
    this.bookingsService.remove(id);
  }
}