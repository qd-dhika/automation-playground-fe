/** The delivery dates the shop accepts: today to today + 30, as seen in Jakarta. */
export function deliveryWindow() {
  const min = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date());
  const max = new Date(Date.parse(`${min}T00:00:00Z`) + 30 * 86_400_000).toISOString().slice(0, 10);
  return { min, max };
}
