/**
 * Dynamic 12-Month Advance Railway Booking Period Calculator
 * Dynamically computed from current system date (no hardcoded years).
 */

export function getBookingWindow(baseDate = new Date()) {
  const yyyy = baseDate.getFullYear();
  const mm = String(baseDate.getMonth() + 1).padStart(2, '0');
  const dd = String(baseDate.getDate()).padStart(2, '0');
  const minDateStr = `${yyyy}-${mm}-${dd}`;

  // Target exactly 12 months ahead
  const targetYear = baseDate.getFullYear() + 1;
  const targetMonth = baseDate.getMonth();
  const targetDay = baseDate.getDate();

  const maxD = new Date(targetYear, targetMonth, targetDay);
  // Month-end clamp
  if (maxD.getMonth() !== targetMonth) {
    maxD.setDate(0);
  }

  const maxY = maxD.getFullYear();
  const maxM = String(maxD.getMonth() + 1).padStart(2, '0');
  const maxDay = String(maxD.getDate()).padStart(2, '0');
  const maxDateStr = `${maxY}-${maxM}-${maxDay}`;

  return {
    minDateStr,
    maxDateStr,
    minYear: baseDate.getFullYear(),
    maxYear: maxY,
    minMonth: baseDate.getMonth(), // 0-indexed
    maxMonth: maxD.getMonth()      // 0-indexed
  };
}

export function validateDateRange(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') {
    return { valid: false, error: 'Journey date is required.' };
  }

  const clean = dateStr.trim();
  const match = /^\d{4}-\d{2}-\d{2}$/.test(clean);
  if (!match) {
    return { valid: false, error: 'Please enter date in YYYY-MM-DD format.' };
  }

  const { minDateStr, maxDateStr } = getBookingWindow(new Date());

  if (clean < minDateStr) {
    return {
      valid: false,
      error: `Journey date (${clean}) cannot be in the past. Earliest selectable date is today (${minDateStr}).`
    };
  }

  if (clean > maxDateStr) {
    return {
      valid: false,
      error: `Advance booking is restricted to 12 months. Latest allowable date is ${maxDateStr}.`
    };
  }

  return { valid: true, minDateStr, maxDateStr, clean };
}
