export interface Dealer {
  slug: string;
  city: string;
  address: string;
  phone: string;
  latitude: number;
  longitude: number;
  /** 0 where there is no fast charger. */
  fastChargingKw: number;
}
