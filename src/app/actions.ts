"use server";

import { distributePlayers, assignPlayerToTeam } from "@/ai/flows/distribute-players";
import type { Player } from "@/lib/data";
import { getPlayers, addPlayer, setPlayers } from "@/services/player-service";

export async function getPlayersAction(): Promise<Player[]> {
  return getPlayers();
}

export async function signUpPlayerAction(
  playerName: string
): Promise<{ player?: Player; error?: string }> {
  const existingPlayers = getPlayers();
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
    addPlayer(newPlayer);
    return { player: newPlayer };
  } catch (error) {
    console.error("Error signing up player:", error);
    return { error: "An error occurred during sign up. Please try again." };
  }
}

export async function randomizeTeamsAction(): Promise<Player[]> {
  const players = getPlayers();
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
    
    setPlayers(randomizedPlayers);
    return randomizedPlayers;
  } catch (error) {
    console.error("Error randomizing teams:", error);
    setPlayers(players); // Return original players on error
    return players;
  }
}

export async function updatePlayerSkillAction(playerName: string, skill: Player['skill']): Promise<Player[]> {
    const players = getPlayers();
    const updatedPlayers = players.map(p => 
      p.name === playerName ? { ...p, skill } : p
    );
    setPlayers(updatedPlayers);
    return updatedPlayers;
}

export async function resetSystemAction(): Promise<void> {
    setPlayers([]);
}
