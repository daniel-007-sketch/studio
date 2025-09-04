"use server";

import { distributePlayers, assignPlayerToTeam } from "@/ai/flows/distribute-players";
import type { Player } from "@/lib/data";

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
      skill: "Medium", // Default skill level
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
    // This action only returns names and teams. Skill levels need to be preserved from the original players list.
    // The component calling this will need to merge the results.
    const players: Player[] = result.assignments.map(a => ({
        name: a.playerName,
        team: a.teamName,
        skill: "Medium" // Placeholder, should be updated in component
    }));
    return players;
  } catch (error) {
    console.error("Error randomizing teams:", error);
    return [];
  }
}
