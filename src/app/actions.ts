"use server";

import { assignPlayerToTeam } from "@/ai/flows/assign-player-to-team";
import { initialPlayerNames } from "@/lib/data";
import type { Player } from "@/lib/data";

export async function seedInitialPlayers(): Promise<Player[]> {
  try {
    const assignments = initialPlayerNames.map(name => 
      assignPlayerToTeam({ playerName: name, allPlayerNames: initialPlayerNames })
    );
    const results = await Promise.all(assignments);
    
    const players: Player[] = initialPlayerNames.map((name, index) => ({
      name,
      team: results[index].teamName,
    }));
    
    return players;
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
    const assignments = playerNames.map(name => 
      assignPlayerToTeam({ playerName: name, allPlayerNames: playerNames })
    );
    const results = await Promise.all(assignments);
    
    const players: Player[] = playerNames.map((name, index) => ({
      name,
      team: results[index].teamName,
    }));
    
    return players;
  } catch (error) {
    console.error("Error randomizing teams:", error);
    return [];
  }
}
