export interface HomeCharging {
  kwhPerDay: number;
  hoursPerNight: number;
  /** Whether one night is enough for one day. */
  fits: boolean;
  costPerMonthIdr: number;
}
/** What gets lost between the socket and the battery. */
const LOSS = 1.1;
export const NIGHT_HOURS = 9;
/** Household tariff for the example, in rupiah per kWh. */
export const TARIFF_IDR = 1700;

export const chargeAtHome = (kmPerDay: number, kwhPer100Km: number, socketKw: number): HomeCharging => {
  const kwhPerDay = (kmPerDay / 100) * kwhPer100Km * LOSS;
  const hoursPerNight = kwhPerDay / socketKw;
  return {
    kwhPerDay: Math.round(kwhPerDay * 10) / 10,
    hoursPerNight: Math.round(hoursPerNight * 10) / 10,
    fits: hoursPerNight <= NIGHT_HOURS,
    costPerMonthIdr: Math.round((kwhPerDay * 30 * TARIFF_IDR) / 1000) * 1000,
  };
};
