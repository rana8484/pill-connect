import { type ExpiryStatus } from "../types/UserMedication";

export const getExpiryStatus = (expiryDateStr: string, now: Date): ExpiryStatus => {
  const expiry = new Date(expiryDateStr);
  const msInDay = 24 * 60 * 60 * 1000;
  const diffDays = (expiry.getTime() - now.getTime()) / msInDay;

  if (diffDays < 0) return 'grey';
  if (diffDays <= 14) return 'red';
  if (diffDays <= 180) return 'orange';
  return 'green';
};

export const getExpiryMessage = (expiryDateStr: string, now: Date): string => {
  const expiry = new Date(expiryDateStr);
  let delta = expiry.getTime() - now.getTime();
  if (delta <= 0) return 'Expired';

  const msInMinute = 60 * 1000;
  const msInHour = 60 * msInMinute;
  const msInDay = 24 * msInHour;

  if (delta < msInHour) {
    const mins = Math.ceil(delta / msInMinute);
    return `Expires in ${mins} minute${mins !== 1 ? 's' : ''}`;
  }
  if (delta < msInDay) {
    const hours = Math.ceil(delta / msInHour);
    return `Expires in ${hours} hour${hours !== 1 ? 's' : ''}`;
  }
  if (delta < msInDay * 30) {
    const days = Math.ceil(delta / msInDay);
    return `Expires in ${days} day${days !== 1 ? 's' : ''}`;
  }

  let years = expiry.getFullYear() - now.getFullYear();
  let months = expiry.getMonth() - now.getMonth();
  let days = expiry.getDate() - now.getDate();

  if (days < 0) {
    months -= 1;
    days += new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }

  let result = '';
  if (years > 0) result += `${years} year${years !== 1 ? 's' : ''}`;
  if (months > 0) result += `${result ? ' and ' : ''}${months} month${months !== 1 ? 's' : ''}`;
  if (!result) {
    const remainingDays = Math.ceil(delta / msInDay);
    result = `${remainingDays} day${remainingDays !== 1 ? 's' : ''}`;
  }

  return `Expires in ${result}`;
};

export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};


