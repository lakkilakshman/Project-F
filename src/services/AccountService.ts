/**
 * AccountService
 *
 * Handles account management operations.
 *
 * Requirements: 13.6
 */
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { signOut } from 'firebase/auth';
import { auth, db } from './firebase';
import { USERS } from './collections';

/**
 * Deactivates the user's account in Firestore and signs them out.
 * Sets `deactivated: true` and `updatedAt` on the user doc.
 */
export async function deleteAccount(userId: string): Promise<void> {
  const ref = doc(db, USERS, userId);
  await updateDoc(ref, {
    deactivated: true,
    updatedAt: serverTimestamp(),
  });
  await signOut(auth);
}
