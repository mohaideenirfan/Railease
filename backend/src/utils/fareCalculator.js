/**
 * Reusable Railway Fare Calculation Service for RailEase
 * Calculates itemized fare breakdown based on Train Type, Travel Class, Distance, Quota, and Passenger Count.
 */

const CLASS_RESERVATION_CHARGES = {
  '1A': 60,
  'EC': 60,
  '2A': 50,
  '3A': 40,
  '3E': 40,
  'CC': 40,
  'SL': 20,
  '2S': 15
};

const CLASS_SUPERFAST_CHARGES = {
  '1A': 75,
  'EC': 75,
  '2A': 60,
  '3A': 45,
  '3E': 45,
  'CC': 45,
  'SL': 30,
  '2S': 30
};

const CLASS_DISTANCE_RATES = {
  '1A': 0.45,
  'EC': 0.40,
  '2A': 0.35,
  '3A': 0.25,
  '3E': 0.22,
  'CC': 0.20,
  'SL': 0.12,
  '2S': 0.08
};

const AC_CLASSES = ['1A', '2A', '3A', '3E', 'CC', 'EC'];

/**
 * Calculate itemized fare breakdown
 * @param {Object} params
 * @param {string} params.trainType - e.g. 'Rajdhani', 'Vande Bharat', 'Superfast', 'Express'
 * @param {string} params.travelClass - e.g. '3A', 'SL', '1A'
 * @param {number} params.baseFare - Base fare configured for the train class
 * @param {number} params.distanceKm - Distance in km
 * @param {string} params.quota - 'General', 'Tatkal', 'Premium Tatkal', etc.
 * @param {number} params.passengerCount - Number of passengers (1-4)
 * @param {number} params.configuredGstRate - Default 5.0% for AC classes
 */
function calculateFareBreakdown({
  trainType = 'Superfast',
  travelClass = '3A',
  baseFare = 850,
  distanceKm = 0,
  quota = 'General',
  passengerCount = 1,
  configuredGstRate = 5.0
}) {
  const count = Math.max(1, parseInt(passengerCount) || 1);

  // 1. Quota Multiplier
  let quotaMultiplier = 1.0;
  if (quota === 'Tatkal') quotaMultiplier = 1.25;
  if (quota === 'Premium Tatkal') quotaMultiplier = 1.5;

  // 2. Base Fare per passenger (incorporating distance rate if applicable)
  const distRate = CLASS_DISTANCE_RATES[travelClass] || 0.20;
  const distanceAddon = distanceKm > 0 ? Math.round(distanceKm * distRate * 0.25) : 0;
  const singleBaseFare = Math.round((baseFare + distanceAddon) * quotaMultiplier);
  const totalBaseFare = singleBaseFare * count;

  // 3. Reservation Charge
  const singleResCharge = CLASS_RESERVATION_CHARGES[travelClass] || 40;
  const totalReservationCharge = singleResCharge * count;

  // 4. Superfast Surcharge
  const isSuperfastType = ['Rajdhani', 'Shatabdi', 'Vande Bharat', 'Duronto', 'Superfast'].includes(trainType);
  const singleSuperfast = isSuperfastType ? (CLASS_SUPERFAST_CHARGES[travelClass] || 45) : 0;
  const totalSuperfastCharge = singleSuperfast * count;

  // 5. Catering Charge (Rajdhani, Shatabdi, Vande Bharat)
  let singleCatering = 0;
  if (['Rajdhani', 'Shatabdi', 'Vande Bharat'].includes(trainType)) {
    if (['1A', 'EC'].includes(travelClass)) singleCatering = 180;
    else if (['2A', '3A', 'CC'].includes(travelClass)) singleCatering = 120;
  }
  const totalCateringCharge = singleCatering * count;

  // 6. Convenience Fee (fixed per booking transaction)
  const convenienceFee = 20.0;

  // 7. Subtotal before taxes
  const subtotal = totalBaseFare + totalReservationCharge + totalSuperfastCharge + totalCateringCharge + convenienceFee;

  // 8. GST (AC classes 5%, Sleeper/2S exempt 0%)
  const isAcClass = AC_CLASSES.includes(travelClass);
  const gstRate = isAcClass ? (configuredGstRate >= 0 ? configuredGstRate : 5.0) : 0.0;
  const gstAmount = parseFloat(((subtotal * gstRate) / 100).toFixed(2));

  // 9. Total Fare
  const totalFare = parseFloat((subtotal + gstAmount).toFixed(2));

  return {
    passenger_count: count,
    base_fare_per_passenger: singleBaseFare,
    total_base_fare: totalBaseFare,
    reservation_charge: totalReservationCharge,
    superfast_charge: totalSuperfastCharge,
    catering_charge: totalCateringCharge,
    convenience_fee: convenienceFee,
    subtotal,
    gst_rate: gstRate,
    gst_amount: gstAmount,
    total_fare: totalFare
  };
}

module.exports = {
  calculateFareBreakdown,
  AC_CLASSES
};
