"use client";

import { useState, useEffect, useTransition } from "react";
import type { Player } from "@/lib/data";
import { randomizeTeamsAction } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import Logo from "@/components/Logo";
import { Loader2, LogIn, LogOut, RefreshCw, ShieldCheck, User, KeyRound, Trash2 } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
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

const PLAYER_DB_KEY = "wagos-league-players";
const CURRENT_PLAYER_KEY = "wagos-league-current-player";
const ADMIN_AUTH_KEY = "wagos-league-admin-auth";

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  
  const [players, setPlayers] = useState<Player[]>([]);
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  useEffect(() => {
    if (sessionStorage.getItem(ADMIN_AUTH_KEY) === "true") {
      setIsAuthenticated(true);
    }
    try {
      const storedPlayers = localStorage.getItem(PLAYER_DB_KEY);
      if (storedPlayers) {
        setPlayers(JSON.parse(storedPlayers));
      }
    } catch (error) {
      console.error("Failed to parse players from localStorage", error);
    }
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, use a secure authentication method
    if (username === "admin" && password === "password") {
      setIsAuthenticated(true);
      sessionStorage.setItem(ADMIN_AUTH_KEY, "true");
      setError("");
      toast({ title: "Login Successful", description: "Welcome, Admin!" });
    } else {
      setError("Invalid username or password");
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    sessionStorage.removeItem(ADMIN_AUTH_KEY);
    setUsername("");
    setPassword("");
    toast({ title: "Logged Out", description: "You have been logged out." });
  };

  const handleRandomize = () => {
    startTransition(async () => {
      const playerNames = players.map(p => p.name);
      const newPlayers = await randomizeTeamsAction(playerNames);
      if(newPlayers.length > 0) {
        setPlayers(newPlayers);
        localStorage.setItem(PLAYER_DB_KEY, JSON.stringify(newPlayers));
        toast({ title: "Success!", description: "All player teams have been randomized." });
      } else {
        toast({ title: "Error", description: "Failed to randomize teams. Please try again.", variant: "destructive" });
      }
    });
  };

  const handleSystemReset = () => {
    localStorage.removeItem(PLAYER_DB_KEY);
    localStorage.removeItem(CURRENT_PLAYER_KEY);
    setPlayers([]);
    toast({ title: "System Reset Successful", description: "All player data has been cleared." });
  };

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
      <div className="w-full max-w-4xl">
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

        <Card className="mb-6 shadow-lg">
          <CardHeader>
            <CardTitle>Manual Team Randomization</CardTitle>
            <CardDescription>
              This will re-assign every player to a new team. This action is irreversible.
            </CardDescription>
          </CardHeader>
          <CardFooter>
            <Button onClick={handleRandomize} disabled={isPending} className="bg-accent hover:bg-accent/90 text-accent-foreground">
              {isPending ? <Loader2 className="animate-spin" /> : <RefreshCw />}
              <span>Randomize All Teams Now</span>
            </Button>
          </CardFooter>
        </Card>

        <Card className="mb-6 shadow-lg border-destructive/50">
          <CardHeader>
            <CardTitle className="text-destructive">System Reset</CardTitle>
            <CardDescription>
              This will permanently delete all players from the league. This action cannot be undone.
            </CardDescription>
          </CardHeader>
          <CardFooter>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive">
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

        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>Current Player Roster</CardTitle>
            <CardDescription>A list of all players and their current teams.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="border rounded-lg max-h-96 overflow-auto">
              <Table>
                <TableHeader className="sticky top-0 bg-muted/90">
                  <TableRow>
                    <TableHead>Player Name</TableHead>
                    <TableHead className="text-center">Team</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {players.length > 0 ? (
                    players.map((player) => (
                      <TableRow key={player.name}>
                        <TableCell className="font-medium">{player.name}</TableCell>
                        <TableCell className="text-center">
                          <Badge
                            className={`text-xs ${
                              player.team === 'A' ? 'bg-primary text-primary-foreground' : 
                              player.team === 'B' ? 'bg-accent text-accent-foreground' : 'bg-destructive text-destructive-foreground'
                            }`}
                          >
                            Team {player.team}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={2} className="text-center text-muted-foreground py-8">
                        No players in the league.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
