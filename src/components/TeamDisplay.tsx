"use client";
import type { Player } from "@/lib/data";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { LogOut, Users } from "lucide-react";
import { ScrollArea } from "./ui/scroll-area";

type TeamDisplayProps = {
  player: Player;
  allPlayers: Player[];
  onSignOut: () => void;
};

const getTeamBadgeVariant = (team: Player['team']): "default" | "secondary" | "destructive" => {
    switch(team) {
        case 'A': return 'default';
        case 'B': return 'secondary';
        case 'C': return 'destructive';
        default: return 'default';
    }
}

const getTeamColor = (team: Player['team']): string => {
    switch(team) {
        case 'A': return 'bg-primary';
        case 'B': return 'bg-purple-400';
        case 'C': return 'bg-red-500';
        default: return 'bg-gray-500';
    }
}


export default function TeamDisplay({ player, allPlayers, onSignOut }: TeamDisplayProps) {
  const teammates = allPlayers.filter(p => p.team === player.team && p.name !== player.name);

  return (
    <Card className="shadow-lg animate-in fade-in-50 duration-500">
      <CardHeader>
        <CardTitle>Welcome, {player.name}!</CardTitle>
        <div className="flex items-center gap-2 pt-2">
            <CardDescription>You are on</CardDescription>
            <Badge 
              className={`text-base px-3 py-1 ${
                player.team === 'A' ? 'bg-primary text-primary-foreground' : 
                player.team === 'B' ? 'bg-accent text-accent-foreground' : 'bg-destructive text-destructive-foreground'
              }`}
            >
              Team {player.team}
            </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <h3 className="font-semibold text-lg mb-3 flex items-center gap-2 text-foreground">
            <Users className="text-primary"/>
            Your Teammates
        </h3>
        <ScrollArea className="h-60 w-full rounded-md border p-4 bg-muted/50">
            {teammates.length > 0 ? (
                <ul className="space-y-3">
                    {teammates.map(teammate => (
                        <li key={teammate.name} className="flex items-center gap-3">
                            <Avatar className="h-9 w-9">
                                <AvatarFallback className={`${getTeamColor(teammate.team)} text-white`}>
                                    {teammate.name.substring(0, 2).toUpperCase()}
                                </AvatarFallback>
                            </Avatar>
                            <span className="font-medium">{teammate.name}</span>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="text-muted-foreground text-center py-8">You are the first on your team!</p>
            )}
        </ScrollArea>
      </CardContent>
      <CardFooter>
        <Button onClick={onSignOut} variant="outline" className="w-full">
            <LogOut />
            <span>Sign Out</span>
        </Button>
      </CardFooter>
    </Card>
  );
}
