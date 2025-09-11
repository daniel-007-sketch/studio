import type { Player } from '@/lib/data';

// This is a simple in-memory store.
// A more robust solution would use a database like Firestore.
let players: Player[] = [];

/**
 * Retrieves the current list of players.
 * @returns An array of all players.
 */
export function getPlayers(): Player[] {
  return players;
}

/**
 * Adds a new player to the list.
 * @param player - The player object to add.
 */
export function addPlayer(player: Player): void {
  players.push(player);
}

/**
 * Overwrites the entire player list with a new one.
 * @param newPlayers - An array of players to set as the new list.
 */
export function setPlayers(newPlayers: Player[]): void {
  players = newPlayers;
}
