const WEEKDAYS = [
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
];

const TIMEZONE = 'Asia/Kolkata';

const parseTimeToMinutes = (time) => {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
};

const getKolkataTimeParts = (date) => {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: TIMEZONE,
    weekday: 'long',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  const parts = formatter.formatToParts(date);

  const weekday = parts.find((part) => part.type === 'weekday')?.value?.toLowerCase();
  const hour = Number(parts.find((part) => part.type === 'hour')?.value);
  const minute = Number(parts.find((part) => part.type === 'minute')?.value);

  return {
    weekday,
    currentMinutes: hour * 60 + minute,
  };
};

const isWithinHours = (currentMinutes, openMinutes, closeMinutes) => {
  if (openMinutes === closeMinutes) {
    return false;
  }

  if (openMinutes < closeMinutes) {
    return currentMinutes >= openMinutes && currentMinutes < closeMinutes;
  }

  return currentMinutes >= openMinutes || currentMinutes < closeMinutes;
};

const isRestaurantOpen = (operatingHours, date = new Date()) => {
  if (!operatingHours) {
    return false;
  }

  const { weekday, currentMinutes } = getKolkataTimeParts(date);

  if (!WEEKDAYS.includes(weekday)) {
    return false;
  }

  const dayHours = operatingHours[weekday];

  if (!dayHours || !dayHours.isOpen) {
    return false;
  }

  const openMinutes = parseTimeToMinutes(dayHours.open);
  const closeMinutes = parseTimeToMinutes(dayHours.close);

  return isWithinHours(currentMinutes, openMinutes, closeMinutes);
};

module.exports = isRestaurantOpen;
