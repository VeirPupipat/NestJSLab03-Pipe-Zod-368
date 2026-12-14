import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  type Equipment,
  type EquipmentStatus,
  type EquipmentType,
  equipments,
} from './equipments.data.js';
import type {
  CreateEquipmentInput,
  UpdateEquipmentInput,
} from './schemas/equipment.schema.js';

export interface PaginatedResult<T> {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

@Injectable()
export class EquipmentsService {
  private readonly items: Equipment[] = [...equipments];
  private nextId =
    this.items.reduce((max, item) => Math.max(max, item.id), 0) + 1;

  findAll(
    filters: { type?: EquipmentType; status?: EquipmentStatus },
    page: number,
    limit: number,
  ): PaginatedResult<Equipment> {
    const filtered = this.items.filter((item) => {
      if (filters.type && item.type !== filters.type) {
        return false;
      }
      if (filters.status && item.status !== filters.status) {
        return false;
      }
      return true;
    });

    const total = filtered.length;
    const totalPages = total === 0 ? 0 : Math.ceil(total / limit);
    const start = (page - 1) * limit;

    return {
      data: filtered.slice(start, start + limit),
      meta: {
        page,
        limit,
        total,
        totalPages,
      },
    };
  }

  search(q: string | undefined): Equipment[] {
    const keyword = (q ?? '').trim().toLowerCase();
    if (!keyword) {
      return [...this.items];
    }
    return this.items.filter((item) =>
      item.name.toLowerCase().includes(keyword),
    );
  }

  findOne(id: number): Equipment {
    const item = this.items.find((e) => e.id === id);
    if (!item) {
      throw new NotFoundException(`ไม่พบอุปกรณ์รหัส ${id}`);
    }
    return item;
  }

  create(dto: CreateEquipmentInput): Equipment {
    const created: Equipment = {
      id: this.nextId++,
      name: dto.name,
      type: dto.type,
      status: dto.status,
      pricePerDay: dto.pricePerDay,
      year: dto.year,
    };
    this.items.push(created);
    return created;
  }

  update(id: number, dto: UpdateEquipmentInput): Equipment {
    const item = this.findOne(id);
    const nextStatus = dto.status ?? item.status;
    const nextPricePerDay = dto.pricePerDay ?? item.pricePerDay;

    if (nextStatus === 'repair' && nextPricePerDay !== 0) {
      throw new BadRequestException({
        statusCode: 400,
        message: 'Validation failed',
        errors: [
          {
            field: 'pricePerDay',
            message: 'pricePerDay must be 0 when status is repair',
          },
        ],
      });
    }

    if (dto.name !== undefined) item.name = dto.name;
    if (dto.type !== undefined) item.type = dto.type;
    if (dto.status !== undefined) item.status = dto.status;
    if (dto.pricePerDay !== undefined) item.pricePerDay = dto.pricePerDay;
    if (dto.year !== undefined) item.year = dto.year;

    return item;
  }

  remove(id: number): void {
    const index = this.items.findIndex((e) => e.id === id);
    if (index === -1) {
      throw new NotFoundException(`ไม่พบอุปกรณ์รหัส ${id}`);
    }
    this.items.splice(index, 1);
  }
}