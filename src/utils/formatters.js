export function getTimeRemaining(expiryDateString) {
  const parsed = Date.parse(expiryDateString);
  const total = Number.isNaN(parsed) ? 0 : parsed - Date.now();
  if (total <= 0) {
    return { total: 0, hours: 0, minutes: 0, seconds: 0, isExpired: true, formatted: 'Expired' };
  }
  const seconds = Math.floor((total / 1000) % 60);
  const minutes = Math.floor((total / 1000 / 60) % 60);
  const hours = Math.floor(total / (1000 * 60 * 60));

  return {
    total,
    hours,
    minutes,
    seconds,
    isExpired: false,
    formatted: hours > 24 
      ? `${Math.floor(hours / 24)}d ${hours % 24}h left` 
      : `${hours}h ${minutes}m left`
  };
}

export function formatTimeAgo(isoString) {
  const elapsed = Math.floor((Date.now() - new Date(isoString).getTime()) / 1000);
  if (elapsed < 60) return "Just now";
  if (elapsed < 3600) return `${Math.floor(elapsed / 60)}m ago`;
  if (elapsed < 86400) return `${Math.floor(elapsed / 3600)}h ago`;
  return `${Math.floor(elapsed / 86400)}d ago`;
}

export function calculateDistanceKm(lat1, lon1, lat2, lon2) {
  if (lat1 === undefined || lon1 === undefined || lat2 === undefined || lon2 === undefined) {
    return null;
  }
  const R = 6371; // Earth radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const d = R * c;
  return Math.round(d * 10) / 10;
}

export function getOfferDistance(offer, userLocation) {
  if (!userLocation) return null;
  if (offer.lat !== undefined && offer.lng !== undefined) {
    const directDist = calculateDistanceKm(userLocation.lat, userLocation.lng, offer.lat, offer.lng);
    if (directDist !== null && directDist < 300) {
      return directDist;
    }
  }
  // Realistic relative distance offset for demo shops (e.g. 0.8 km - 7.5 km)
  if (offer.distanceOffsetKm !== undefined) {
    return offer.distanceOffsetKm;
  }
  // Stable hash based distance
  const code = (offer.id || offer.shopName || 'shop')
    .split('')
    .reduce((acc, c) => acc + c.charCodeAt(0), 0);
  const fallbackKm = Math.round(((code % 45) / 10 + 0.8) * 10) / 10;
  return fallbackKm;
}

export function formatDatetimeLocal(date) {
  const pad = (num) => String(num).padStart(2, '0');
  const d = date instanceof Date ? date : new Date(date || Date.now());
  const year = d.getFullYear();
  const month = pad(d.getMonth() + 1);
  const day = pad(d.getDate());
  const hours = pad(d.getHours());
  const minutes = pad(d.getMinutes());
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

export function getDefaultCustomExpiry(hoursAhead = 24) {
  const d = new Date(Date.now() + hoursAhead * 60 * 60 * 1000);
  return formatDatetimeLocal(d);
}

export function formatFriendlyDatetime(datetimeStr) {
  if (!datetimeStr) return '';
  const d = new Date(datetimeStr);
  if (isNaN(d.getTime())) return '';
  return d.toLocaleString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  });
}

export function getDurationHumanSummary(datetimeStr) {
  if (!datetimeStr) return { text: '', hoursTotal: 0, isPast: false };
  const target = new Date(datetimeStr).getTime();
  const diffMs = target - Date.now();
  if (diffMs <= 0) return { text: 'Time already passed', hoursTotal: 0, isPast: true };

  const totalMinutes = Math.floor(diffMs / (60 * 1000));
  const totalHours = Math.floor(totalMinutes / 60);
  const days = Math.floor(totalHours / 24);
  const hours = totalHours % 24;

  let text = '';
  if (days > 0) {
    text = `${days}d ${hours > 0 ? `${hours}h` : ''}`.trim();
  } else if (totalHours > 0) {
    const mins = totalMinutes % 60;
    text = `${totalHours}h ${mins > 0 ? `${mins}m` : ''}`.trim();
  } else {
    text = `${totalMinutes}m`;
  }

  return { text, hoursTotal: totalHours, isPast: false };
}

export function calculateExpiryAndDuration({
  durationMode,
  customExpiryDateTime,
  durationHours = 24,
  fallbackExpiresAt
}) {
  let expiresAt = fallbackExpiresAt;
  let calculatedDurationHours = Number(durationHours) || 24;

  if (durationMode === 'custom' && customExpiryDateTime) {
    expiresAt = new Date(customExpiryDateTime).toISOString();
    const diffMs = new Date(customExpiryDateTime).getTime() - Date.now();
    calculatedDurationHours = Math.max(1, Math.round(diffMs / (60 * 60 * 1000)));
  } else if (durationMode === 'preset' || !fallbackExpiresAt) {
    expiresAt = new Date(Date.now() + Number(durationHours) * 60 * 60 * 1000).toISOString();
    calculatedDurationHours = Number(durationHours);
  }

  return { expiresAt, calculatedDurationHours };
}
