import {
  BadRequestException,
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
import {
  EQUIPMENT_STATUSES,
  EQUIPMENT_TYPES,
  type EquipmentStatus,
  type EquipmentType,
} from './equipments.data.js';
import { EquipmentsService } from './equipments.service.js';
import type { CreateEquipmentDto } from './dto/create-equipment.dto.js';
import type { UpdateEquipmentDto } from './dto/update-equipment.dto.js';

const MAX_LIMIT = 50;

@Controller('v1/equipments')
export class EquipmentsController {
  constructor(private readonly equipmentsService: EquipmentsService) {}

  @Get()
  findAll(
    @Query('type') type?: string,
    @Query('status') status?: string,
    @Query('page') page = '1',
    @Query('limit') limit = '10',
  ) {
    const pageNum = Number(page);
    const limitNum = Number(limit);

    if (!Number.isInteger(pageNum) || pageNum < 1) {
      throw new BadRequestException('page ต้องเป็นจำนวนเต็มตั้งแต่ 1 ขึ้นไป');
    }

    if (
      !Number.isInteger(limitNum) ||
      limitNum < 1 ||
      limitNum > MAX_LIMIT
    ) {
      throw new BadRequestException(
        `limit ต้องเป็นจำนวนเต็มระหว่าง 1 ถึง ${MAX_LIMIT}`,
      );
    }

    let validType: EquipmentType | undefined;
    if (type !== undefined) {
      if (!EQUIPMENT_TYPES.includes(type as EquipmentType)) {
        throw new BadRequestException(
          `type ต้องเป็นหนึ่งใน: ${EQUIPMENT_TYPES.join(', ')}`,
        );
      }
      validType = type as EquipmentType;
    }

    let validStatus: EquipmentStatus | undefined;
    if (status !== undefined) {
      if (!EQUIPMENT_STATUSES.includes(status as EquipmentStatus)) {
        throw new BadRequestException(
          `status ต้องเป็นหนึ่งใน: ${EQUIPMENT_STATUSES.join(', ')}`,
        );
      }
      validStatus = status as EquipmentStatus;
    }

    return this.equipmentsService.findAll(
      { type: validType, status: validStatus },
      pageNum,
      limitNum,
    );
  }

  @Get('search')
  search(@Query('q') q?: string) {
    return this.equipmentsService.search(q);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.equipmentsService.findOne(id);
  }

  @Post()
  @HttpCode(201)
  create(@Body() body: CreateEquipmentDto) {
    this.validateEquipmentBody(body, true);
    return this.equipmentsService.create(body);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateEquipmentDto,
  ) {
    this.validateEquipmentBody(body, false);
    return this.equipmentsService.update(id, body);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number): void {
    this.equipmentsService.remove(id);
  }

  private validateEquipmentBody(
    body: Partial<CreateEquipmentDto>,
    requireAll: boolean,
  ): void {
    if (requireAll) {
      if (
        typeof body.name !== 'string' ||
        body.type === undefined ||
        body.status === undefined ||
        typeof body.pricePerDay !== 'number' ||
        typeof body.year !== 'number'
      ) {
        throw new BadRequestException(
          'ข้อมูลไม่ครบหรือไม่ถูกต้อง (ต้องระบุ name, type, status, pricePerDay, year)',
        );
      }
    }

    if (body.name !== undefined) {
      if (
        typeof body.name !== 'string' ||
        body.name.length < 1 ||
        body.name.length > 120
      ) {
        throw new BadRequestException(
          'name ต้องเป็นข้อความยาว 1 ถึง 120 อักขระ',
        );
      }
    }

    if (
      body.type !== undefined &&
      !EQUIPMENT_TYPES.includes(body.type as EquipmentType)
    ) {
      throw new BadRequestException(
        `type ต้องเป็นหนึ่งใน: ${EQUIPMENT_TYPES.join(', ')}`,
      );
    }

    if (
      body.status !== undefined &&
      !EQUIPMENT_STATUSES.includes(body.status as EquipmentStatus)
    ) {
      throw new BadRequestException(
        `status ต้องเป็นหนึ่งใน: ${EQUIPMENT_STATUSES.join(', ')}`,
      );
    }

    if (body.pricePerDay !== undefined) {
      if (
        !Number.isInteger(body.pricePerDay) ||
        body.pricePerDay < 0 ||
        body.pricePerDay > 5000
      ) {
        throw new BadRequestException(
          'pricePerDay ต้องเป็นจำนวนเต็มตั้งแต่ 0 ถึง 5000',
        );
      }
    }

    if (body.year !== undefined) {
      if (
        !Number.isInteger(body.year) ||
        body.year < 2550 ||
        body.year > 2569
      ) {
        throw new BadRequestException(
          'year ต้องเป็นจำนวนเต็มตั้งแต่ 2550 ถึง 2569',
        );
      }
    }
  }
}