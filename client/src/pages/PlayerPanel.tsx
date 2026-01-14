import React, { useState } from "react";
import { useStore } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { User, Activity, Trophy, Globe, Flame } from "lucide-react";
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
      toast.success(`Welcome back, ${player.name}`);
    } else {
      toast.error("Invalid credentials. Access Denied.");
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
              <CardTitle className="font-heading text-2xl uppercase tracking-widest">Player Entrance</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <Input 
                    placeholder="Player Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="h-12 border-white/10"
                  />
                  <Input 
                    type="password" 
                    placeholder="4-digit PIN"
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                    className="h-12 text-center text-xl tracking-[0.5em] border-white/10"
                    maxLength={4}
                  />
                </div>
                <Button type="submit" className="w-full h-12 font-heading uppercase tracking-widest bg-primary hover:shadow-[0_0_15px_rgba(34,197,94,0.3)]">
                  Unlock Profile
                </Button>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  const isPersonal = loggedInPlayer.category === 'PERSONAL' || loggedInPlayer.category === 'BOTH';
  const team = teams.find(t => t.id === loggedInPlayer.teamId);
  const playerMatches = matches.filter(m => 
    (m.homeTeamId === team?.id || m.awayTeamId === team?.id) && m.status === 'FINISHED'
  );

  const majorLeagues = [
    { name: "English Premier League", country: "England", match: "MUN vs LIV", color: "bg-red-500/10 border-red-500/20" },
    { name: "Spanish La Liga", country: "Spain", match: "FCB vs RMA", color: "bg-yellow-500/10 border-yellow-500/20" },
    { name: "German Bundesliga", country: "Germany", match: "BM vs DOR", color: "bg-black/40 border-white/10" },
    { name: "Italian Serie A", country: "Italy", match: "JUV vs ACM", color: "bg-blue-500/10 border-blue-500/20" },
    { name: "Brazilian Serie A", country: "Brazil", match: "FLA vs SAN", color: "bg-green-500/10 border-green-500/20" },
    { name: "Major League Soccer", country: "USA", match: "INM vs PFT", color: "bg-blue-400/10 border-blue-400/20" },
  ];

  return (
    <div className="container py-8 px-4 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row items-center justify-between mb-8 gap-4 bg-secondary/20 p-6 rounded-xl border border-white/5">
        <div className="flex items-center gap-4">
           <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center border-2 border-primary/50 text-3xl font-black font-heading">
             {loggedInPlayer.photo ? <img src={loggedInPlayer.photo} className="w-full h-full rounded-full object-cover" /> : loggedInPlayer.name.charAt(0)}
           </div>
           <div>
            <h1 className="text-3xl font-bold font-heading uppercase tracking-tighter flex items-center gap-2">
              {loggedInPlayer.name}
              {isPersonal && <Flame className="w-5 h-5 text-orange-500 animate-pulse" />}
            </h1>
            <p className="text-muted-foreground text-sm uppercase tracking-widest font-medium">
              {team?.name} • #{loggedInPlayer.number} • {loggedInPlayer.position}
            </p>
           </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right hidden sm:block">
            <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Current Season</p>
            <p className="font-black font-heading text-xl text-primary">{currentSeason}</p>
          </div>
          <Button variant="outline" size="sm" onClick={() => setLoggedInPlayer(null)} className="border-white/10 hover:bg-destructive hover:text-white">Logout</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Stats & Global Leagues */}
        <div className="lg:col-span-8 space-y-6">
          <div className="grid grid-cols-3 gap-4">
            {[
              { label: 'Season Goals', value: loggedInPlayer.goals, icon: Activity },
              { label: 'Season Assists', value: loggedInPlayer.assists, icon: Trophy },
              { label: 'Appearances', value: loggedInPlayer.matches, icon: User },
            ].map((stat, i) => (
              <Card key={i} className="bg-gradient-to-br from-card to-background border-white/5 shadow-xl">
                <CardContent className="p-6 text-center">
                  <stat.icon className="w-5 h-5 text-primary mx-auto mb-2 opacity-50" />
                  <div className="text-4xl font-black font-heading text-primary">{stat.value}</div>
                  <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold mt-1">{stat.label}</div>
                </CardContent>
              </Card>
            ))}
          </div>

          {isPersonal && (
            <div className="space-y-4">
              <h3 className="font-heading uppercase tracking-widest text-sm flex items-center gap-2">
                <Globe className="w-4 h-4 text-primary" /> Global Match Hub
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {majorLeagues.map((league, i) => (
                  <Card key={i} className={`group ${league.color} backdrop-blur-sm border transition-all hover:scale-[1.02]`}>
                    <CardContent className="p-4 flex items-center justify-between">
                      <div>
                        <p className="text-[10px] uppercase tracking-widest font-bold opacity-60">{league.country}</p>
                        <h4 className="font-heading font-bold uppercase">{league.name}</h4>
                      </div>
                      <div className="text-right">
                        <Badge variant="outline" className="font-mono text-xs border-primary/20 text-primary">
                          {league.match}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Profile Details & Next Match */}
        <div className="lg:col-span-4 space-y-6">
          <Card className="bg-card/30 border-white/10">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs uppercase tracking-widest text-muted-foreground">Profile Overview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center py-2 border-b border-white/5">
                <span className="text-sm text-muted-foreground">Nationality</span>
                <span className="font-bold">{loggedInPlayer.nationality || 'Local'}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-white/5">
                <span className="text-sm text-muted-foreground">Category</span>
                <Badge className={isPersonal ? 'bg-orange-500/20 text-orange-500 border-orange-500/20' : 'bg-primary/20 text-primary border-primary/20'}>
                  {loggedInPlayer.category}
                </Badge>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-white/5">
                <span className="text-sm text-muted-foreground">Birth Date</span>
                <span className="font-bold">{loggedInPlayer.dob ? format(new Date(loggedInPlayer.dob), 'MMM d, yyyy') : 'N/A'}</span>
              </div>
              {loggedInPlayer.category !== 'VITAL' && matches.find(m => m.category === 'PERSONAL' && (m.homeTeamId === team?.id || m.awayTeamId === team?.id)) && (
                <div className="mt-4 pt-4 border-t border-white/10">
                   <p className="text-[10px] uppercase tracking-widest text-primary font-bold mb-2">Personal League Assignment</p>
                   <p className="text-xs font-bold leading-tight italic">
                     {matches.find(m => m.category === 'PERSONAL' && (m.homeTeamId === team?.id || m.awayTeamId === team?.id))?.personalLeague || 'No active assignment'}
                   </p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="bg-primary/5 border-primary/20 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-primary/10 rounded-full -mr-12 -mt-12 blur-2xl transition-all group-hover:bg-primary/20" />
            <CardHeader className="pb-2">
              <CardTitle className="text-xs uppercase tracking-widest text-primary">Next Challenge</CardTitle>
            </CardHeader>
            <CardContent>
              {matches.find(m => (m.homeTeamId === team?.id || m.awayTeamId === team?.id) && m.status === 'UPCOMING') ? (
                (() => {
                  const m = matches.find(m => (m.homeTeamId === team?.id || m.awayTeamId === team?.id) && m.status === 'UPCOMING')!;
                  return (
                    <div className="space-y-4">
                      <div className="flex justify-between items-end">
                        <div className="text-3xl font-black font-heading tracking-tighter uppercase">
                          {m.time}
                        </div>
                        <div className="text-right">
                          <p className="text-[10px] uppercase font-bold text-muted-foreground">{format(new Date(m.date), 'EEE, MMM d')}</p>
                          <p className="text-xs font-bold">{m.venue}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 bg-black/40 p-3 rounded-lg border border-white/5">
                        <div className="flex-1 text-center font-heading font-bold text-sm truncate">{teams.find(t => t.id === m.homeTeamId)?.name}</div>
                        <div className="text-primary font-black">VS</div>
                        <div className="flex-1 text-center font-heading font-bold text-sm truncate">{teams.find(t => t.id === m.awayTeamId)?.name}</div>
                      </div>
                    </div>
                  );
                })()
              ) : (
                <div className="text-center py-4 text-muted-foreground italic text-sm">
                  Rest day. No matches scheduled.
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}