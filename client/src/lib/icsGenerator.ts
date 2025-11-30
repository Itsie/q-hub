export interface CalendarEvent {
  title: string;
  description?: string;
  startDate: Date;
  endDate?: Date;
  location?: string;
  organizer?: string;
  reminder?: number;
}

function formatDate(date: Date): string {
  return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
}

function escapeText(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;')
    .replace(/\n/g, '\\n');
}

function generateUID(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 11)}@q-hub`;
}

export function generateICS(event: CalendarEvent): string {
  const now = new Date();
  const endDate = event.endDate || new Date(event.startDate.getTime() + 60 * 60 * 1000);

  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Q-Hub//Qualification Management//DE',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${generateUID()}`,
    `DTSTAMP:${formatDate(now)}`,
    `DTSTART:${formatDate(event.startDate)}`,
    `DTEND:${formatDate(endDate)}`,
    `SUMMARY:${escapeText(event.title)}`,
  ];

  if (event.description) {
    lines.push(`DESCRIPTION:${escapeText(event.description)}`);
  }

  if (event.location) {
    lines.push(`LOCATION:${escapeText(event.location)}`);
  }

  if (event.organizer) {
    lines.push(`ORGANIZER:${escapeText(event.organizer)}`);
  }

  if (event.reminder && event.reminder > 0) {
    lines.push('BEGIN:VALARM');
    lines.push('ACTION:DISPLAY');
    lines.push(`DESCRIPTION:${escapeText(event.title)} - Erinnerung`);
    lines.push(`TRIGGER:-PT${event.reminder}M`);
    lines.push('END:VALARM');
  }

  lines.push('END:VEVENT');
  lines.push('END:VCALENDAR');

  return lines.join('\r\n');
}

export function downloadICS(event: CalendarEvent, filename?: string): void {
  const icsContent = generateICS(event);
  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = filename || `${event.title.replace(/[^a-zA-Z0-9]/g, '_')}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function createTrainingEvent(
  trainingName: string,
  employeeName: string,
  expiryDate: Date | string,
  reminderDays: number = 7
): CalendarEvent {
  const expiry = typeof expiryDate === 'string' ? new Date(expiryDate) : expiryDate;
  
  const reminderDate = new Date(expiry);
  reminderDate.setDate(reminderDate.getDate() - reminderDays);
  reminderDate.setHours(9, 0, 0, 0);
  
  return {
    title: `Unterweisung: ${trainingName} - Ablauf`,
    description: `Die Unterweisung "${trainingName}" für ${employeeName} läuft am ${expiry.toLocaleDateString('de-DE')} ab.\n\nBitte rechtzeitig erneuern.`,
    startDate: reminderDate,
    endDate: new Date(reminderDate.getTime() + 30 * 60 * 1000),
    reminder: 1440,
  };
}

export function createExpiryReminderEvent(
  trainingName: string,
  employeeName: string,
  expiryDate: Date | string
): CalendarEvent {
  const expiry = typeof expiryDate === 'string' ? new Date(expiryDate) : expiryDate;
  expiry.setHours(9, 0, 0, 0);
  
  return {
    title: `ABLAUF: ${trainingName}`,
    description: `Die Unterweisung "${trainingName}" für ${employeeName} ist heute abgelaufen!\n\nBitte umgehend erneuern.`,
    startDate: expiry,
    endDate: new Date(expiry.getTime() + 60 * 60 * 1000),
    reminder: 0,
  };
}
