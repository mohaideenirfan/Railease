/**
 * Dynamic 12-Month Advance Railway Booking Period Validator
 * Enforces strictly:
 * - Journey date cannot be earlier than today (current system date)
 * - Journey date cannot exceed exactly 12 calendar months from today
 * - Dynamic calculations that handle month ends and leap years with zero hardcoded years
 */

function getBookingWindow(baseDate = new Date()) {
  const yyyy = baseDate.getFullYear();
  const mm = String(baseDate.getMonth() + 1).padStart(2, '0');
  const dd = String(baseDate.getDate()).padStart(2, '0');
  const minDateStr = `${yyyy}-${mm}-${dd}`;

  // Exactly 12 calendar months from today
  const targetYear = baseDate.getFullYear() + 1;
  const targetMonth = baseDate.getMonth();
  const targetDay = baseDate.getDate();

  const maxD = new Date(targetYear, targetMonth, targetDay);
  // Month-end clamp (e.g. Feb 29 on leap year rolling into Feb 28 next year)
  if (maxD.getMonth() !== targetMonth) {
    maxD.setDate(0);
  }

  const maxY = maxD.getFullYear();
  const maxM = String(maxD.getMonth() + 1).padStart(2, '0');
  const maxDay = String(maxD.getDate()).padStart(2, '0');
  const maxDateStr = `${maxY}-${maxM}-${maxDay}`;

  return { minDateStr, maxDateStr };
}

function validateJourneyDate(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') {
    return { valid: false, error: 'Journey date is required.' };
  }

  const cleanDateStr = dateStr.trim();
  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  if (!dateRegex.test(cleanDateStr)) {
    return { valid: false, error: 'Journey date must be in YYYY-MM-DD format.' };
  }

  const parsed = new Date(cleanDateStr + 'T00:00:00');
  if (isNaN(parsed.getTime())) {
    return { valid: false, error: 'Invalid calendar journey date.' };
  }

  const { minDateStr, maxDateStr } = getBookingWindow(new Date());

  if (cleanDateStr < minDateStr) {
    return {
      valid: false,
      error: `Journey date (${cleanDateStr}) cannot be in the past. Please select today (${minDateStr}) or an upcoming travel date.`
    };
  }

  if (cleanDateStr > maxDateStr) {
    return {
      valid: false,
      error: `Advance ticket booking is restricted to a maximum of 12 months. The latest allowable journey date is ${maxDateStr}.`
    };
  }

  return { valid: true, minDateStr, maxDateStr, cleanDateStr };
}

module.exports = {
  getBookingWindow,
  validateJourneyDate
};
