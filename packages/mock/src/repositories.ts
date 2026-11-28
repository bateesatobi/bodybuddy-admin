import type {
  AdminUser,
  Passenger,
  Payout,
  Review,
  Rider,
  SosAlert,
  Trip,
  TrustedContact,
  VerificationDoc,
} from '@boda/types';
import {
  dashboardKpis,
  mockAdminUsers,
  mockPassengers,
  mockPayouts,
  mockReviews,
  mockRiders,
  mockSosAlerts,
  mockTrips,
  mockTrustedContacts,
  mockVerificationDocs,
} from './data';

export interface RiderRepository {
  list(): Promise<Rider[]>;
  getById(id: string): Promise<Rider | null>;
  listOnline(): Promise<Rider[]>;
  listPending(): Promise<Rider[]>;
}

export interface TripRepository {
  list(): Promise<Trip[]>;
  getById(id: string): Promise<Trip | null>;
  listActive(): Promise<Trip[]>;
  listForRider(riderId: string): Promise<Trip[]>;
  listForPassenger(passengerId: string): Promise<Trip[]>;
}

export interface SosRepository {
  list(): Promise<SosAlert[]>;
  listOpen(): Promise<SosAlert[]>;
  getById(id: string): Promise<SosAlert | null>;
  resolve(id: string): Promise<SosAlert | null>;
}

export interface PayoutRepository {
  listForRider(riderId: string): Promise<Payout[]>;
  listAll(): Promise<Payout[]>;
}

export interface VerificationRepository {
  listPending(): Promise<VerificationDoc[]>;
  listForRider(riderId: string): Promise<VerificationDoc[]>;
}

export interface ReviewRepository {
  listForRider(riderId: string): Promise<Review[]>;
}

export interface PassengerRepository {
  getById(id: string): Promise<Passenger | null>;
}

export interface ContactRepository {
  list(): Promise<TrustedContact[]>;
}

export interface AdminRepository {
  getCurrent(): Promise<AdminUser>;
  getKpis(): Promise<typeof dashboardKpis>;
}

const delay = async <T>(value: T, ms = 120): Promise<T> => {
  await new Promise((r) => setTimeout(r, ms));
  return value;
};

export const riderRepo: RiderRepository = {
  list: () => delay([...mockRiders]),
  getById: (id) => delay(mockRiders.find((r) => r.id === id) ?? null),
  listOnline: () => delay(mockRiders.filter((r) => r.online)),
  listPending: () => delay(mockRiders.filter((r) => r.status === 'pending')),
};

export const tripRepo: TripRepository = {
  list: () => delay([...mockTrips]),
  getById: (id) => delay(mockTrips.find((t) => t.id === id) ?? null),
  listActive: () => delay(mockTrips.filter((t) => t.status === 'active' || t.status === 'accepted')),
  listForRider: (riderId) => delay(mockTrips.filter((t) => t.riderId === riderId)),
  listForPassenger: (passengerId) =>
    delay(mockTrips.filter((t) => t.passengerId === passengerId)),
};

export const sosRepo: SosRepository = {
  list: () => delay([...mockSosAlerts]),
  listOpen: () =>
    delay(mockSosAlerts.filter((s) => s.status === 'active' || s.status === 'escalated')),
  getById: (id) => delay(mockSosAlerts.find((s) => s.id === id) ?? null),
  resolve: async (id) => {
    const alert = mockSosAlerts.find((s) => s.id === id);
    if (!alert) return null;
    alert.status = 'resolved';
    alert.resolvedAt = new Date().toISOString();
    return delay(alert);
  },
};

export const payoutRepo: PayoutRepository = {
  listForRider: (riderId) => delay(mockPayouts.filter((p) => p.riderId === riderId)),
  listAll: () => delay([...mockPayouts]),
};

export const verificationRepo: VerificationRepository = {
  listPending: () =>
    delay(mockVerificationDocs.filter((d) => d.status === 'pending' || d.status === 'changes_requested')),
  listForRider: (riderId) => delay(mockVerificationDocs.filter((d) => d.riderId === riderId)),
};

export const reviewRepo: ReviewRepository = {
  listForRider: (riderId) => delay(mockReviews.filter((r) => r.riderId === riderId)),
};

export const passengerRepo: PassengerRepository = {
  getById: (id) => delay(mockPassengers.find((p) => p.id === id) ?? null),
};

export const contactRepo: ContactRepository = {
  list: () => delay([...mockTrustedContacts]),
};

export const adminRepo: AdminRepository = {
  getCurrent: () => delay(mockAdminUsers[0]!),
  getKpis: () => delay({ ...dashboardKpis }),
};
