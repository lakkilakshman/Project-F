/**
 * Property-based tests for Zustand store state transitions.
 *
 * Property 1: Store state is always a valid shape after any action sequence
 * Validates: Requirements 5.1, 5.2, 5.3, 11.1
 */

import * as fc from 'fast-check';
import { useAuthStore } from '../authStore';
import { useParcelStore } from '../parcelStore';
import { useAgentStore } from '../agentStore';
import { useNotificationStore } from '../notificationStore';
import {
  User,
  Parcel,
  Task,
  Notification,
  Role,
  VerificationStatus,
  ParcelStatus,
} from '../../types';

// ─── Helpers to reset stores between tests ────────────────────────────────────

const resetAuthStore = () =>
  useAuthStore.setState({
    user: null,
    session: null,
    activeRole: null,
    verificationStatus: VerificationStatus.NOT_VERIFIED,
  });

const resetParcelStore = () =>
  useParcelStore.setState({ parcels: [], activeParcel: null, loading: false });

const resetAgentStore = () =>
  useAgentStore.setState({ tasks: [], isOnline: false, loading: false });

const resetNotificationStore = () =>
  useNotificationStore.setState({ notifications: [], unreadCount: 0 });

// ─── Arbitraries ─────────────────────────────────────────────────────────────

const arbId = fc.hexaString({ minLength: 8, maxLength: 16 });
const arbIsoDate = fc.date({ min: new Date('2020-01-01'), max: new Date('2030-01-01') })
  .map((d) => d.toISOString());

const arbRole = fc.constantFrom(...Object.values(Role));
const arbVerificationStatus = fc.constantFrom(...Object.values(VerificationStatus));
const arbParcelStatus = fc.constantFrom(...Object.values(ParcelStatus));

const arbUser: fc.Arbitrary<User> = fc.record({
  id: arbId,
  phoneNumber: fc.stringMatching(/^\+[1-9]\d{6,14}$/),
  legalName: fc.option(fc.string({ minLength: 1, maxLength: 50 }), { nil: undefined }),
  roles: fc.array(arbRole, { minLength: 1, maxLength: 5 }),
  activeRole: arbRole,
  verificationStatus: arbVerificationStatus,
  fcmToken: fc.option(fc.string({ minLength: 1, maxLength: 200 }), { nil: undefined }),
  createdAt: arbIsoDate,
  updatedAt: arbIsoDate,
});

const arbParcel: fc.Arbitrary<Parcel> = fc.record({
  id: arbId,
  senderId: arbId,
  receiverId: fc.option(arbId, { nil: undefined }),
  travellerId: fc.option(arbId, { nil: undefined }),
  pickupAgentId: fc.option(arbId, { nil: undefined }),
  dropAgentId: fc.option(arbId, { nil: undefined }),
  originCity: fc.string({ minLength: 1, maxLength: 50 }),
  destinationCity: fc.string({ minLength: 1, maxLength: 50 }),
  category: fc.string({ minLength: 1, maxLength: 30 }),
  weightKg: fc.float({ min: Math.fround(0.1), max: Math.fround(50), noNaN: true }),
  size: fc.constantFrom('SMALL', 'MEDIUM', 'LARGE'),
  pickupMethod: fc.constantFrom('DIRECT', 'VIA_PICKUP_AGENT'),
  deliveryMethod: fc.constantFrom('DIRECT', 'VIA_DROP_AGENT'),
  preferredDeliveryDate: arbIsoDate,
  offeredPrice: fc.float({ min: Math.fround(1), max: Math.fround(10000), noNaN: true }),
  status: arbParcelStatus,
  otp: fc.stringMatching(/^\d{4}$/),
  handoverPhotoUrl: fc.option(fc.webUrl(), { nil: undefined }),
  createdAt: arbIsoDate,
  updatedAt: arbIsoDate,
});

const arbTask: fc.Arbitrary<Task> = fc.record({
  id: arbId,
  agentId: arbId,
  parcelId: arbId,
  type: fc.constantFrom('PICKUP', 'DROP'),
  status: fc.constantFrom('ASSIGNED', 'IN_PROGRESS', 'COMPLETED'),
  otp: fc.stringMatching(/^\d{4}$/),
  photoUrl: fc.option(fc.webUrl(), { nil: undefined }),
  handoverTimestamp: fc.option(arbIsoDate, { nil: undefined }),
  createdAt: arbIsoDate,
  updatedAt: arbIsoDate,
});

const arbNotification: fc.Arbitrary<Notification> = fc.record({
  id: arbId,
  userId: arbId,
  type: fc.constantFrom(
    'PARCEL_ACCEPTED',
    'PARCEL_AT_DROP_AGENT',
    'TASK_ASSIGNED',
    'PARCEL_MATCHED'
  ),
  title: fc.string({ minLength: 1, maxLength: 100 }),
  body: fc.string({ minLength: 1, maxLength: 300 }),
  data: fc.option(
    fc.dictionary(fc.string({ minLength: 1, maxLength: 20 }), fc.string({ maxLength: 50 })),
    { nil: undefined }
  ),
  read: fc.boolean(),
  createdAt: arbIsoDate,
});

// ─── Auth store action sequences ──────────────────────────────────────────────

type AuthAction =
  | { type: 'setUser'; user: User | null }
  | { type: 'setSession'; session: string | null }
  | { type: 'setActiveRole'; role: Role }
  | { type: 'clearSession' };

const arbAuthAction: fc.Arbitrary<AuthAction> = fc.oneof(
  fc.record({ type: fc.constant('setUser' as const), user: fc.option(arbUser, { nil: null }) }),
  fc.record({ type: fc.constant('setSession' as const), session: fc.option(fc.string({ minLength: 1, maxLength: 200 }), { nil: null }) }),
  fc.record({ type: fc.constant('setActiveRole' as const), role: arbRole }),
  fc.record({ type: fc.constant('clearSession' as const) })
);

// ─── Parcel store action sequences ────────────────────────────────────────────

type ParcelAction =
  | { type: 'setParcels'; parcels: Parcel[] }
  | { type: 'setActiveParcel'; parcel: Parcel | null }
  | { type: 'updateParcelStatus'; id: string; status: ParcelStatus };

const arbParcelAction: fc.Arbitrary<ParcelAction> = fc.oneof(
  fc.record({ type: fc.constant('setParcels' as const), parcels: fc.array(arbParcel, { maxLength: 5 }) }),
  fc.record({ type: fc.constant('setActiveParcel' as const), parcel: fc.option(arbParcel, { nil: null }) }),
  fc.record({ type: fc.constant('updateParcelStatus' as const), id: arbId, status: arbParcelStatus })
);

// ─── Agent store action sequences ─────────────────────────────────────────────

type AgentAction =
  | { type: 'setTasks'; tasks: Task[] }
  | { type: 'setOnline'; online: boolean }
  | { type: 'updateTaskStatus'; id: string; status: Task['status'] };

const arbAgentAction: fc.Arbitrary<AgentAction> = fc.oneof(
  fc.record({ type: fc.constant('setTasks' as const), tasks: fc.array(arbTask, { maxLength: 5 }) }),
  fc.record({ type: fc.constant('setOnline' as const), online: fc.boolean() }),
  fc.record({ type: fc.constant('updateTaskStatus' as const), id: arbId, status: fc.constantFrom('ASSIGNED', 'IN_PROGRESS', 'COMPLETED') })
);

// ─── Notification store action sequences ──────────────────────────────────────

type NotificationAction =
  | { type: 'addNotification'; notification: Notification }
  | { type: 'markRead'; id: string };

const arbNotificationAction: fc.Arbitrary<NotificationAction> = fc.oneof(
  fc.record({ type: fc.constant('addNotification' as const), notification: arbNotification }),
  fc.record({ type: fc.constant('markRead' as const), id: arbId })
);

// ─── Shape validators ─────────────────────────────────────────────────────────

function isValidAuthShape(state: ReturnType<typeof useAuthStore.getState>): boolean {
  return (
    (state.user === null || typeof state.user === 'object') &&
    (state.session === null || typeof state.session === 'string') &&
    (state.activeRole === null || Object.values(Role).includes(state.activeRole as Role)) &&
    Object.values(VerificationStatus).includes(state.verificationStatus) &&
    typeof state.setUser === 'function' &&
    typeof state.setSession === 'function' &&
    typeof state.setActiveRole === 'function' &&
    typeof state.clearSession === 'function'
  );
}

function isValidParcelShape(state: ReturnType<typeof useParcelStore.getState>): boolean {
  return (
    Array.isArray(state.parcels) &&
    (state.activeParcel === null || typeof state.activeParcel === 'object') &&
    typeof state.loading === 'boolean' &&
    typeof state.setParcels === 'function' &&
    typeof state.setActiveParcel === 'function' &&
    typeof state.updateParcelStatus === 'function'
  );
}

function isValidAgentShape(state: ReturnType<typeof useAgentStore.getState>): boolean {
  return (
    Array.isArray(state.tasks) &&
    typeof state.isOnline === 'boolean' &&
    typeof state.loading === 'boolean' &&
    typeof state.setTasks === 'function' &&
    typeof state.setOnline === 'function' &&
    typeof state.updateTaskStatus === 'function'
  );
}

function isValidNotificationShape(state: ReturnType<typeof useNotificationStore.getState>): boolean {
  return (
    Array.isArray(state.notifications) &&
    typeof state.unreadCount === 'number' &&
    state.unreadCount >= 0 &&
    typeof state.addNotification === 'function' &&
    typeof state.markRead === 'function'
  );
}

// ─── Tests ────────────────────────────────────────────────────────────────────

/**
 * Property 1: Store state is always a valid shape after any action sequence
 * Validates: Requirements 5.1, 5.2, 5.3, 11.1
 */

describe('Store state shape properties', () => {
  beforeEach(() => {
    resetAuthStore();
    resetParcelStore();
    resetAgentStore();
    resetNotificationStore();
  });

  test('authStore: state is always a valid shape after any action sequence', () => {
    fc.assert(
      fc.property(fc.array(arbAuthAction, { minLength: 1, maxLength: 20 }), (actions) => {
        resetAuthStore();
        const store = useAuthStore.getState();

        for (const action of actions) {
          switch (action.type) {
            case 'setUser':
              store.setUser(action.user);
              break;
            case 'setSession':
              store.setSession(action.session);
              break;
            case 'setActiveRole':
              store.setActiveRole(action.role);
              break;
            case 'clearSession':
              store.clearSession();
              break;
          }
        }

        return isValidAuthShape(useAuthStore.getState());
      })
    );
  });

  test('parcelStore: state is always a valid shape after any action sequence', () => {
    fc.assert(
      fc.property(fc.array(arbParcelAction, { minLength: 1, maxLength: 20 }), (actions) => {
        resetParcelStore();
        const store = useParcelStore.getState();

        for (const action of actions) {
          switch (action.type) {
            case 'setParcels':
              store.setParcels(action.parcels);
              break;
            case 'setActiveParcel':
              store.setActiveParcel(action.parcel);
              break;
            case 'updateParcelStatus':
              store.updateParcelStatus(action.id, action.status);
              break;
          }
        }

        return isValidParcelShape(useParcelStore.getState());
      })
    );
  });

  test('agentStore: state is always a valid shape after any action sequence', () => {
    fc.assert(
      fc.property(fc.array(arbAgentAction, { minLength: 1, maxLength: 20 }), (actions) => {
        resetAgentStore();
        const store = useAgentStore.getState();

        for (const action of actions) {
          switch (action.type) {
            case 'setTasks':
              store.setTasks(action.tasks);
              break;
            case 'setOnline':
              store.setOnline(action.online);
              break;
            case 'updateTaskStatus':
              store.updateTaskStatus(action.id, action.status);
              break;
          }
        }

        return isValidAgentShape(useAgentStore.getState());
      })
    );
  });

  test('notificationStore: state is always a valid shape after any action sequence', () => {
    fc.assert(
      fc.property(fc.array(arbNotificationAction, { minLength: 1, maxLength: 20 }), (actions) => {
        resetNotificationStore();
        const store = useNotificationStore.getState();

        for (const action of actions) {
          switch (action.type) {
            case 'addNotification':
              store.addNotification(action.notification);
              break;
            case 'markRead':
              store.markRead(action.id);
              break;
          }
        }

        return isValidNotificationShape(useNotificationStore.getState());
      })
    );
  });

  test('notificationStore: unreadCount never exceeds total notifications', () => {
    fc.assert(
      fc.property(fc.array(arbNotificationAction, { minLength: 1, maxLength: 30 }), (actions) => {
        resetNotificationStore();
        const store = useNotificationStore.getState();

        for (const action of actions) {
          switch (action.type) {
            case 'addNotification':
              store.addNotification(action.notification);
              break;
            case 'markRead':
              store.markRead(action.id);
              break;
          }
        }

        const state = useNotificationStore.getState();
        return state.unreadCount <= state.notifications.length;
      })
    );
  });

  test('agentStore: isOnline always reflects the last setOnline call', () => {
    fc.assert(
      fc.property(
        fc.array(fc.boolean(), { minLength: 1, maxLength: 20 }),
        (booleans) => {
          resetAgentStore();
          const store = useAgentStore.getState();

          for (const online of booleans) {
            store.setOnline(online);
          }

          const lastValue = booleans[booleans.length - 1];
          return useAgentStore.getState().isOnline === lastValue;
        }
      )
    );
  });
});
