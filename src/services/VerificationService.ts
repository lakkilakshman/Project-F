/**
 * VerificationService
 *
 * Handles writing and reading verification records in Firestore.
 *
 * Requirements: 4.7
 */
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { db } from './firebase';
import { VerificationStatus } from '../types';

export interface VerificationRecord {
  userId: string;
  frontUri: string;
  backUri: string;
  selfieUri: string;
  legalName: string;
  status: VerificationStatus;
  createdAt: unknown;
  updatedAt: unknown;
}

/**
 * Submit a verification request.
 * Writes a document to the 'verifications' collection with status PENDING.
 */
export async function submit(
  userId: string,
  frontUri: string,
  backUri: string,
  selfieUri: string,
  legalName: string,
): Promise<void> {
  const ref = doc(db, 'verifications', userId);
  const now = serverTimestamp();
  const record: Omit<VerificationRecord, 'createdAt' | 'updatedAt'> & {
    createdAt: unknown;
    updatedAt: unknown;
  } = {
    userId,
    frontUri,
    backUri,
    selfieUri,
    legalName,
    status: VerificationStatus.PENDING,
    createdAt: now,
    updatedAt: now,
  };
  await setDoc(ref, record, { merge: true });
}

/**
 * Read the current verification status for a user.
 * Returns null if no record exists.
 */
export async function getStatus(userId: string): Promise<VerificationStatus | null> {
  const ref = doc(db, 'verifications', userId);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  const data = snap.data() as Partial<VerificationRecord>;
  return data.status ?? null;
}
