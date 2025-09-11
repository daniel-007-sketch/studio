import type { Player } from '@/lib/data';
import { db } from '@/lib/firebase-admin';

const playersCollection = db.collection('players');

/**
 * Retrieves the current list of players from Firestore.
 * @returns A promise that resolves to an array of all players.
 */
export async function getPlayers(): Promise<Player[]> {
  const snapshot = await playersCollection.get();
  if (snapshot.empty) {
    return [];
  }
  return snapshot.docs.map(doc => doc.data() as Player);
}

/**
 * Adds a new player to the Firestore collection.
 * @param player - The player object to add.
 */
export async function addPlayer(player: Player): Promise<void> {
  await playersCollection.doc(player.name).set(player);
}

/**
 * Overwrites the entire player list in Firestore with a new one.
 * @param newPlayers - An array of players to set as the new list.
 */
export async function setPlayers(newPlayers: Player[]): Promise<void> {
  const batch = db.batch();

  // First, delete all existing players
  const snapshot = await playersCollection.get();
  snapshot.docs.forEach(doc => {
    batch.delete(doc.ref);
  });
  
  // Then, add the new players
  newPlayers.forEach(player => {
    const docRef = playersCollection.doc(player.name);
    batch.set(docRef, player);
  });

  await batch.commit();
}
