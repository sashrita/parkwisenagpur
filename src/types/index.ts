export type VehicleType = 'two_wheeler' | 'four_wheeler' | 'both' | 'other';
export type ParkingSourceType = 'government' | 'private_shop';
export type LegalStatus = 'verified' | 'pending' | 'rejected';
export type ReportStatus = 'pending_review' | 'approved' | 'rejected' | 'flagged';
export type AvailabilityLevel = 'available' | 'limited' | 'full' | 'unknown';
export type ConfidenceLevel = 'fresh' | 'recent' | 'stale' | 'unknown';
export type UserTier = 'shop_owner' | 'staff' | 'regular_customer' | 'visitor';
export type UserRole = 'citizen' | 'shopkeeper' | 'admin';

export interface FlexiblePricing {
  shop_owner: number;        // ₹ per hour (0 = Free)
  staff: number;             // ₹ per hour
  regular_customer: number;  // ₹ per hour
  visitor: number;           // ₹ per hour
}

export interface UserProfile {
  id: string;
  full_name: string;
  email: string;
  role: UserRole;
  tier: UserTier;
  created_at: string;
}

export interface ParkingZone {
  id: string;
  code: string;
  name: string;
  locality: string;
  ward: string;
  latitude: number;
  longitude: number;
  source_type: ParkingSourceType;
  shop_name?: string;
  owner_id?: string;
  vehicle_type: VehicleType;
  capacity: number;
  available_spaces: number;
  confidence_pct: number;
  operating_hours: string;
  pricing: FlexiblePricing;
  legal_status: LegalStatus;
  source_name: string;
  created_at: string;
  updated_at: string;
}

export interface ParkingReport {
  id: string;
  user_id: string;
  user_name: string;
  parking_zone_id: string;
  zone_name: string;
  latitude: number;
  longitude: number;
  vehicle_type: 'two_wheeler' | 'four_wheeler' | 'other';
  availability_band: 'empty' | 'plenty' | 'medium' | 'few' | 'full';
  reported_available_spaces: number;
  is_full: boolean;
  status: ReportStatus;
  notes?: string;
  submitted_at: string;
}

export interface DataSource {
  id: string;
  name: string;
  badge: string;
  dataset_type: string;
  publisher: string;
  source_url: string;
  licence: string;
  verification_status: 'verified' | 'connected' | 'reference' | 'pending';
  description: string;
  import_date: string;
  last_synced: string;
}

export interface AuditLog {
  id: string;
  actor_name: string;
  action: string;
  entity_type: string;
  entity_id: string;
  created_at: string;
}

export interface ZoneAvailability {
  level: AvailabilityLevel;
  confidence: ConfidenceLevel;
  label: string;
  estimatedSpaces: number;
  lastUpdated: string;
}
