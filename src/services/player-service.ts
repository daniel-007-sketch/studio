import type { Player } from '@/lib/data';

// Use a simple in-memory array to store players on the server.
// Note: This will reset if the server restarts.
let players: Player[] = [];

/**
 * Retrieves the current list of players from the in-memory store.
 * @returns A promise that resolves to an array of all players.
 */
export async function getPlayers(): Promise<Player[]> {
  // Return a copy to prevent direct modification of the in-memory array
  return Promise.resolve([...players]);
}

/**
 * Adds a new player to the in-memory store.
 * @param player - The player object to add.
 */
export async function addPlayer(player: Player): Promise<void> {
  // Avoid duplicate player names
  if (!players.find(p => p.name.toLowerCase() === player.name.toLowerCase())) {
    players.push(player);
  }
  return Promise.resolve();
}

/**
 * Overwrites the entire player list in the in-memory store with a new one.
 * @param newPlayers - An array of players to set as the new list.
 */
export async function setPlayers(newPlayers: Player[]): Promise<void> {
  players = newPlayers;
  return Promise.resolve();
}
