/**
 * Foxigo Cloud Functions — entry point
 */

import * as admin from 'firebase-admin';

admin.initializeApp();

export { generateOTP } from './otp';
export { onParcelStatusUpdate } from './statusTransitions';
export { assignAgent } from './agentAssignment';
