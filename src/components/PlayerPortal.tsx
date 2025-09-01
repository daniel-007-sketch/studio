"use client";

import { useState, useEffect, useTransition } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { seedInitialPlayers, signUpPlayerAction } from "@/app/actions";
import TeamDisplay from "./TeamDisplay";
import type { Player } from "@/lib/data";
import { Loader2, UserPlus } from "lucide-react";

const PLAYER_DB_KEY = "wagos-league-players";
const CURRENT_PLAYER_KEY = "wagos-league-current-player";

export default function PlayerPortal() {
  const [players, setPlayers] = useState<Player[]>([]);
  const [currentPlayerName, setCurrentPlayerName] = useState<string | null>(null);
  const [playerNameInput, setPlayerNameInput] = useState("");
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();
  
  useEffect(() => {
    const initializePlayers = async () => {
      try {
        const storedPlayers = localStorage.getItem(PLAYER_DB_KEY);
        if (storedPlayers) {
          setPlayers(JSON.parse(storedPlayers));
        } else {
          startTransition(async () => {
            const initialPlayers = await seedInitialPlayers();
            if (initialPlayers.length > 0) {
              setPlayers(initialPlayers);
              localStorage.setItem(PLAYER_DB_KEY, JSON.stringify(initialPlayers));
            }
          });
        }
      } catch (error) {
        console.error("Error initializing from localStorage:", error);
      }
    };
    initializePlayers();

    const storedPlayerName = localStorage.getItem(CURRENT_PLAYER_KEY);
    if (storedPlayerName) {
      setCurrentPlayerName(storedPlayerName);
    }
  }, []);

  const handleSignUp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!playerNameInput.trim()) {
      toast({ title: "Error", description: "Player name cannot be empty.", variant: "destructive" });
      return;
    }

    startTransition(async () => {
      const { player, error } = await signUpPlayerAction(playerNameInput.trim(), players);
      if (error) {
        toast({ title: "Sign Up Failed", description: error, variant: "destructive" });
      } else if (player) {
        const updatedPlayers = [...players, player];
        setPlayers(updatedPlayers);
        setCurrentPlayerName(player.name);
        localStorage.setItem(PLAYER_DB_KEY, JSON.stringify(updatedPlayers));
        localStorage.setItem(CURRENT_PLAYER_KEY, player.name);
        toast({ title: "Welcome!", description: `You have been assigned to Team ${player.team}.` });
        setPlayerNameInput("");
      }
    });
  };

  const handleSignOut = () => {
    localStorage.removeItem(CURRENT_PLAYER_KEY);
    setCurrentPlayerName(null);
    toast({ title: "Signed Out", description: "You have been successfully signed out." });
  };

  const currentPlayer = players.find(p => p.name === currentPlayerName);

  if (isPending && players.length === 0) {
    return (
        <Card className="shadow-lg">
            <CardHeader>
                <CardTitle>Initializing League...</CardTitle>
                <CardDescription>Please wait while we set up the teams for the first time.</CardDescription>
            </CardHeader>
            <CardContent className="flex justify-center items-center p-10">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
            </CardContent>
        </Card>
    );
  }

  if (currentPlayer) {
    return <TeamDisplay player={currentPlayer} allPlayers={players} onSignOut={handleSignOut} />;
  }

  return (
    <Card className="shadow-lg animate-in fade-in-50 duration-500">
      <form onSubmit={handleSignUp}>
        <CardHeader>
          <CardTitle>Join the League</CardTitle>
          <CardDescription>Enter your player name to get assigned to a team.</CardDescription>
        </CardHeader>
        <CardContent>
          <Input
            id="playerName"
            placeholder="Enter your player name"
            value={playerNameInput}
            onChange={(e) => setPlayerNameInput(e.target.value)}
            disabled={isPending}
            className="text-base"
          />
        </CardContent>
        <CardFooter>
          <Button type="submit" disabled={isPending} className="w-full bg-accent hover:bg-accent/90 text-accent-foreground">
            {isPending ? <Loader2 className="animate-spin" /> : <UserPlus />}
            <span>Sign Up & Get Team</span>
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
