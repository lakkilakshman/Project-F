// ─── Enums ───────────────────────────────────────────────────────────────────

export enum VerificationStatus {
  NOT_VERIFIED = 'NOT_VERIFIED',
  PENDING = 'PENDING',
  VERIFIED = 'VERIFIED',
  REJECTED = 'REJECTED',
}

export enum ParcelStatus {
  CREATED = 'CREATED',
  AT_PICKUP_AGENT = 'AT_PICKUP_AGENT',
  WITH_TRAVELLER = 'WITH_TRAVELLER',
  AT_DROP_AGENT = 'AT_DROP_AGENT',
  DELIVERED = 'DELIVERED',
}

export enum Role {
  SENDER = 'SENDER',
  RECEIVER = 'RECEIVER',
  TRAVELLER = 'TRAVELLER',
  PICKUP_AGENT = 'PICKUP_AGENT',
  DROP_AGENT = 'DROP_AGENT',
}

export enum TransportMode {
  BUS = 'BUS',
  TRAIN = 'TRAIN',
  FLIGHT = 'FLIGHT',
  CAR = 'CAR',
}

// ─── Interfaces ───────────────────────────────────────────────────────────────

export interface User {
  id: string;
  phoneNumber: string;
  legalName?: string;
  roles: Role[];
  activeRole: Role;
  verificationStatus: VerificationStatus;
  fcmToken?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Parcel {
  id: string;
  senderId: string;
  receiverId?: string;
  travellerId?: string;
  pickupAgentId?: string;
  dropAgentId?: string;
  originCity: string;
  destinationCity: string;
  category: string;
  weightKg: number;
  size: string;
  pickupMethod: 'DIRECT' | 'VIA_PICKUP_AGENT';
  deliveryMethod: 'DIRECT' | 'VIA_DROP_AGENT';
  preferredDeliveryDate: string;
  offeredPrice: number;
  status: ParcelStatus;
  otp: string;
  handoverPhotoUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TravelPlan {
  id: string;
  travellerId: string;
  originCity: string;
  destinationCity: string;
  travelDate: string;
  transportMode: TransportMode;
  capacityKg: number;
  createdAt: string;
  updatedAt: string;
}

export interface Task {
  id: string;
  agentId: string;
  parcelId: string;
  type: 'PICKUP' | 'DROP';
  status: 'ASSIGNED' | 'IN_PROGRESS' | 'COMPLETED';
  otp: string;
  photoUrl?: string;
  handoverTimestamp?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Rating {
  id: string;
  parcelId: string;
  travellerId: string;
  raterId: string;
  stars: number;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  type:
    | 'PARCEL_ACCEPTED'
    | 'PARCEL_AT_DROP_AGENT'
    | 'TASK_ASSIGNED'
    | 'PARCEL_MATCHED';
  title: string;
  body: string;
  data?: Record<string, string>;
  read: boolean;
  createdAt: string;
}
