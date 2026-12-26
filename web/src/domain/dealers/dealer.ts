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
export interface DealerRepository {
  list(signal?: AbortSignal): Promise<Dealer[]>;
}

const plain = (text: string) => text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");

/** By city or street, and only those with a fast charger if asked. */
export const findDealers = (dealers: Dealer[], text: string, onlyFastCharging: boolean): Dealer[] =>
  dealers.filter((d) => (!onlyFastCharging || d.fastChargingKw > 0) && plain(`${d.city} ${d.address}`).includes(plain(text.trim())));
