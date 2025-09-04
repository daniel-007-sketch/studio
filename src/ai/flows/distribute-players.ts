'use server';

/**
 * @fileOverview AI agents for distributing players into teams.
 *
 * - distributePlayers - A function that assigns a list of players to teams A, B, or C, balancing by skill.
 * - assignPlayerToTeam - A function that assigns a single player to a team.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import type { Player } from '@/lib/data';

// Schema for a single player assignment
const PlayerAssignmentSchema = z.object({
  playerName: z.string().describe('The name of the player.'),
  teamName: z.enum(['A', 'B', 'C']).describe('The team the player is assigned to.'),
});

// Input schema for distributing a list of players with their skills
const PlayerWithSkillSchema = z.object({
    name: z.string(),
    skill: z.enum(['High', 'Medium', 'Low']),
});

const DistributePlayersInputSchema = z.object({
  players: z.array(PlayerWithSkillSchema).describe('The list of players with their skill levels to distribute into teams.'),
});
export type DistributePlayersInput = z.infer<typeof DistributePlayersInputSchema>;


// Output schema for distributing a list of players
const DistributePlayersOutputSchema = z.object({
  assignments: z.array(PlayerAssignmentSchema).describe('The list of players with their team assignments.'),
});
export type DistributePlayersOutput = z.infer<typeof DistributePlayersOutputSchema>;

export async function distributePlayers(input: DistributePlayersInput): Promise<DistributePlayersOutput> {
  return distributePlayersFlow(input);
}

const distributePlayersPrompt = ai.definePrompt({
  name: 'distributePlayersPrompt',
  input: {schema: DistributePlayersInputSchema},
  output: {schema: DistributePlayersOutputSchema},
  prompt: `You are a league manager responsible for assigning players to three teams: A, B, and C.

Your task is to assign the following players to a team, ensuring the teams are as balanced as possible based on skill level.

Players:
{{#each players}}
- {{name}} (Skill: {{skill}})
{{/each}}

To ensure teams are balanced, distribute the {{players.length}} players as evenly as possible across teams A, B, and C.
Crucially, you must also distribute the players with 'High' and 'Medium' skill levels as evenly as possible across the three teams. Try to give each team a similar number of highly skilled players.

The output must be a list of all players with their assigned team.`,
});

const distributePlayersFlow = ai.defineFlow(
  {
    name: 'distributePlayersFlow',
    inputSchema: DistributePlayersInputSchema,
    outputSchema: DistributePlayersOutputSchema,
  },
  async input => {
    const {output} = await distributePlayersPrompt(input);
    return output!;
  }
);


// Schemas and flow for assigning a SINGLE player
const AssignPlayerToTeamInputSchema = z.object({
  playerName: z.string().describe('The name of the player to assign to a team.'),
  allPlayerNames: z.array(z.string()).describe('The list of all player names in the league.'),
});
export type AssignPlayerToTeamInput = z.infer<typeof AssignPlayerToTeamInputSchema>;

const AssignPlayerToTeamOutputSchema = z.object({
  teamName: z.enum(['A', 'B', 'C']).describe('The team the player has been assigned to.'),
});
export type AssignPlayerToTeamOutput = z.infer<typeof AssignPlayerToTeamOutputSchema>;

export async function assignPlayerToTeam(input: AssignPlayerToTeamInput): Promise<AssignPlayerToTeamOutput> {
  return assignPlayerToTeamFlow(input);
}

const assignPlayerToTeamPrompt = ai.definePrompt({
  name: 'assignPlayerToTeamPrompt',
  input: {schema: AssignPlayerToTeamInputSchema},
  output: {schema: AssignPlayerToTeamOutputSchema},
  prompt: `You are a league manager responsible for assigning players to teams.
The available teams are A, B, and C.

The full list of players in the league is:
{{#each allPlayerNames}}
- {{this}}
{{/each}}

Your task is to assign the player named '{{{playerName}}}' to a team.

To ensure teams are balanced, distribute players as evenly as possible across teams A, B, and C.
Consider the total number of players ({{allPlayerNames.length}}) and aim for a roughly equal number of players on each team.

Based on this, assign '{{{playerName}}}' to either team A, B, or C. You must only return the assigned team letter.`,
});

const assignPlayerToTeamFlow = ai.defineFlow(
  {
    name: 'assignPlayerToTeamFlow',
    inputSchema: AssignPlayerToTeamInputSchema,
    outputSchema: AssignPlayerToTeamOutputSchema,
  },
  async input => {
    const {output} = await assignPlayerToTeamPrompt(input);
    return output!;
  }
);
