import CountdownTimer from "@/components/CountdownTimer";
import Logo from "@/components/Logo";
import PlayerPortal from "@/components/PlayerPortal";
import { Card, CardContent } from "@/components/ui/card";
import Link from 'next/link';
import { Shield } from 'lucide-react';

export default function Home() {
  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center bg-background p-4 sm:p-6 md:p-8">
      <div className="w-full max-w-2xl mx-auto">
        <div className="flex justify-center items-center gap-4 mb-6">
          <Logo className="h-12 w-12 text-primary" />
          <h1 className="text-4xl md:text-5xl font-bold text-center text-foreground font-headline">
            Wagos League
          </h1>
        </div>

        <Card className="mb-6 border-primary/20 shadow-lg">
          <CardContent className="p-4">
            <CountdownTimer />
          </CardContent>
        </Card>

        <PlayerPortal />
      </div>
      <footer className="absolute bottom-4 right-4">
          <Link href="/admin" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors">
            <Shield size={16} />
            Admin Panel
          </Link>
      </footer>
    </main>
  );
}
