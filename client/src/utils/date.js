/**
 * Formats a Date object or timestamp as a local YYYY-MM-DD string,
 * avoiding UTC offset bugs where early-morning hours shift to the previous day.
 */
export const formatLocalDate = (input = new Date()) => {
  const d = input instanceof Date ? input : new Date(input);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};
