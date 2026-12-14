import { z } from 'zod';

export const BOOKING_ROOMS = ['R301', 'R302', 'R401', 'R402'] as const;
export type BookingRoom = (typeof BOOKING_ROOMS)[number];

const bookingRoomTuple = BOOKING_ROOMS as unknown as [
  BookingRoom,
  ...BookingRoom[],
];

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function isValidCalendarDate(dateStr: string): boolean {
  if (!DATE_REGEX.test(dateStr)) {
    return false;
  }

  const [yearStr, monthStr, dayStr] = dateStr.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);

  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return false;
  }

  const utcDate = new Date(Date.UTC(year, month - 1, day));
  return (
    utcDate.getUTCFullYear() === year &&
    utcDate.getUTCMonth() === month - 1 &&
    utcDate.getUTCDate() === day
  );
}

const roomSchema = z.enum(bookingRoomTuple, {
  error: `room must be one of: ${BOOKING_ROOMS.join(', ')}`,
});

const bookedBySchema = z
  .string({
    error: (issue) =>
      issue.input === undefined
        ? 'bookedBy is required'
        : 'bookedBy must be a string',
  })
  .trim()
  .min(1, 'bookedBy must be at least 1 character')
  .max(80, 'bookedBy must be at most 80 characters');

const dateSchema = z
  .string({
    error: (issue) =>
      issue.input === undefined
        ? 'date is required'
        : 'date must be a string',
  })
  .refine(isValidCalendarDate, {
    message: 'date must be a valid calendar date in YYYY-MM-DD format',
  });

const startHourSchema = z.coerce
  .number({
    error: (issue) =>
      issue.input === undefined
        ? 'startHour is required'
        : 'startHour must be a number',
  })
  .int('startHour must be an integer')
  .min(8, 'startHour must be at least 8')
  .max(18, 'startHour must be at most 18');

const hoursSchema = z.coerce
  .number({
    error: (issue) =>
      issue.input === undefined
        ? 'hours is required'
        : 'hours must be a number',
  })
  .int('hours must be an integer')
  .min(1, 'hours must be at least 1')
  .max(4, 'hours must be at most 4');

// ป้องกัน Mass Assignment: ห้ามกำหนดหรือแก้ไข id ผ่าน Body
const forbiddenIdSchema = z
  .object({
    id: z.never({
      error: 'id cannot be set or modified via request body',
    }),
  })
  .partial();

export const createBookingSchema = z
  .object({
    room: roomSchema,
    bookedBy: bookedBySchema,
    date: dateSchema,
    startHour: startHourSchema,
    hours: hoursSchema,
  })
  .merge(forbiddenIdSchema)
  .strict()
  .refine((data) => data.startHour + data.hours <= 20, {
    path: ['hours'],
    message: 'end time (startHour + hours) must not exceed 20',
  });

export const updateBookingSchema = z
  .object({
    room: roomSchema.optional(),
    bookedBy: bookedBySchema.optional(),
    date: dateSchema.optional(),
    startHour: startHourSchema.optional(),
    hours: hoursSchema.optional(),
  })
  .merge(forbiddenIdSchema)
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Request body must not be empty',
  })
  .refine(
    (data) => {
      if (data.startHour !== undefined && data.hours !== undefined) {
        return data.startHour + data.hours <= 20;
      }
      return true;
    },
    {
      path: ['hours'],
      message: 'end time (startHour + hours) must not exceed 20',
    },
  );

export const getBookingsQuerySchema = z
  .object({
    room: roomSchema.optional(),
    date: dateSchema.optional(),
    page: z.coerce
      .number({ error: 'page must be a number' })
      .int('page must be an integer')
      .min(1, 'page must be at least 1')
      .default(1),
    limit: z.coerce
      .number({ error: 'limit must be a number' })
      .int('limit must be an integer')
      .min(1, 'limit must be at least 1')
      .max(50, 'limit must be at most 50')
      .default(10),
  })
  .strict();

export type CreateBookingInput = z.infer<typeof createBookingSchema>;
export type UpdateBookingInput = z.infer<typeof updateBookingSchema>;
export type GetBookingsQuery = z.infer<typeof getBookingsQuerySchema>;