// Horario del salón, en hora de Lima. El primer día es el domingo. Si cambia, revisa también los textos de index.html.
export const hours = [
  { open: 9, close: 17 },
  ...Array.from({ length: 6 }, () => ({ open: 9, close: 22 })),
];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function hourLabel(hour) {
  return `${hour % 12 || 12} ${hour < 12 ? 'a' : 'p'}. m.`;
}

export function limaTime(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Lima', weekday: 'short', hour: 'numeric', hourCycle: 'h23' }).formatToParts(date);
  const value = (type) => parts.find((part) => part.type === type).value;
  return { day: DAYS.indexOf(value('weekday')), hour: Number(value('hour')) };
}

export function openStatus({ day, hour }) {
  const today = hours[day];
  if (hour < today.open) return { open: false, text: `Cerrado ahora · Abre a las ${hourLabel(today.open)}` };
  if (hour < today.close) return { open: true, text: `Abierto ahora · Hasta las ${hourLabel(today.close)}` };
  return { open: false, text: `Cerrado ahora · Abre mañana a las ${hourLabel(hours[(day + 1) % 7].open)}` };
}
