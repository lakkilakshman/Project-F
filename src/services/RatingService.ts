/**
 * RatingService
 *
 * Handles submitting ratings for parcels and travellers.
 *
 * Requirements: 12.8
 */
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from './firebase';
import { RATINGS } from './collections';

/**
 * Submits a star rating for a parcel/traveller.
 * stars must be an integer in [1, 5].
 */
export async function submitRating(
  parcelId: string,
  travellerId: string,
  raterId: string,
  stars: number,
): Promise<void> {
  if (!Number.isInteger(stars) || stars < 1 || stars > 5) {
    throw new Error('Rating must be an integer between 1 and 5.');
  }

  await addDoc(collection(db, RATINGS), {
    parcelId,
    travellerId,
    raterId,
    stars,
    createdAt: serverTimestamp(),
  });
}
