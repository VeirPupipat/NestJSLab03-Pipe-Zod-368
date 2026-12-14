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
  createEquipmentSchema,
  type CreateEquipmentInput,
  getEquipmentsQuerySchema,
  type GetEquipmentsQuery,
  searchEquipmentQuerySchema,
  type SearchEquipmentQuery,
  updateEquipmentSchema,
  type UpdateEquipmentInput,
} from './schemas/equipment.schema.js';
import { EquipmentsService } from './equipments.service.js';

@Controller('v1/equipments')
export class EquipmentsController {
  constructor(private readonly equipmentsService: EquipmentsService) {}

  @Get()
  findAll(
    @Query(new ZodValidationPipe(getEquipmentsQuerySchema))
    query: GetEquipmentsQuery,
  ) {
    return this.equipmentsService.findAll(
      { type: query.type, status: query.status },
      query.page,
      query.limit,
    );
  }

  @Get('search')
  search(
    @Query(new ZodValidationPipe(searchEquipmentQuerySchema))
    query: SearchEquipmentQuery,
  ) {
    return this.equipmentsService.search(query.q);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.equipmentsService.findOne(id);
  }

  @Post()
  @HttpCode(201)
  create(
    @Body(new ZodValidationPipe(createEquipmentSchema))
    body: CreateEquipmentInput,
  ) {
    return this.equipmentsService.create(body);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body(new ZodValidationPipe(updateEquipmentSchema))
    body: UpdateEquipmentInput,
  ) {
    return this.equipmentsService.update(id, body);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number): void {
    this.equipmentsService.remove(id);
  }
}