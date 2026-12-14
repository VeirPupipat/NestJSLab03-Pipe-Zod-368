import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type {
  CreateMenuInput,
  GetMenusQuery,
  MenuCategory,
  UpdateMenuInput,
} from './schemas/menu.schema.js';

export interface MenuItem {
  id: number;
  name: string;
  shop: string;
  category: MenuCategory;
  price: number;
  spicyLevel: number;
}

@Injectable()
export class MenusService {
  private readonly items: MenuItem[] = [
    {
      id: 1,
      name: 'กะเพราหมูกรอบไข่ดาว',
      shop: 'ครัวป้าแจ๋ว',
      category: 'main',
      price: 75,
      spicyLevel: 4,
    },
    {
      id: 2,
      name: 'ชานมเย็น',
      shop: 'ร้านนมสดหน้ามอ',
      category: 'drink',
      price: 45,
      spicyLevel: 0,
    },
    {
      id: 3,
      name: 'บัวลอยไข่หวาน',
      shop: 'หวานใจขนมไทย',
      category: 'dessert',
      price: 50,
      spicyLevel: 0,
    },
  ];
  private nextId = 4;

  findAll(query: GetMenusQuery) {
    const filtered = this.items.filter((item) => {
      if (query.category && item.category !== query.category) {
        return false;
      }
      if (query.maxPrice !== undefined && item.price > query.maxPrice) {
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

  findOne(id: number): MenuItem {
    const item = this.items.find((m) => m.id === id);
    if (!item) {
      throw new NotFoundException(`ไม่พบรายการอาหารรหัส ${id}`);
    }
    return item;
  }

  create(dto: CreateMenuInput): MenuItem {
    const created: MenuItem = {
      id: this.nextId++,
      name: dto.name,
      shop: dto.shop,
      category: dto.category,
      price: dto.price,
      spicyLevel: dto.spicyLevel,
    };
    this.items.push(created);
    return created;
  }

  update(id: number, dto: UpdateMenuInput): MenuItem {
    const item = this.findOne(id);
    const nextCategory = dto.category ?? item.category;
    const nextSpicyLevel = dto.spicyLevel ?? item.spicyLevel;

    if (
      (nextCategory === 'drink' || nextCategory === 'dessert') &&
      nextSpicyLevel !== 0
    ) {
      throw new BadRequestException({
        statusCode: 400,
        message: 'Validation failed',
        errors: [
          {
            field: 'spicyLevel',
            message: 'spicyLevel must be 0 when category is drink or dessert',
          },
        ],
      });
    }

    if (dto.name !== undefined) item.name = dto.name;
    if (dto.shop !== undefined) item.shop = dto.shop;
    if (dto.category !== undefined) item.category = dto.category;
    if (dto.price !== undefined) item.price = dto.price;
    if (dto.spicyLevel !== undefined) item.spicyLevel = dto.spicyLevel;

    return item;
  }

  remove(id: number): void {
    const index = this.items.findIndex((m) => m.id === id);
    if (index === -1) {
      throw new NotFoundException(`ไม่พบรายการอาหารรหัส ${id}`);
    }
    this.items.splice(index, 1);
  }
}