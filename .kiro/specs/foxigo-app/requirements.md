# Requirements Document

## Introduction

Foxigo is a peer-to-peer parcel coordination mobile application for iOS and Android. It connects Senders who need parcels delivered with Travellers who are already making a journey, supported by Pickup Agents and Drop Agents who handle local handovers. The platform enforces mandatory identity verification for community safety before any parcel activity is permitted. A single app serves all roles; users may hold multiple roles and switch between them from their profile.

---

## Glossary

- **App**: The Foxigo React Native mobile application running on iOS and Android.
- **Sender**: A user who creates a parcel delivery request.
- **Receiver**: A user who accepts and confirms receipt of a parcel; may be the same person as the Sender or a designated contact.
- **Traveller**: A user who registers a travel plan and accepts parcels to carry along their route.
- **Pickup_Agent**: A user who collects a parcel from the Sender and holds it until the Traveller collects it.
- **Drop_Agent**: A user who receives a parcel from the Traveller and holds it until the Receiver collects it.
- **Admin**: A web-only administrator role; no mobile UI is required.
- **Parcel**: A physical item registered in the App for peer-to-peer delivery.
- **Travel_Plan**: A registered journey created by a Traveller specifying route, date, transport mode, and capacity.
- **OTP**: A one-time password used to authenticate handover events between parties.
- **Verification_Status**: One of four states — NOT_VERIFIED, PENDING, VERIFIED, REJECTED — assigned to a user after identity document review.
- **Identity_Verification**: The process of uploading a government-issued ID (front and back) and a selfie, plus entering a legal name, for community safety purposes. This is not government KYC.
- **FCM**: Firebase Cloud Messaging, used for push notifications.
- **Parcel_Status**: The lifecycle state of a Parcel — one of: CREATED, AT_PICKUP_AGENT, WITH_TRAVELLER, AT_DROP_AGENT, DELIVERED.
- **Role_Switcher**: A UI control allowing a user to change their active role within the App.
- **Verification_Badge**: A visual indicator displayed on a user's profile and dashboard reflecting their current Verification_Status.
- **Session**: An authenticated user session established after successful OTP login.

---

## Requirements

### Requirement 1: Splash Screen and Onboarding Introduction

**User Story:** As a new user, I want to see the Foxigo brand and understand the app's purpose, so that I feel confident before signing up.

#### Acceptance Criteria

1. THE App SHALL display the Foxigo geometric fox logo and "Foxigo" wordmark on the splash screen at launch.
2. THE App SHALL display the tagline "Peer-to-Peer Parcel Coordination" on the splash screen.
3. WHEN the splash screen finishes loading, THE App SHALL display a "Continue" button that navigates to the Authentication screen.
4. WHILE the App is determining an existing Session, THE App SHALL display the splash screen without the "Continue" button.
5. WHEN an existing valid Session is detected, THE App SHALL navigate directly to the appropriate role dashboard, bypassing the splash and authentication screens.

---

### Requirement 2: Phone Number Authentication

**User Story:** As a user, I want to sign in using my phone number and a one-time password, so that I can access the App securely without a password.

#### Acceptance Criteria

1. THE App SHALL provide a phone number input field with a country code selector on the Authentication screen.
2. WHEN the user submits a valid phone number, THE Authentication_Service SHALL send a 4-digit OTP to that phone number.
3. WHEN the OTP is sent, THE App SHALL display an OTP entry screen with four individual digit input fields.
4. WHEN the user enters the correct 4-digit OTP within 5 minutes, THE Authentication_Service SHALL create an authenticated Session and navigate the user to the next required screen.
5. IF the user enters an incorrect OTP, THEN THE App SHALL display an inline error message and allow re-entry without clearing previously entered digits.
6. IF the OTP expires before entry, THEN THE App SHALL display an expiry message and enable a "Resend OTP" control.
7. WHEN the user activates "Resend OTP", THE Authentication_Service SHALL issue a new OTP and reset the expiry timer.
8. WHILE an OTP send or verification request is in progress, THE App SHALL display a loading indicator and disable the submit control.
9. IF the phone number format is invalid, THEN THE App SHALL display a field-level validation error before submitting.

---

### Requirement 3: Role Selection

**User Story:** As a new user, I want to select one or more roles that describe how I will use the App, so that I see the relevant features for my needs.

#### Acceptance Criteria

1. THE App SHALL display four role cards on the Role Selection screen: "Send Parcel", "Travel & Earn", "Pickup Agent", and "Drop Agent".
2. THE App SHALL allow the user to select multiple role cards simultaneously.
3. WHEN at least one role card is selected, THE App SHALL enable the "Continue" button.
4. WHEN the user activates "Continue" with roles selected, THE App SHALL persist the selected roles to the user's profile and navigate to the Identity Verification screen.
5. IF no role card is selected and the user activates "Continue", THEN THE App SHALL display an inline error prompting role selection.

---

### Requirement 4: Identity Verification Submission

**User Story:** As a user, I want to submit my identity documents for verification, so that the community can trust me as a participant.

#### Acceptance Criteria

1. THE App SHALL display a verification introduction screen explaining that verification is for community safety and is not government KYC, before presenting the document upload form.
2. THE App SHALL require the user to upload a front image of a government-issued ID.
3. THE App SHALL require the user to upload a back image of a government-issued ID.
4. THE App SHALL require the user to upload a selfie image.
5. THE App SHALL require the user to enter their full legal name.
6. WHEN all four inputs are provided, THE App SHALL enable the "Submit" button.
7. WHEN the user submits the verification form, THE Verification_Service SHALL create a verification record with status PENDING and navigate the user to the dashboard.
8. IF an image upload fails, THEN THE App SHALL display an upload error and allow the user to retry without losing other entered data.
9. THE App SHALL display the disclaimer: "This verification is for community safety and is not government KYC." on the submission screen.

---

### Requirement 5: Verification Status Enforcement

**User Story:** As a platform operator, I want parcel activity to be restricted to verified users, so that the community remains safe and trustworthy.

#### Acceptance Criteria

1. WHILE a user's Verification_Status is NOT_VERIFIED, THE App SHALL display a locked state on all parcel creation and acceptance controls with a prompt to complete verification.
2. WHILE a user's Verification_Status is PENDING, THE App SHALL display a "Verification Pending" badge and disable parcel creation and acceptance controls.
3. WHILE a user's Verification_Status is VERIFIED, THE App SHALL display a green "Verified" Verification_Badge and enable all parcel creation and acceptance controls.
4. WHILE a user's Verification_Status is REJECTED, THE App SHALL display a "Verification Rejected" state with a re-upload call-to-action that navigates to the Identity Verification submission screen.
5. THE App SHALL display the Verification_Badge on the user's dashboard header and profile screen at all times.

---

### Requirement 6: Sender / Receiver Dashboard

**User Story:** As a Sender or Receiver, I want a dashboard that gives me quick access to my parcel activity, so that I can manage deliveries efficiently.

#### Acceptance Criteria

1. THE App SHALL display the Verification_Badge in the dashboard header for the active user.
2. THE App SHALL display a Role_Switcher control on the dashboard allowing the user to change their active role.
3. THE App SHALL display a notification icon in the dashboard header that navigates to the Notifications screen.
4. THE App SHALL display action cards for: "Create Parcel", "My Parcels", "Incoming Parcels", and "Parcel History".
5. WHILE a user's Verification_Status is not VERIFIED, THE App SHALL render the "Create Parcel" card in a disabled/locked visual state.
6. WHEN the dashboard data is loading, THE App SHALL display skeleton screen placeholders in place of the action cards.
7. WHEN no parcels exist for a given card category, THE App SHALL display an empty state illustration with contextual guidance text.

---

### Requirement 7: Create Parcel Flow

**User Story:** As a verified Sender, I want to create a parcel delivery request in a guided multi-step flow, so that I can provide all necessary details accurately.

#### Acceptance Criteria

1. THE App SHALL present the Create Parcel flow as five sequential steps with a visible step progress indicator.
2. THE App SHALL require the user to enter an origin city and a destination city in Step 1 (Route).
3. THE App SHALL require the user to select a parcel category, enter weight, and enter size in Step 2 (Parcel Details).
4. THE App SHALL display a restricted items notice in Step 2 before the user can proceed.
5. THE App SHALL require the user to select a pickup method — "Direct" or "Via Pickup Agent" — in Step 3.
6. THE App SHALL require the user to select a delivery method — "Direct" or "Via Drop Agent" — in Step 4.
7. THE App SHALL require the user to enter a preferred delivery date and an offered price in Step 5.
8. WHEN all required fields across all five steps are complete and the user's Verification_Status is VERIFIED, THE App SHALL enable the final "Submit" button.
9. IF the user's Verification_Status is not VERIFIED, THEN THE App SHALL disable the "Submit" button and display a verification prompt.
10. WHEN the user submits a valid parcel creation form, THE Parcel_Service SHALL create a Parcel record with status CREATED and navigate the user to the Parcel Tracking screen for that Parcel.
11. IF a parcel submission fails, THEN THE App SHALL display an error message and retain all entered form data.

---

### Requirement 8: Parcel Tracking

**User Story:** As a Sender or Receiver, I want to track the status of a parcel in real time, so that I know where my item is at every stage.

#### Acceptance Criteria

1. THE App SHALL display a parcel summary card showing parcel category, route, and offered price on the Parcel Tracking screen.
2. THE App SHALL display the assigned Traveller's name and rating, and the assigned agents' names, once assigned.
3. THE App SHALL display a status timeline with the following ordered states: CREATED → AT_PICKUP_AGENT → WITH_TRAVELLER → AT_DROP_AGENT → DELIVERED.
4. THE App SHALL highlight the current Parcel_Status step in the timeline and visually distinguish completed steps from pending steps.
5. THE App SHALL display the secure OTP for the parcel on the tracking screen, visible only to the authorised Sender or Receiver.
6. THE App SHALL display a "Chat" button that opens a conversation with the assigned Traveller.
7. WHEN the Parcel_Status changes, THE App SHALL update the timeline in real time without requiring a manual refresh.

---

### Requirement 9: Traveller Dashboard

**User Story:** As a Traveller, I want a dashboard that shows my travel plans, available parcels, and earnings, so that I can manage my delivery activity.

#### Acceptance Criteria

1. THE App SHALL display action cards for: "Add Travel Plan", "Available Parcels", "Active Deliveries", and "Earnings" on the Traveller Dashboard.
2. WHEN the dashboard data is loading, THE App SHALL display skeleton screen placeholders.
3. WHEN no travel plans or parcels exist for a given card category, THE App SHALL display an empty state with contextual guidance.

---

### Requirement 10: Add Travel Plan

**User Story:** As a Traveller, I want to register a travel plan with my route and capacity, so that Senders can match their parcels to my journey.

#### Acceptance Criteria

1. THE App SHALL require the user to enter an origin city and a destination city for the Travel_Plan.
2. THE App SHALL require the user to select a travel date and time using a date/time picker.
3. THE App SHALL require the user to select a transport mode from: Bus, Train, Flight, Car.
4. THE App SHALL require the user to set a capacity value using a slider control.
5. WHEN all required fields are complete, THE App SHALL enable the "Submit" button.
6. WHEN the user submits a valid Travel_Plan, THE Travel_Service SHALL create the Travel_Plan record and navigate the user back to the Traveller Dashboard.
7. IF a Travel_Plan submission fails, THEN THE App SHALL display an error message and retain all entered form data.

---

### Requirement 11: Pickup Agent and Drop Agent Dashboard

**User Story:** As a Pickup Agent or Drop Agent, I want a live dashboard that shows assigned tasks and allows me to manage handovers, so that I can fulfil my role efficiently.

#### Acceptance Criteria

1. THE App SHALL display an Online/Offline toggle on the Agent Dashboard.
2. WHILE the agent's toggle is set to Online, THE App SHALL display a pulsing orange "Online" indicator.
3. WHEN a new task is assigned and the agent's toggle is Online and the App is in the foreground, THE App SHALL push the task to the dashboard in real time.
4. WHEN a new task is assigned and the App is in the background or closed, THE App SHALL deliver a push notification via FCM.
5. THE App SHALL display action cards for: "Assigned Tasks", "Pending Handovers", "Completed Tasks", and "Earnings".
6. THE App SHALL display task detail including parcel information, an OTP input field, a photo upload control, and a "Mark Handed Over" button.
7. WHEN the agent enters the correct OTP and uploads a photo, THE App SHALL enable the "Mark Handed Over" button.
8. WHEN the agent activates "Mark Handed Over", THE Parcel_Service SHALL update the Parcel_Status to the next appropriate state and record the handover timestamp and photo.
9. IF the OTP entered by the agent is incorrect, THEN THE App SHALL display an inline error and allow re-entry.
10. THE App SHALL assign tasks to agents based on location proximity and availability status.

---

### Requirement 12: Receiver Parcel Confirmation

**User Story:** As a Receiver, I want to confirm receipt of my parcel using an OTP, so that the delivery is securely completed.

#### Acceptance Criteria

1. WHEN a parcel reaches AT_DROP_AGENT status and is ready for collection, THE App SHALL deliver a push notification to the Receiver.
2. THE App SHALL display an incoming parcel notification screen with parcel details.
3. THE App SHALL display a parcel details screen showing parcel summary, assigned agents, and current status.
4. THE App SHALL provide an OTP confirmation input on the delivery confirmation screen.
5. WHEN the Receiver enters the correct OTP, THE Parcel_Service SHALL update the Parcel_Status to DELIVERED and display a delivery success screen.
6. IF the Receiver enters an incorrect OTP, THEN THE App SHALL display an inline error and allow re-entry.
7. WHEN the delivery success screen is displayed, THE App SHALL prompt the Receiver to rate the experience using a star rating control (1–5 stars).
8. WHEN the Receiver submits a rating, THE Rating_Service SHALL persist the rating against the Parcel and the Traveller.

---

### Requirement 13: Profile and Settings

**User Story:** As a user, I want to manage my profile, roles, and account settings, so that I can keep my information current and control my account.

#### Acceptance Criteria

1. THE App SHALL display the user's name, phone number, and Verification_Badge on the Profile screen.
2. THE App SHALL display a role management section allowing the user to add or remove roles from their profile.
3. THE App SHALL provide navigation links to Privacy Policy and Terms & Conditions documents.
4. THE App SHALL provide a "Contact Support" option that opens the support contact flow.
5. THE App SHALL provide a "Delete Account" option that presents a confirmation modal before proceeding.
6. WHEN the user confirms account deletion, THE Account_Service SHALL deactivate the account and navigate the user to the Authentication screen.
7. IF the user cancels the deletion confirmation modal, THEN THE App SHALL dismiss the modal and return to the Profile screen without making any changes.

---

### Requirement 14: Push Notifications

**User Story:** As a user, I want to receive push notifications for relevant parcel and task events, so that I stay informed even when the App is not open.

#### Acceptance Criteria

1. THE App SHALL request push notification permission from the device on first launch after authentication.
2. THE Notification_Service SHALL send a push notification to the Sender when a Traveller accepts their Parcel.
3. THE Notification_Service SHALL send a push notification to the Receiver when a Parcel reaches AT_DROP_AGENT status.
4. THE Notification_Service SHALL send a push notification to a Pickup_Agent or Drop_Agent when a new task is assigned and the App is not in the foreground.
5. THE Notification_Service SHALL send a push notification to the Traveller when a new Parcel matching their Travel_Plan route becomes available.
6. WHEN the user taps a push notification, THE App SHALL navigate directly to the relevant screen for that notification's context.

---

### Requirement 15: Real-Time Updates

**User Story:** As a user, I want the App to reflect live changes to parcel status and agent assignments without manual refresh, so that I always see accurate information.

#### Acceptance Criteria

1. THE App SHALL maintain a real-time connection (WebSocket or Firebase listener) for Parcel_Status updates while the App is in the foreground.
2. WHEN a Parcel_Status changes, THE App SHALL update the Parcel Tracking timeline within 3 seconds of the change occurring on the server.
3. WHEN a new task is assigned to an Online agent, THE App SHALL display the task on the Agent Dashboard within 3 seconds.
4. IF the real-time connection is lost, THEN THE App SHALL display a connectivity warning and attempt automatic reconnection.
5. WHEN the real-time connection is restored, THE App SHALL synchronise the latest state without requiring a manual refresh.

---

### Requirement 16: Navigation and Role-Based Routing

**User Story:** As a multi-role user, I want the App to show me the correct screens for my active role, so that I am not confused by irrelevant features.

#### Acceptance Criteria

1. THE App SHALL use a bottom tab navigator scoped to the user's active role.
2. WHEN the user switches their active role via the Role_Switcher, THE App SHALL update the bottom tab navigator to reflect the tabs relevant to the new active role.
3. THE App SHALL use a stack navigator for multi-step flows such as Create Parcel, Add Travel Plan, and Identity Verification.
4. WHEN an unauthenticated user attempts to access a protected screen, THE App SHALL redirect to the Authentication screen.
5. WHEN a user with Verification_Status NOT_VERIFIED or PENDING attempts to access a parcel creation or acceptance screen, THE App SHALL display a verification gate screen instead.

---

### Requirement 17: UI Theme and Branding

**User Story:** As a user, I want the App to have a consistent, professional visual identity, so that I trust the platform.

#### Acceptance Criteria

1. THE App SHALL apply a dark UI theme using primary colour #FF6B00 (orange) and background colour #0D0D0D (black) throughout all screens.
2. THE App SHALL display the Foxigo geometric fox logo on the splash screen, authentication screen, and profile screen.
3. THE App SHALL use clean, professional typography that is legible on dark backgrounds at all standard font sizes.
4. THE App SHALL display loading states using skeleton screen placeholders styled to match the dark theme.
5. THE App SHALL display empty states with illustrations and contextual guidance text styled to match the dark theme.
6. THE App SHALL display confirmation modals with trust-focused microcopy before destructive or irreversible actions.
