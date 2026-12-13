export type BandoPlan = {
  id: string;
  code: string;
  name: string;
  description: string;
  period: string;
  duration_hours: number;
  price_tzs: number;
  vehicle_type: string;
  daily_commission_cap_tzs: number;
  is_active: boolean;
  display_order: number;
};

export type BandoPlanInput = {
  code: string;
  name: string;
  description: string;
  period: string;
  duration_hours: number;
  price_tzs: number;
  vehicle_type: string;
  daily_commission_cap_tzs: number;
  is_active: boolean;
  display_order: number;
};

export type BandoPlanUpdateInput = {
  name: string;
  description: string;
  duration_hours: number;
  price_tzs: number;
  daily_commission_cap_tzs: number;
  is_active: boolean;
  display_order: number;
};

export type BandoData = {
  data: BandoPlan[];
  [key: string]: unknown;
};
