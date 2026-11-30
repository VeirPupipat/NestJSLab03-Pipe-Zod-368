import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import type { CreateMenuDto, MenuItem } from './dto/create-menu.dto.js';

@Injectable()
export class MenusService {
  private readonly menus: MenuItem[] = [
    {
      id: 1,
      name: 'ข้าวกะเพราหมูกรอบ',
      shop: 'ครัวป้าแจ๋ว',
      category: 'rice',
      price: 60,
      spicyLevel: 3,
    },
    {
      id: 2,
      name: 'ก๋วยเตี๋ยวต้มยำ',
      shop: 'Noodle Corner',
      category: 'noodle',
      price: 55,
      spicyLevel: 4,
    },
    {
      id: 3,
      name: 'ชามะนาวเย็น',
      shop: 'Sweet & Sip',
      category: 'drink',
      price: 25,
      spicyLevel: 0,
    },
  ];

  private nextId = 4;

  findAll(shop?: string, rawMaxPrice?: string): MenuItem[] {
    let parsedMaxPrice: number | undefined;

    if (rawMaxPrice !== undefined) {
      const trimmed = rawMaxPrice.trim();
      if (trimmed === '' || !/^\d+$/.test(trimmed)) {
        throw new BadRequestException('maxPrice must be an integer >= 0');
      }
      const num = Number(trimmed);
      if (!Number.isInteger(num) || num < 0) {
        throw new BadRequestException('maxPrice must be an integer >= 0');
      }
      parsedMaxPrice = num;
    }

    return this.menus.filter((item) => {
      const matchesShop =
        shop === undefined || shop.trim() === ''
          ? true
          : item.shop.toLowerCase() === shop.trim().toLowerCase();

      const matchesMaxPrice =
        parsedMaxPrice === undefined ? true : item.price <= parsedMaxPrice;

      return matchesShop && matchesMaxPrice;
    });
  }

  search(q?: string): MenuItem[] {
    const keyword = (q ?? '').trim().toLowerCase();
    if (!keyword) {
      return [...this.menus];
    }

    return this.menus.filter(
      (item) =>
        item.name.toLowerCase().includes(keyword) ||
        item.shop.toLowerCase().includes(keyword),
    );
  }

  findOne(id: number): MenuItem {
    const found = this.menus.find((item) => item.id === id);
    if (!found) {
      throw new NotFoundException(`Menu with id ${id} not found`);
    }
    return found;
  }

  create(dto: CreateMenuDto): MenuItem {
    const created: MenuItem = {
      id: this.nextId++,
      ...dto,
    };
    this.menus.push(created);
    return created;
  }
}