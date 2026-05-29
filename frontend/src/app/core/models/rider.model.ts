export interface Rider {
  id?: number;
  tenantId?: string;
  fullName: string;
  phone: string;
  documentType: string;
  documentNumber: string;
  vehiclePlate: string;
  vehicleBrand?: string;
  vehicleModel?: string;
  vehicleColor?: string;
  vehicleType: string;
  isActive?: boolean;
  password?: string;
}

