export type EquipmentType = 'camera' | 'laptop' | 'sensor' | 'projector';
export type EquipmentStatus = 'available' | 'borrowed' | 'repair';

export interface Equipment {
  id: number;
  name: string;
  type: EquipmentType;
  status: EquipmentStatus;
  pricePerDay: number;
  year: number;
}

export const EQUIPMENT_TYPES: readonly EquipmentType[] = [
  'camera',
  'laptop',
  'sensor',
  'projector',
];

export const EQUIPMENT_STATUSES: readonly EquipmentStatus[] = [
  'available',
  'borrowed',
  'repair',
];

export const equipments: Equipment[] = [
  {
    id: 1,
    name: 'Sony Alpha A7 IV Mirrorless Camera',
    type: 'camera',
    status: 'available',
    pricePerDay: 850,
    year: 2566,
  },
  {
    id: 2,
    name: 'Dell Latitude 5540 Lab Laptop',
    type: 'laptop',
    status: 'borrowed',
    pricePerDay: 450,
    year: 2567,
  },
  {
    id: 3,
    name: 'Fluke Thermal Imaging Sensor',
    type: 'sensor',
    status: 'available',
    pricePerDay: 600,
    year: 2565,
  },
  {
    id: 4,
    name: 'Epson EB-2250U Laser Projector',
    type: 'projector',
    status: 'available',
    pricePerDay: 500,
    year: 2564,
  },
  {
    id: 5,
    name: 'Canon EOS R6 Mark II',
    type: 'camera',
    status: 'repair',
    pricePerDay: 900,
    year: 2567,
  },
  {
    id: 6,
    name: 'MacBook Pro 16 M3 Workstation',
    type: 'laptop',
    status: 'available',
    pricePerDay: 1200,
    year: 2568,
  },
  {
    id: 7,
    name: 'Vernier Go Direct pH Sensor',
    type: 'sensor',
    status: 'borrowed',
    pricePerDay: 150,
    year: 2563,
  },
  {
    id: 8,
    name: 'BenQ LU935ST Short-Throw Projector',
    type: 'projector',
    status: 'borrowed',
    pricePerDay: 650,
    year: 2566,
  },
  {
    id: 9,
    name: 'Arduino Environmental Sensor Kit',
    type: 'sensor',
    status: 'available',
    pricePerDay: 200,
    year: 2569,
  },
  {
    id: 10,
    name: 'ThinkPad P16s Mobile Workstation',
    type: 'laptop',
    status: 'repair',
    pricePerDay: 750,
    year: 2562,
  },
];