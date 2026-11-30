// src/equipments/dto/create-equipment.dto.ts
import {
  IsIn,
  IsInt,
  IsString,
  Length,
  Max,
  Min,
} from 'class-validator';
import {
  EQUIPMENT_STATUSES,
  EQUIPMENT_TYPES,
  type EquipmentStatus,
  type EquipmentType,
} from '../equipments.data.js';

export class CreateEquipmentDto {
  @IsString()
  @Length(1, 120)
  name!: string;

  @IsIn(EQUIPMENT_TYPES)
  type!: EquipmentType;

  @IsIn(EQUIPMENT_STATUSES)
  status!: EquipmentStatus;

  @IsInt()
  @Min(0)
  @Max(5000)
  pricePerDay!: number;

  @IsInt()
  @Min(2550)
  @Max(2569)
  year!: number;
}