import { ParkingReport, ParkingZone, UserTier, ZoneAvailability } from '../types';

export const TIER_LABELS: Record<UserTier, string> = {
  shop_owner: 'Shop Owner',
  staff: 'Staff Member',
  regular_customer: 'Regular Weekly Customer',
  visitor: 'General Visitor',
};

export function computeZoneAvailability(
  zone: ParkingZone,
  reports: ParkingReport[]
): ZoneAvailability {
  const usable = reports
    .filter((r) => r.parking_zone_id === zone.id && r.status !== 'rejected' && r.status !== 'flagged')
    .sort((a, b) => new Date(b.submitted_at).getTime() - new Date(a.submitted_at).getTime());

  const spaces = usable.length > 0 ? (usable[0].is_full ? 0 : usable[0].reported_available_spaces) : zone.available_spaces;
  const lastUpdated = usable.length > 0 ? usable[0].submitted_at : zone.updated_at;
  const minsAgo = Math.max(0, Math.round((Date.now() - new Date(lastUpdated).getTime()) / 60000));

  let confidence: ZoneAvailability['confidence'] = 'stale';
  if (minsAgo < 15) confidence = 'fresh';
  else if (minsAgo <= 60) confidence = 'recent';

  let level: ZoneAvailability['level'] = 'available';
  let label = 'Available';
  if (confidence === 'stale' && usable.length === 0 && zone.legal_status === 'pending') {
    level = 'unknown';
    label = 'Status unknown';
  } else if (spaces === 0) {
    level = 'full';
    label = 'Full';
  } else if (spaces <= Math.max(5, Math.round(zone.capacity * 0.2))) {
    level = 'limited';
    label = 'Limited spots';
  }

  return {
    level,
    confidence,
    label,
    estimatedSpaces: spaces,
    lastUpdated,
  };
}

export function formatTimeAgo(iso?: string): string {
  if (!iso) return 'Unknown';
  const mins = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins} minutes ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.round(hrs / 24)}d ago`;
}

export function formatPrice(amount: number): string {
  return amount === 0 ? 'Free' : `₹${amount}/hr`;
}
