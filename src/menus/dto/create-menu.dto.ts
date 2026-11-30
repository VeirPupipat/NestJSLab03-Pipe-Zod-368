import { IsIn, IsInt, IsString, Length, Max, Min } from 'class-validator';

export const MENU_CATEGORIES = ['rice', 'noodle', 'drink', 'dessert'] as const;
export type MenuCategory = (typeof MENU_CATEGORIES)[number];

export interface MenuItem {
  id: number;
  name: string;
  shop: string;
  category: MenuCategory;
  price: number;
  spicyLevel: number;
}

export class CreateMenuDto {
  @IsString()
  @Length(1, 120)
  name: string;

  @IsString()
  @Length(1, 60)
  shop: string;

  @IsIn(MENU_CATEGORIES)
  category: MenuCategory;

  @IsInt()
  @Min(10)
  @Max(500)
  price: number;

  @IsInt()
  @Min(0)
  @Max(5)
  spicyLevel: number;
}