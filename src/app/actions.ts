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
  players: Player[]
): Promise<Player[]> {
  try {
    // We only need to send name and skill to the AI
    const playersForAI = players.map(p => ({ name: p.name, skill: p.skill }));
    const result = await distributePlayers({ players: playersForAI });

    // The AI returns assignments. We need to merge this back with the original
    // players array to preserve skill levels in the final returned data.
    const randomizedPlayers: Player[] = players.map(p => {
      const assignment = result.assignments.find(a => a.playerName === p.name);
      return {
        ...p, // Keep original player data like skill
        team: assignment ? assignment.teamName : p.team, // Update team if assignment exists
      };
    });
    
    return randomizedPlayers;
  } catch (error) {
    console.error("Error randomizing teams:", error);
    return [];
  }
}
