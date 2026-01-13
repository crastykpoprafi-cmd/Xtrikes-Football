import React, { useState } from "react";
import { useStore } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Lock, User, Activity, Trophy, Calendar } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { format } from "date-fns";

export default function PlayerPanel() {
  const { players, teams, matches, currentSeason } = useStore();
  const [name, setName] = useState('');
  const [pin, setPin] = useState('');
  const [loggedInPlayer, setLoggedInPlayer] = useState<any>(null);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const player = players.find(p => p.name.toLowerCase() === name.toLowerCase() && p.pin === pin);
    if (player) {
      setLoggedInPlayer(player);
      toast.success(`Welcome, ${player.name}`);
    } else {
      toast.error("Invalid Name or PIN");
    }
  };

  if (!loggedInPlayer) {
    return (
      <div className="container min-h-[70vh] flex items-center justify-center px-4">
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
          <Card className="w-full max-w-md bg-card/50 backdrop-blur border-primary/20 shadow-2xl">
            <CardHeader className="text-center">
              <div className="mx-auto w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4 border border-primary/20">
                <User className="w-8 h-8 text-primary" />
              </div>
              <CardTitle className="font-heading text-2xl uppercase tracking-widest">Player Access</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <Input 
                    placeholder="Full Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="h-12"
                  />
                  <Input 
                    type="password" 
                    placeholder="4-digit PIN"
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                    className="h-12 text-center text-xl tracking-[0.5em]"
                    maxLength={4}
                  />
                </div>
                <Button type="submit" className="w-full h-12 font-heading uppercase tracking-widest bg-primary">
                  Enter Locker Room
                </Button>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  const team = teams.find(t => t.id === loggedInPlayer.teamId);
  const nextMatch = matches.find(m => (m.homeTeamId === team?.id || m.awayTeamId === team?.id) && m.status === 'UPCOMING');

  return (
    <div className="container py-8 px-4">
      <div className="flex flex-col md:flex-row items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold font-heading uppercase tracking-tighter">My Stats</h1>
          <p className="text-muted-foreground text-sm uppercase tracking-widest">Season {currentSeason}</p>
        </div>
        <Button variant="ghost" onClick={() => setLoggedInPlayer(null)} className="text-muted-foreground uppercase tracking-widest">Logout</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="md:col-span-1 bg-card/30 border-white/5 overflow-hidden">
          <div className="aspect-square bg-secondary/50 relative flex items-center justify-center">
            {loggedInPlayer.photo ? <img src={loggedInPlayer.photo} alt={loggedInPlayer.name} className="w-full h-full object-cover" /> : <User className="w-32 h-32 text-muted-foreground/20" />}
            <div className="absolute bottom-4 left-4 bg-primary text-primary-foreground font-black font-heading px-4 py-1 rounded text-2xl">
              #{loggedInPlayer.number}
            </div>
          </div>
          <CardContent className="p-6">
            <h2 className="text-2xl font-bold font-heading uppercase mb-1">{loggedInPlayer.name}</h2>
            <p className="text-primary font-bold uppercase tracking-widest text-sm mb-4">{loggedInPlayer.position}</p>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between py-2 border-b border-white/5">
                <span className="text-muted-foreground">Team</span>
                <span className="font-bold">{team?.name}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-white/5">
                <span className="text-muted-foreground">Nationality</span>
                <span className="font-bold">{loggedInPlayer.nationality || 'N/A'}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-white/5">
                <span className="text-muted-foreground">Category</span>
                <span className="font-bold">{loggedInPlayer.category}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="md:col-span-2 space-y-6">
          <div className="grid grid-cols-3 gap-4">
            <Card className="bg-primary/10 border-primary/20">
              <CardContent className="p-4 text-center">
                <Activity className="w-5 h-5 text-primary mx-auto mb-2" />
                <div className="text-3xl font-black font-heading">{loggedInPlayer.goals}</div>
                <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Goals</div>
              </CardContent>
            </Card>
            <Card className="bg-primary/10 border-primary/20">
              <CardContent className="p-4 text-center">
                <Activity className="w-5 h-5 text-primary mx-auto mb-2" />
                <div className="text-3xl font-black font-heading">{loggedInPlayer.assists}</div>
                <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Assists</div>
              </CardContent>
            </Card>
            <Card className="bg-primary/10 border-primary/20">
              <CardContent className="p-4 text-center">
                <Trophy className="w-5 h-5 text-primary mx-auto mb-2" />
                <div className="text-3xl font-black font-heading">{loggedInPlayer.matches}</div>
                <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Apps</div>
              </CardContent>
            </Card>
          </div>

          <Card className="bg-card/50 backdrop-blur border-white/10">
            <CardHeader><CardTitle className="text-sm uppercase tracking-widest font-heading">Upcoming Fixture</CardTitle></CardHeader>
            <CardContent>
              {nextMatch ? (
                <div className="flex items-center justify-between p-4 bg-background/50 rounded-lg">
                  <div className="flex flex-col gap-1">
                    <span className="text-xs text-muted-foreground uppercase">{format(new Date(nextMatch.date), 'PPPP')}</span>
                    <span className="font-bold">{teams.find(t => t.id === nextMatch.homeTeamId)?.name} vs {teams.find(t => t.id === nextMatch.awayTeamId)?.name}</span>
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="font-black font-heading text-xl">{nextMatch.time}</span>
                    <span className="text-[10px] uppercase tracking-widest text-muted-foreground">{nextMatch.venue}</span>
                  </div>
                </div>
              ) : (
                <p className="text-center text-muted-foreground py-4">No upcoming matches scheduled.</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}