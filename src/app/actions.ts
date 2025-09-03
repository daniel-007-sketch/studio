"use server";

import { distributePlayers, assignPlayerToTeam } from "@/ai/flows/distribute-players";
import { initialPlayerNames } from "@/lib/data";
import type { Player } from "@/lib/data";

export async function seedInitialPlayers(): Promise<Player[]> {
  try {
    const result = await distributePlayers({ playerNames: initialPlayerNames });
    return result.assignments.map(a => ({ name: a.playerName, team: a.teamName }));
  } catch (error) {
    console.error("Error seeding players:", error);
    return [];
  }
}

export async function signUpPlayerAction(
  playerName: string,
  existingPlayers: Player[]
): Promise<{ player?: Player; error?: string }> {
  if (existingPlayers.find(p => p.name.toLowerCase() === playerName.toLowerCase())) {
    return { error: "Player name already taken. Please choose another." };
  }

  try {
    const allPlayerNames = [...existingPlayers.map(p => p.name), playerName];
    const result = await assignPlayerToTeam({ playerName, allPlayerNames });
    const newPlayer: Player = {
      name: playerName,
      team: result.teamName,
    };
    return { player: newPlayer };
  } catch (error) {
    console.error("Error signing up player:", error);
    return { error: "An error occurred during sign up. Please try again." };
  }
}

export async function randomizeTeamsAction(
  playerNames: string[]
): Promise<Player[]> {
  try {
    const result = await distributePlayers({ playerNames });
    const players: Player[] = result.assignments.map(a => ({
        name: a.playerName,
        team: a.teamName
    }));
    return players;
  } catch (error) {
    console.error("Error randomizing teams:", error);
    return [];
  }
}
