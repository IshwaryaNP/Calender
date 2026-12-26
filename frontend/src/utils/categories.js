export const CATEGORIES = [
  { name: 'Personal', color: '#8B5CF6' },
  { name: 'Work', color: '#3B82F6' },
  { name: 'Education', color: '#10B981' },
  { name: 'Meetings', color: '#F59E0B' },
  { name: 'Birthdays', color: '#EC4899' },
  { name: 'Other', color: '#64748B' },
];

export const CATEGORY_COLOR_MAP = Object.fromEntries(
  CATEGORIES.map((c) => [c.name, c.color])
);

export const REMINDER_OPTIONS = [
  { value: '', label: 'None' },
  { value: '0', label: 'At time of event' },
  { value: '5', label: '5 minutes before' },
  { value: '10', label: '10 minutes before' },
  { value: '15', label: '15 minutes before' },
  { value: '30', label: '30 minutes before' },
  { value: '60', label: '1 hour before' },
  { value: '1440', label: '1 day before' },
];
