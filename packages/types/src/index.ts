import { z } from 'zod';

export const AdminRoleSchema = z.enum(['super_admin', 'safety_agent', 'support']);
export type AdminRole = z.infer<typeof AdminRoleSchema>;

export const UserRoleSchema = z.enum(['rider', 'passenger']);
export type UserRole = z.infer<typeof UserRoleSchema>;

export const LatLngSchema = z.object({
  lat: z.number(),
  lng: z.number(),
});
export type LatLng = z.infer<typeof LatLngSchema>;

export const RiderSchema = z.object({
  id: z.string(),
  userId: z.string().optional(),
  name: z.string(),
  phone: z.string(),
  plate: z.string(),
  helmetNumber: z.string().optional(),
  stage: z.string(),
  rating: z.number().min(0).max(5),
  reviewCount: z.number().int().nonnegative(),
  safetyScore: z.number().min(0).max(100),
  tripCount: z.number().int().nonnegative(),
  verified: z.boolean(),
  online: z.boolean(),
  status: z.enum(['verified', 'pending', 'suspended', 'rejected']),
  photoUrl: z.string().nullable(),
  location: LatLngSchema.optional(),
  helmetCheckOk: z.boolean(),
  incidents: z.number().int().nonnegative(),
  trainingOverdue: z.boolean(),
});
export type Rider = z.infer<typeof RiderSchema>;

export const PassengerSchema = z.object({
  id: z.string(),
  name: z.string(),
  phone: z.string(),
  verified: z.boolean(),
  photoUrl: z.string().nullable(),
});
export type Passenger = z.infer<typeof PassengerSchema>;

export const TripStatusSchema = z.enum([
  'requested',
  'accepted',
  'active',
  'completed',
  'cancelled',
]);
export type TripStatus = z.infer<typeof TripStatusSchema>;

export const TripSchema = z.object({
  id: z.string(),
  riderId: z.string(),
  riderUserId: z.string().nullable().optional(),
  riderName: z.string().nullable().optional(),
  passengerId: z.string(),
  status: TripStatusSchema,
  pickupName: z.string(),
  dropoffName: z.string(),
  pickup: LatLngSchema,
  dropoff: LatLngSchema,
  fareUgx: z.number().int().nonnegative(),
  etaMinutes: z.number().int().nonnegative().optional(),
  startedAt: z.string().datetime().nullable().optional(),
  completedAt: z.string().datetime().nullable().optional(),
  secondHelmetGiven: z.boolean().optional(),
  shareCode: z.string().optional(),
  rideCheckPending: z.boolean().optional(),
  isNight: z.boolean().optional(),
  pickupPin: z.string().optional(),
  sharedWithIds: z.array(z.string()).optional(),
  sharerName: z.string().nullable().optional(),
  anomaly: z.enum(['none', 'long_stop', 'route_deviation', 'no_movement']).optional(),
  mode: z.enum(['boda', 'taxi', 'other']).optional(),
  rawMode: z.string().nullable().optional(),
});
export type Trip = z.infer<typeof TripSchema>;

export const SosAlertStatusSchema = z.enum(['active', 'escalated', 'resolved', 'cancelled']);
export type SosAlertStatus = z.infer<typeof SosAlertStatusSchema>;

export const SosAlertSchema = z.object({
  id: z.string(),
  tripId: z.string().nullable(),
  riderId: z.string().nullable(),
  passengerId: z.string().nullable(),
  passengerName: z.string().nullable().optional(),
  passengerPhone: z.string().nullable().optional(),
  status: SosAlertStatusSchema,
  location: LatLngSchema,
  hasCoordinates: z.boolean().optional(),
  locationName: z.string(),
  triggeredAt: z.string(),
  resolvedAt: z.string().nullable().optional(),
  timeline: z.array(
    z.object({
      at: z.string(),
      label: z.string(),
    }),
  ),
  audioRecording: z.boolean(),
  contactsNotified: z.number().int().nonnegative(),
  silent: z.boolean().optional(),
});
export type SosAlert = z.infer<typeof SosAlertSchema>;

export const PayoutProviderSchema = z.enum(['mtn_momo', 'airtel_money']);
export type PayoutProvider = z.infer<typeof PayoutProviderSchema>;

export const PayoutSchema = z.object({
  id: z.string(),
  riderId: z.string(),
  amountUgx: z.number().int().nonnegative(),
  provider: PayoutProviderSchema,
  status: z.enum(['pending', 'processing', 'paid', 'failed']),
  createdAt: z.string(),
  paidAt: z.string().nullable().optional(),
});
export type Payout = z.infer<typeof PayoutSchema>;

export const VerificationDocTypeSchema = z.enum([
  'permit',
  'plate_photo',
  'insurance',
  'helmet_photo',
]);
export type VerificationDocType = z.infer<typeof VerificationDocTypeSchema>;

export const VerificationDocSchema = z.object({
  id: z.string(),
  riderId: z.string(),
  type: VerificationDocTypeSchema,
  status: z.enum(['pending', 'approved', 'changes_requested', 'rejected']),
  imageUrl: z.string().nullable(),
  notes: z.string().nullable().optional(),
  submittedAt: z.string(),
});
export type VerificationDoc = z.infer<typeof VerificationDocSchema>;

export const KycDocTypeSchema = z.enum([
  'national_id_front',
  'national_id_back',
  'national_id',
  'passport',
  'selfie',
]);
export type KycDocType = z.infer<typeof KycDocTypeSchema>;

export const KycStatusSchema = z.enum([
  'none',
  'pending',
  'approved',
  'rejected',
  'changes_requested',
]);
export type KycStatus = z.infer<typeof KycStatusSchema>;

export const KycDocumentSchema = z.object({
  id: z.string(),
  docType: KycDocTypeSchema,
  status: z.enum(['pending', 'approved', 'changes_requested', 'rejected']),
  mimeType: z.string(),
  reviewerNote: z.string().nullable().optional(),
  imageBase64: z.string().nullable().optional(),
  imageUrl: z.string().nullable().optional(),
  createdAt: z.string().optional(),
});
export type KycDocument = z.infer<typeof KycDocumentSchema>;

export const AdminKycUserSummarySchema = z.object({
  userId: z.string(),
  fullName: z.string(),
  phone: z.string().nullable(),
  email: z.string().nullable(),
  role: UserRoleSchema,
  kycStatus: KycStatusSchema,
  docsPending: z.number().int(),
  submittedAt: z.string().nullable().optional(),
});
export type AdminKycUserSummary = z.infer<typeof AdminKycUserSummarySchema>;

export const AdminBuddySchema = z.object({
  id: z.string(),
  name: z.string(),
  phone: z.string(),
  relationshipLabel: z.string().nullable().optional(),
  linkedUserId: z.string().nullable().optional(),
  isOnline: z.boolean(),
  hasApp: z.boolean(),
});
export type AdminBuddy = z.infer<typeof AdminBuddySchema>;

export const AdminKycUserDetailSchema = AdminKycUserSummarySchema.extend({
  avatarUrl: z.string().nullable().optional(),
  phoneVerified: z.boolean(),
  emailVerified: z.boolean(),
  isActive: z.boolean(),
  createdAt: z.string().nullable().optional(),
  buddyCount: z.number().int().optional(),
  buddies: z.array(AdminBuddySchema).optional(),
  documents: z.array(KycDocumentSchema),
});
export type AdminKycUserDetail = z.infer<typeof AdminKycUserDetailSchema>;

export const ReviewSchema = z.object({
  id: z.string(),
  tripId: z.string(),
  riderId: z.string(),
  passengerId: z.string(),
  rating: z.number().min(1).max(5),
  comment: z.string(),
  createdAt: z.string().datetime(),
  fromRole: UserRoleSchema,
});
export type Review = z.infer<typeof ReviewSchema>;

export const AdminUserSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string().email(),
  role: AdminRoleSchema,
  city: z.string(),
});
export type AdminUser = z.infer<typeof AdminUserSchema>;

export const AdminTeamMemberSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  full_name: z.string(),
  role: AdminRoleSchema,
  is_active: z.boolean(),
});
export type AdminTeamMember = z.infer<typeof AdminTeamMemberSchema>;

export const TrainingRenewalSchema = z.object({
  id: z.string(),
  riderId: z.string(),
  riderName: z.string(),
  moduleId: z.string(),
  moduleTitle: z.string(),
  status: z.enum(['overdue', 'due', 'completed']),
  expiresAt: z.string().nullable().optional(),
});
export type TrainingRenewal = z.infer<typeof TrainingRenewalSchema>;

export const ScoreWeightsSchema = z.object({
  safety: z.number().min(0).max(1),
  punctuality: z.number().min(0).max(1),
  rating: z.number().min(0).max(1),
});
export type ScoreWeights = z.infer<typeof ScoreWeightsSchema>;

export const EscalationContactSchema = z.object({
  id: z.string(),
  name: z.string(),
  phone: z.string(),
  org: z.string().nullable().optional(),
  priority: z.number().int(),
});
export type EscalationContact = z.infer<typeof EscalationContactSchema>;

export const TrustedContactSchema = z.object({
  id: z.string(),
  name: z.string(),
  phone: z.string(),
  relationship: z.string().optional(),
  hasApp: z.boolean().optional(),
  userId: z.string().optional(),
});
export type TrustedContact = z.infer<typeof TrustedContactSchema>;

export const SubscriptionPlanSchema = z.enum(['yearly']);
export type SubscriptionPlan = z.infer<typeof SubscriptionPlanSchema>;

export const PaymentMethodSchema = z.enum(['card', 'mtn', 'airtel']);
export type PaymentMethod = z.infer<typeof PaymentMethodSchema>;

export const formatUgx = (amount: number): string =>
  `UGX ${amount.toLocaleString('en-UG')}`;

export const maskPhone = (phone: string): string => {
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 6) return phone;
  const last3 = digits.slice(-3);
  const prefix = digits.startsWith('256') ? '+256' : digits.startsWith('0') ? '0' : '+';
  return `${prefix} *** *** ${last3}`;
};
