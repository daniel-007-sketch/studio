
"use client";

import { useState, useEffect, useTransition } from "react";
import type { Player, SkillLevel } from "@/lib/data";
import { randomizeTeamsAction, getPlayersAction, resetSystemAction, updatePlayerSkillAction } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import Logo from "@/components/Logo";
import { Loader2, LogIn, LogOut, RefreshCw, ShieldCheck, User, KeyRound, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import Link from 'next/link';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"


const ADMIN_AUTH_KEY = "wagos-league-admin-auth";

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  
  const [players, setPlayers] = useState<Player[]>([]);
  const [isPending, startTransition] = useTransition();
  const [isDataLoading, setDataLoading] = useState(true);
  const { toast } = useToast();

  const fetchPlayers = async () => {
    setDataLoading(true);
    const serverPlayers = await getPlayersAction();
    setPlayers(serverPlayers);
    setDataLoading(false);
  };

  useEffect(() => {
    if (sessionStorage.getItem(ADMIN_AUTH_KEY) === "true") {
      setIsAuthenticated(true);
      fetchPlayers();
    }
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username === "admin" && password === "password") {
      setIsAuthenticated(true);
      sessionStorage.setItem(ADMIN_AUTH_KEY, "true");
      setError("");
      toast({ title: "Login Successful", description: "Welcome, Admin!" });
      fetchPlayers();
    } else {
      setError("Invalid username or password");
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    sessionStorage.removeItem(ADMIN_AUTH_KEY);
    setUsername("");
    setPassword("");
    setPlayers([]);
    toast({ title: "Logged Out", description: "You have been logged out." });
  };

  const handleRandomize = () => {
    startTransition(async () => {
      const randomizedPlayers = await randomizeTeamsAction();
      setPlayers(randomizedPlayers);
      if(randomizedPlayers.length > 0) {
        toast({ title: "Success!", description: "All player teams have been randomized based on skill." });
      } else {
        toast({ title: "Error", description: "Failed to randomize teams. Please try again.", variant: "destructive" });
      }
    });
  };

  const handleSystemReset = () => {
     startTransition(async () => {
      await resetSystemAction();
      setPlayers([]);
      toast({ title: "System Reset Successful", description: "All player data has been cleared." });
    });
  };
  
  const handleSkillChange = (playerName: string, skill: SkillLevel) => {
    // Optimistically update UI
    const originalPlayers = players;
    const updatedPlayers = players.map(p => 
      p.name === playerName ? { ...p, skill } : p
    );
    setPlayers(updatedPlayers);

    // Call server action
    startTransition(async () => {
      try {
        const result = await updatePlayerSkillAction(playerName, skill);
        setPlayers(result); // Sync with server state
      } catch (error) {
        setPlayers(originalPlayers); // Revert on error
        toast({ title: "Error", description: "Failed to update skill.", variant: "destructive" });
      }
    });
  };


  const teamA = players.filter((p) => p.team === "A");
  const teamB = players.filter((p) => p.team === "B");
  const teamC = players.filter((p) => p.team === "C");
  
  const renderPlayerList = (teamPlayers: Player[]) => (
    <ul className="space-y-2">
      {teamPlayers.map((p) => (
        <li key={p.name} className="p-2 bg-background rounded-md shadow-sm flex items-center justify-between gap-2">
          <span className="truncate">{p.name}</span>
          <Select value={p.skill} onValueChange={(value) => handleSkillChange(p.name, value as SkillLevel)}>
            <SelectTrigger className="w-[110px] h-8 text-xs">
              <SelectValue placeholder="Skill" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="High">High</SelectItem>
              <SelectItem value="Medium">Medium</SelectItem>
              <SelectItem value="Low">Low</SelectItem>
            </SelectContent>
          </Select>
        </li>
      ))}
    </ul>
  );

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-4">
        <Card className="w-full max-w-sm shadow-2xl">
          <form onSubmit={handleLogin}>
            <CardHeader className="text-center">
              <div className="flex justify-center items-center gap-2 mb-2">
                <Logo className="h-8 w-8 text-primary" />
                <CardTitle className="text-2xl">Wagos League</CardTitle>
              </div>
              <CardDescription>Admin Panel Login</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  className="pl-9"
                />
              </div>
              <div className="relative">
                <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="pl-9"
                />
              </div>
              {error && <p className="text-sm text-destructive text-center">{error}</p>}
            </CardContent>
            <CardFooter className="flex flex-col gap-4">
              <Button type="submit" className="w-full bg-accent hover:bg-accent/90">
                <LogIn />
                <span>Login</span>
              </Button>
               <Link href="/" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                Back to Player Portal
              </Link>
            </CardFooter>
          </form>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center bg-background p-4 sm:p-6 md:p-8">
      <div className="w-full max-w-6xl">
        <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-3">
                <ShieldCheck className="h-10 w-10 text-primary" />
                <h1 className="text-3xl font-bold">Admin Dashboard</h1>
            </div>
          <Button onClick={handleLogout} variant="outline" size="sm">
            <LogOut className="mr-2 h-4 w-4" />
            Logout
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle>Manual Team Randomization</CardTitle>
                <CardDescription>
                  This will re-assign every player to a new team, balancing for skill. This action is irreversible.
                </CardDescription>
              </CardHeader>
              <CardFooter>
                <Button onClick={handleRandomize} disabled={isPending || players.length === 0} className="bg-accent hover:bg-accent/90 text-accent-foreground">
                  {isPending ? <Loader2 className="animate-spin" /> : <RefreshCw />}
                  <span>Randomize All Teams Now</span>
                </Button>
              </CardFooter>
            </Card>

            <Card className="shadow-lg border-destructive/50">
              <CardHeader>
                <CardTitle className="text-destructive">System Reset</CardTitle>
                <CardDescription>
                  This will permanently delete all players from the league. This action cannot be undone.
                </CardDescription>
              </CardHeader>
              <CardFooter>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="destructive" disabled={players.length === 0}>
                      <Trash2 />
                      <span>Delete All Players</span>
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This action cannot be undone. This will permanently delete all players from the league.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={handleSystemReset}>
                        Yes, delete all players
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </CardFooter>
            </Card>
        </div>

        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>Current Player Roster</CardTitle>
            <CardDescription>A list of all players and their current teams. Total Players: {players.length}</CardDescription>
          </CardHeader>
          <CardContent>
            {isDataLoading ? (
               <div className="text-center text-muted-foreground py-12 border-2 border-dashed rounded-lg">
                    <Loader2 className="animate-spin mx-auto h-8 w-8" />
                    <p>Loading Players...</p>
                </div>
            ) : players.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="border rounded-lg p-4 bg-muted/30">
                  <h3 className="font-bold text-lg mb-3 flex justify-between items-center">
                    <span>Team A</span>
                    <Badge variant="default" className="bg-primary text-primary-foreground">{teamA.length}</Badge>
                  </h3>
                  {renderPlayerList(teamA)}
                </div>
                <div className="border rounded-lg p-4 bg-muted/30">
                  <h3 className="font-bold text-lg mb-3 flex justify-between items-center">
                    <span>Team B</span>
                    <Badge variant="default" className="bg-accent text-accent-foreground">{teamB.length}</Badge>
                  </h3>
                  {renderPlayerList(teamB)}
                </div>
                <div className="border rounded-lg p-4 bg-muted/30">
                  <h3 className="font-bold text-lg mb-3 flex justify-between items-center">
                    <span>Team C</span>
                    <Badge variant="destructive">{teamC.length}</Badge>
                  </h3>
                  {renderPlayerList(teamC)}
                </div>
              </div>
            ) : (
                <div className="text-center text-muted-foreground py-12 border-2 border-dashed rounded-lg">
                    <p>No players in the league yet.</p>
                    <p className="text-sm">Players will appear here once they sign up.</p>
                </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
