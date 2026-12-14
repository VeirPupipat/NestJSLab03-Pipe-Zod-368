import { z } from 'zod';
import {
  EQUIPMENT_STATUSES,
  EQUIPMENT_TYPES,
  type EquipmentStatus,
  type EquipmentType,
} from '../equipments.data.js';

const typeEnumValues = EQUIPMENT_TYPES as unknown as [
  EquipmentType,
  ...EquipmentType[],
];

const statusEnumValues = EQUIPMENT_STATUSES as unknown as [
  EquipmentStatus,
  ...EquipmentStatus[],
];

const nameSchema = z
  .string({
    error: (issue) =>
      issue.input === undefined
        ? 'name is required'
        : 'name must be a string',
  })
  .trim()
  .min(1, 'name must be at least 1 character')
  .max(120, 'name must be at most 120 characters');

const typeSchema = z.enum(typeEnumValues, {
  error: `type must be one of: ${EQUIPMENT_TYPES.join(', ')}`,
});

const statusSchema = z.enum(statusEnumValues, {
  error: `status must be one of: ${EQUIPMENT_STATUSES.join(', ')}`,
});

const pricePerDaySchema = z.coerce
  .number({
    error: (issue) =>
      issue.input === undefined
        ? 'pricePerDay is required'
        : 'pricePerDay must be a number',
  })
  .int('pricePerDay must be an integer')
  .min(0, 'pricePerDay must be at least 0')
  .max(5000, 'pricePerDay must be at most 5000');

const yearSchema = z.coerce
  .number({
    error: (issue) =>
      issue.input === undefined
        ? 'year is required'
        : 'year must be a number',
  })
  .int('year must be an integer')
  .min(2550, 'year must be at least 2550')
  .max(2569, 'year must be at most 2569');

// ป้องกัน Mass Assignment: ห้ามกำหนดหรือแก้ไข id ผ่าน Body
const forbiddenIdSchema = z
  .object({
    id: z.never({
      error: 'id cannot be set or modified via request body',
    }),
  })
  .partial();

export const createEquipmentSchema = z
  .object({
    name: nameSchema,
    type: typeSchema,
    status: statusSchema.default('available'),
    pricePerDay: pricePerDaySchema,
    year: yearSchema,
  })
  .merge(forbiddenIdSchema)
  .strict()
  .refine(
    (data) => !(data.status === 'repair' && data.pricePerDay !== 0),
    {
      path: ['pricePerDay'],
      message: 'pricePerDay must be 0 when status is repair',
    },
  );

export const updateEquipmentSchema = z
  .object({
    name: nameSchema.optional(),
    type: typeSchema.optional(),
    status: statusSchema.optional(),
    pricePerDay: pricePerDaySchema.optional(),
    year: yearSchema.optional(),
  })
  .merge(forbiddenIdSchema)
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Request body must not be empty',
  })
  .refine(
    (data) =>
      !(
        data.status === 'repair' &&
        data.pricePerDay !== undefined &&
        data.pricePerDay !== 0
      ),
    {
      path: ['pricePerDay'],
      message: 'pricePerDay must be 0 when status is repair',
    },
  );

export const getEquipmentsQuerySchema = z
  .object({
    type: typeSchema.optional(),
    status: statusSchema.optional(),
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

export const searchEquipmentQuerySchema = z
  .object({
    q: z.string().trim().min(1, 'q must not be empty').optional(),
  })
  .strict();

export type CreateEquipmentInput = z.infer<typeof createEquipmentSchema>;
export type UpdateEquipmentInput = z.infer<typeof updateEquipmentSchema>;
export type GetEquipmentsQuery = z.infer<typeof getEquipmentsQuerySchema>;
export type SearchEquipmentQuery = z.infer<typeof searchEquipmentQuerySchema>;