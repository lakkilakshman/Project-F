# Design Document: Foxigo App

## Overview

Foxigo is a peer-to-peer parcel coordination mobile application for iOS and Android built with React Native (Expo). It connects Senders with Travellers who carry parcels along their existing journeys, supported by Pickup Agents and Drop Agents who handle local handovers. A single app serves all four roles; users may hold multiple roles and switch between them.

The system is built on Firebase (Auth, Firestore, Storage, Cloud Messaging, Cloud Functions) with a React Native Expo frontend. Real-time updates are delivered via Firestore listeners. Push notifications are delivered via FCM. Identity verification is enforced before any parcel activity is permitted.

### Key Design Goals

- Single codebase for all roles with role-based navigation
- Mandatory identity verification gate before parcel activity
- Real-time parcel status updates via Firestore listeners
- Secure OTP-based handover authentication
- Dark-themed UI with #FF6B00 primary and #0D0D0D background

---

## Architecture

```mermaid
graph TD
    subgraph Mobile App (Expo / React Native)
        UI[Screens & Components]
        NAV[Navigation Layer]
        STORE[Zustand Stores]
        SVC[Service Layer]
        HOOKS[Custom Hooks]
    end

    subgraph Firebase
        AUTH[Firebase Auth\nPhone OTP]
        FS[Firestore\nDatabase]
        STOR[Firebase Storage\nImages]
        FCM[Firebase Cloud Messaging]
        CF[Cloud Functions]
    end

    UI --> NAV
    UI --> STORE
    UI --> HOOKS
    HOOKS --> SVC
    SVC --> AUTH
    SVC --> FS
    SVC --> STOR
    SVC --> FCM
    CF --> FS
    CF --> FCM
    FS -->|Real-time listeners| HOOKS
```

### Architectural Layers

1. **Screens & Components** — React Native UI, role-specific screens, shared components
2. **Navigation Layer** — React Navigation stack/tab navigators, auth guard, verification gate
3. **Zustand Stores** — Client-side state for auth, parcels, agent tasks, notifications
4. **Service Layer** — Firebase SDK wrappers (AuthService, ParcelService, etc.)
5. **Custom Hooks** — Real-time listeners, connectivity detection
6. **Cloud Functions** — OTP generation, status transition validation, agent assignment, FCM dispatch

---

## Components and Interfaces

### Navigation Structure

```
RootNavigator
├── AuthStack (unauthenticated)
│   ├── SplashScreen
│   ├── PhoneAuthScreen
│   ├── OTPScreen
│   ├── RoleSelectionScreen
│   ├── VerificationIntroScreen
│   ├── IDUploadScreen
│   ├── SelfieScreen
│   └── LegalNameScreen
└── AppStack (authenticated)
    ├── BottomTabNavigator (role-scoped)
    │   ├── Sender/Receiver tabs: Dashboard, My Parcels, Incoming, History
    │   ├── Traveller tabs: Dashboard, Available Parcels, Active Deliveries, Earnings
    │   └── Agent tabs: Dashboard, Assigned Tasks, Pending Handovers, Earnings
    └── Modal/Stack screens
        ├── CreateParcelScreen (5-step)
        ├── ParcelTrackingScreen
        ├── AddTravelPlanScreen
        ├── TaskDetailScreen
        ├── DeliveryConfirmationScreen
        ├── DeliverySuccessScreen
        └── ProfileScreen
```

### Shared Components

| Component | Props | Purpose |
|---|---|---|
| `FoxLogo` | `size`, `color` | SVG geometric fox logo |
| `VerificationBadge` | `status: VerificationStatus` | Coloured status badge |
| `RoleSwitcher` | — | Pill selector reading from authStore |
| `OTPInput` | `onComplete(code)` | Four-digit auto-advance input |
| `StepIndicator` | `total`, `current` | Multi-step progress bar |
| `StatusTimeline` | `statuses`, `current` | Ordered parcel lifecycle display |
| `SkeletonCard` | `height?` | Animated shimmer placeholder |
| `EmptyState` | `icon`, `title`, `message` | Empty list illustration |
| `ConfirmModal` | `title`, `body`, `onConfirm`, `onCancel` | Destructive action confirmation |
| `ConnectivityBanner` | — | Offline warning banner |

### Service Interfaces

```typescript
interface AuthService {
  sendOTP(phone: string): Promise<void>
  verifyOTP(phone: string, code: string): Promise<Session>
  getSession(): Promise<Session | null>
  signOut(): Promise<void>
}

interface VerificationService {
  submit(userId: string, frontUrl: string, backUrl: string, selfieUrl: string, legalName: string): Promise<void>
  getStatus(userId: string): Promise<VerificationStatus>
}

interface ParcelService {
  createParcel(data: CreateParcelInput): Promise<Parcel>
  getParcel(id: string): Promise<Parcel>
  listParcels(userId: string, role: Role): Promise<Parcel[]>
  updateStatus(id: string, status: ParcelStatus, meta: StatusMeta): Promise<void>
  subscribeToParcel(id: string, callback: (parcel: Parcel) => void): Unsubscribe
}

interface TravelService {
  createTravelPlan(data: CreateTravelPlanInput): Promise<TravelPlan>
  listTravelPlans(userId: string): Promise<TravelPlan[]>
  getMatchingParcels(planId: string): Promise<Parcel[]>
}

interface AgentService {
  setOnlineStatus(agentId: string, online: boolean): Promise<void>
  getAssignedTasks(agentId: string): Promise<Task[]>
  subscribeToTasks(agentId: string, callback: (tasks: Task[]) => void): Unsubscribe
  completeTask(taskId: string, otp: string, photoUrl: string): Promise<void>
}

interface NotificationService {
  requestPermission(): Promise<boolean>
  getFCMToken(): Promise<string>
  saveFCMToken(userId: string, token: string): Promise<void>
  subscribeToNotifications(userId: string, callback: (n: Notification) => void): Unsubscribe
}

interface RatingService {
  submitRating(parcelId: string, travellerId: string, stars: number): Promise<void>
}

interface AccountService {
  deleteAccount(userId: string): Promise<void>
}
```

---

## Data Models

### Firestore Collections

#### `users/{userId}`
```typescript
interface User {
  id: string
  phone: string                    // E.164 format
  legalName?: string
  roles: Role[]                    // subset of [SENDER, RECEIVER, TRAVELLER, PICKUP_AGENT, DROP_AGENT]
  verificationStatus: VerificationStatus
  fcmToken?: string
  createdAt: Timestamp
  isActive: boolean
}
```

#### `parcels/{parcelId}`
```typescript
interface Parcel {
  id: string
  senderId: string
  receiverId?: string
  origin: string
  destination: string
  category: string
  weight: number
  size: string
  pickupMethod: 'DIRECT' | 'VIA_AGENT'
  deliveryMethod: 'DIRECT' | 'VIA_AGENT'
  preferredDate: Timestamp
  offeredPrice: number             // must be > 0
  status: ParcelStatus
  otp: string                      // 4-digit, server-generated
  assignedTravellerId?: string
  assignedPickupAgentId?: string
  assignedDropAgentId?: string
  createdAt: Timestamp
  updatedAt: Timestamp
}
```

#### `travelPlans/{planId}`
```typescript
interface TravelPlan {
  id: string
  travellerId: string
  origin: string
  destination: string
  travelDate: Timestamp
  transportMode: TransportMode     // BUS | TRAIN | FLIGHT | CAR
  capacity: number                 // 1–100
  createdAt: Timestamp
}
```

#### `verifications/{userId}`
```typescript
interface Verification {
  userId: string
  frontImageUrl: string
  backImageUrl: string
  selfieUrl: string
  legalName: string
  status: VerificationStatus       // NOT_VERIFIED | PENDING | VERIFIED | REJECTED
  submittedAt: Timestamp
  reviewedAt?: Timestamp
}
```

#### `tasks/{taskId}`
```typescript
interface Task {
  id: string
  parcelId: string
  assignedAgentId: string
  agentType: 'PICKUP' | 'DROP'
  status: 'PENDING' | 'COMPLETED'
  otp: string
  photoUrl?: string
  completedAt?: Timestamp
  createdAt: Timestamp
}
```

#### `ratings/{ratingId}`
```typescript
interface Rating {
  id: string
  parcelId: string
  travellerId: string
  stars: number                    // integer 1–5
  createdAt: Timestamp
}
```

#### `notifications/{notificationId}`
```typescript
interface Notification {
  id: string
  userId: string
  type: NotificationType
  title: string
  body: string
  data: Record<string, string>     // deep-link payload
  read: boolean
  createdAt: Timestamp
}
```

### Enums

```typescript
enum VerificationStatus { NOT_VERIFIED, PENDING, VERIFIED, REJECTED }
enum ParcelStatus { CREATED, AT_PICKUP_AGENT, WITH_TRAVELLER, AT_DROP_AGENT, DELIVERED }
enum Role { SENDER, RECEIVER, TRAVELLER, PICKUP_AGENT, DROP_AGENT }
enum TransportMode { BUS, TRAIN, FLIGHT, CAR }
enum NotificationType {
  TRAVELLER_ACCEPTED,
  PARCEL_AT_DROP_AGENT,
  TASK_ASSIGNED,
  PARCEL_MATCH_AVAILABLE
}
```

### Zustand Store Shapes

```typescript
// authStore
interface AuthState {
  user: User | null
  session: Session | null
  activeRole: Role | null
  verificationStatus: VerificationStatus
  setUser(user: User): void
  setSession(session: Session): void
  setActiveRole(role: Role): void
  clearSession(): void
}

// parcelStore
interface ParcelState {
  parcels: Parcel[]
  activeParcel: Parcel | null
  loading: boolean
  setParcels(parcels: Parcel[]): void
  setActiveParcel(parcel: Parcel): void
  updateParcelStatus(id: string, status: ParcelStatus): void
}

// agentStore
interface AgentState {
  tasks: Task[]
  isOnline: boolean
  loading: boolean
  setTasks(tasks: Task[]): void
  setOnline(online: boolean): void
  updateTaskStatus(id: string, status: Task['status']): void
}

// notificationStore
interface NotificationState {
  notifications: Notification[]
  unreadCount: number
  addNotification(n: Notification): void
  markRead(id: string): void
}
```

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Valid phone numbers pass validation; invalid strings fail

*For any* string, if it conforms to E.164 format (e.g. `+[country code][number]`), the phone validation function must return true; for any string that does not conform, it must return false.

**Validates: Requirements 2.9**

---

### Property 2: OTP is always exactly 4 digits

*For any* call to the OTP generation function, the result is an integer in the range [1000, 9999] (i.e. exactly 4 decimal digits).

**Validates: Requirements 2.2**

---

### Property 3: OTP verification after TTL always returns an expiry error

*For any* OTP that was generated more than 5 minutes ago, calling `verifyOTP` with that OTP must return an expiry error, regardless of whether the code itself is correct.

**Validates: Requirements 2.6**

---

### Property 4: Persisted roles equal the selected roles

*For any* non-empty subset of the four role cards that the user selects, the roles persisted to the user's profile are exactly that subset — no more, no less.

**Validates: Requirements 3.4**

---

### Property 5: Submit enabled iff all four verification inputs are non-empty

*For any* combination of `frontUrl`, `backUrl`, `selfieUrl`, and `legalName` values, the Submit button is enabled if and only if all four are non-empty strings.

**Validates: Requirements 4.6**

---

### Property 6: Parcel controls disabled for any non-VERIFIED status

*For any* `VerificationStatus` value that is not `VERIFIED`, all parcel creation and acceptance controls must be in a disabled state.

**Validates: Requirements 5.1, 5.2**

---

### Property 7: Parcel form requires all five steps to be valid before submission

*For any* state of the Create Parcel form, the Submit button is enabled if and only if all five steps have their required fields filled with valid values and the user's `VerificationStatus` is `VERIFIED`.

**Validates: Requirements 7.2, 7.3, 7.5, 7.6, 7.7, 7.8**

---

### Property 8: Offered price is always positive

*For any* parcel that is successfully submitted, `offeredPrice > 0`.

**Validates: Requirements 7.7**

---

### Property 9: Origin and destination are non-empty and distinct

*For any* valid parcel, `origin` and `destination` are both non-empty strings and `origin ≠ destination`.

**Validates: Requirements 7.2**

---

### Property 10: Status timeline ordering is preserved

*For any* rendered `StatusTimeline`, the index of the current step is always greater than the index of all completed steps, and all pending steps have a higher index than the current step.

**Validates: Requirements 8.3, 8.4**

---

### Property 11: OTP is visible only to the authorised user

*For any* parcel tracking screen render, the OTP field is visible if and only if the authenticated `userId` matches `parcel.senderId` or `parcel.receiverId`.

**Validates: Requirements 8.5**

---

### Property 12: Status transitions only move forward in the lifecycle

*For any* parcel, the sequence of `ParcelStatus` values over time must be a prefix of `[CREATED, AT_PICKUP_AGENT, WITH_TRAVELLER, AT_DROP_AGENT, DELIVERED]` — no step may be skipped and no backward transition is permitted.

**Validates: Requirements 8.3, 11.8, 12.5**

---

### Property 13: Travel plan capacity is in [1, 100]

*For any* submitted travel plan, `capacity` is an integer in the range [1, 100].

**Validates: Requirements 10.4**

---

### Property 14: Transport mode is always a valid enum value

*For any* submitted travel plan, `transportMode ∈ {BUS, TRAIN, FLIGHT, CAR}`.

**Validates: Requirements 10.3**

---

### Property 15: Travel plan date is not in the past

*For any* submitted travel plan, `travelDate` is greater than or equal to the current timestamp at the time of submission.

**Validates: Requirements 10.2**

---

### Property 16: "Mark Handed Over" enabled only when OTP matches and photo is present

*For any* task detail screen state, the "Mark Handed Over" button is enabled if and only if the entered OTP matches the task's stored OTP and a non-null, non-empty `photoUrl` is present.

**Validates: Requirements 11.7**

---

### Property 17: Tasks are only assigned to online agents

*For any* task document in Firestore, the agent identified by `assignedAgentId` must have `isOnline = true` at the time of assignment.

**Validates: Requirements 11.10**

---

### Property 18: Agent online state reflects the last setOnlineStatus call

*For any* sequence of `setOnlineStatus(agentId, online)` calls, `agentStore.isOnline` equals the `online` argument of the most recent call.

**Validates: Requirements 11.1**

---

### Property 19: DELIVERED status requires correct OTP

*For any* call to `updateStatus(id, DELIVERED, meta)`, the operation succeeds if and only if `meta.otp` matches the stored OTP for that parcel.

**Validates: Requirements 12.5, 12.6**

---

### Property 20: Rating value is always an integer in [1, 5]

*For any* call to `submitRating`, the `stars` value must be an integer in [1, 5]; any value outside this range or any non-integer must be rejected.

**Validates: Requirements 12.7**

---

### Property 21: After deleteAccount, getSession returns null

*For any* user, after `AccountService.deleteAccount(userId)` completes successfully, `AuthService.getSession()` returns `null`.

**Validates: Requirements 13.6**

---

### Property 22: FCM token stored equals the input token

*For any* `(userId, token)` pair, after `NotificationService.saveFCMToken(userId, token)` completes, the token stored in Firestore for that user equals the input `token`.

**Validates: Requirements 14.1**

---

### Property 23: Every notification type maps to exactly one screen

*For any* valid `NotificationType` value in a notification payload, the deep-link handler navigates to a deterministic, non-null screen name.

**Validates: Requirements 14.6**

---

### Property 24: Parcel store reflects the latest Firestore snapshot

*For any* Firestore snapshot emitted by the parcel listener, `parcelStore.activeParcel` reflects the data from that snapshot before the next render cycle.

**Validates: Requirements 15.1, 15.2**

---

### Property 25: Connectivity banner shown iff isConnected is false

*For any* value of `isConnected` returned by `useConnectivity`, the `ConnectivityBanner` is rendered if and only if `isConnected === false`.

**Validates: Requirements 15.4**

---

### Property 26: Active role after switch equals the selected role

*For any* role `R` selected via `RoleSwitcher`, `authStore.activeRole === R` immediately after the selection.

**Validates: Requirements 16.2**

---

### Property 27: Tab navigator renders exactly the tabs for the active role

*For any* `activeRole` value, the bottom tab navigator renders exactly the tab set defined for that role — no more, no fewer.

**Validates: Requirements 16.1, 16.2**

---

### Property 28: Theme tokens are consistent across all components

*For any* component that uses theme tokens, `theme.background === '#0D0D0D'` and `theme.primary === '#FF6B00'`.

**Validates: Requirements 17.1**

---

## Error Handling

### Authentication Errors

| Scenario | Handling |
|---|---|
| Invalid phone format | Field-level validation error before submit; no network call made |
| Incorrect OTP | Inline error message; digits retained; re-entry allowed |
| OTP expired | Expiry message displayed; "Resend OTP" control enabled |
| Network error during OTP send/verify | Toast error; loading state cleared; retry available |

### Verification Errors

| Scenario | Handling |
|---|---|
| Image upload failure | Upload error shown per field; other fields retained; retry button |
| Submission failure | Error message; all form data retained |

### Parcel Errors

| Scenario | Handling |
|---|---|
| Parcel creation failure | Error message; all five steps' data retained |
| Status update failure | Error toast; status not changed in local store |
| Real-time connection lost | `ConnectivityBanner` shown; automatic reconnection attempted |

### Agent Errors

| Scenario | Handling |
|---|---|
| Incorrect OTP on handover | Inline error; re-entry allowed; button remains disabled |
| Photo upload failure | Error message; retry available; button remains disabled |
| `completeTask` failure | Error toast; task status unchanged |

### Account Errors

| Scenario | Handling |
|---|---|
| Delete account failure | Error toast; account not deactivated; user remains on Profile screen |

### General Principles

- All async operations show a loading indicator and disable the triggering control while in-flight
- Network errors surface as non-blocking toasts or inline messages; they never crash the app
- Form data is never cleared on submission failure
- Firestore offline persistence is enabled so the app remains partially functional without connectivity

---

## Testing Strategy

### Dual Testing Approach

Both unit tests and property-based tests are required. They are complementary:

- **Unit tests** verify specific examples, integration points, edge cases, and error conditions
- **Property-based tests** verify universal properties across many randomly generated inputs

### Unit Testing

Framework: **Jest** + **@testing-library/react-native**

Unit tests cover:
- Component rendering and interaction (OTPInput, VerificationBadge, StepIndicator, StatusTimeline)
- Screen-level behaviour (auth flows, verification gate, parcel creation, agent task detail)
- Service layer (AuthService OTP flow, ParcelService CRUD, VerificationService submission)
- Navigation guards (unauthenticated redirect, verification gate redirect)
- Notification tap handler routing

Focus areas:
- Specific examples that demonstrate correct behaviour
- Integration points between components and stores
- Edge cases (empty inputs, boundary values, error states)

### Property-Based Testing

Framework: **fast-check**

Configuration: minimum **100 iterations** per property test.

Each property test must include a comment referencing the design property it validates:

```
// Feature: foxigo-app, Property N: <property_text>
```

Each correctness property in this document is implemented by exactly one property-based test. The 28 properties above map to the following test files:

| Properties | Test File |
|---|---|
| 1, 2, 3 | `__tests__/services/AuthService.pbt.ts` |
| 4 | `__tests__/screens/RoleSelectionScreen.pbt.ts` |
| 5 | `__tests__/screens/LegalNameScreen.pbt.ts` |
| 6, 7 | `__tests__/screens/CreateParcelScreen.pbt.ts` |
| 8, 9 | `__tests__/services/ParcelService.pbt.ts` |
| 10, 11, 12 | `__tests__/components/StatusTimeline.pbt.ts` |
| 13, 14, 15 | `__tests__/screens/AddTravelPlanScreen.pbt.ts` |
| 16, 17, 18 | `__tests__/screens/TaskDetailScreen.pbt.ts` |
| 19, 20 | `__tests__/screens/DeliveryConfirmationScreen.pbt.ts` |
| 21 | `__tests__/services/AccountService.pbt.ts` |
| 22, 23 | `__tests__/services/NotificationService.pbt.ts` |
| 24 | `__tests__/hooks/useParcelListener.pbt.ts` |
| 25 | `__tests__/hooks/useConnectivity.pbt.ts` |
| 26, 27 | `__tests__/navigation/AppStack.pbt.ts` |
| 28 | `__tests__/theme/theme.pbt.ts` |

### Cloud Functions Testing

Framework: **Firebase Emulator Suite** + **Jest**

Tests cover:
- OTP TTL expiry (unit + property)
- Invalid status transition rejection (unit + property)
- Agent assignment selects nearest online agent (unit + property)
- FCM dispatch sends to correct token
