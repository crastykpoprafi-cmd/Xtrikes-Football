import React from "react";
import { useRoute } from "wouter";
import { useStore } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Trophy, Clock, MapPin, Calendar, Users, Activity } from "lucide-react";
import { format } from "date-fns";

export default function MatchDetails() {
  const [, params] = useRoute("/match/:id");
  const { matches, teams, players } = useStore();
  
  const match = matches.find(m => m.id === params?.id);
  
  if (!match) return <div className="container py-20 text-center">Match not found</div>;

  const homeTeam = teams.find(t => t.id === match.homeTeamId);
  const awayTeam = teams.find(t => t.id === match.awayTeamId);

  return (
    <div className="container py-12 px-4 max-w-7xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-8">
          {/* Match Header */}
          <Card className="bg-gradient-to-br from-card to-background border-white/10 overflow-hidden shadow-2xl">
            <CardContent className="p-8">
              <div className="flex justify-between items-center mb-10">
                <Badge variant={match.status === 'LIVE' ? 'destructive' : 'secondary'} className="px-4 py-1 text-xs font-black tracking-widest uppercase">
                  {match.status}
                </Badge>
                <div className="text-right">
                  <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-[0.2em]">{match.type} • {match.category}</p>
                </div>
              </div>

              <div className="flex items-center justify-around gap-4 md:gap-12">
                <div className="flex-1 text-center">
                  <div className="w-24 h-24 md:w-32 md:h-32 bg-secondary/30 rounded-full mx-auto mb-6 flex items-center justify-center p-4 border border-white/5 shadow-inner overflow-hidden">
                    {homeTeam?.logo?.includes('data:image') ? <img src={homeTeam.logo} className="w-full h-full object-contain" /> : <span className="text-5xl">{homeTeam?.logo}</span>}
                  </div>
                  <h2 className="text-xl md:text-3xl font-black font-heading uppercase tracking-tighter">{homeTeam?.name}</h2>
                </div>

                <div className="flex flex-col items-center gap-4">
                  <div className="text-5xl md:text-8xl font-black font-heading tracking-tighter tabular-nums flex items-center gap-4">
                    <span className="text-white">{match.homeScore}</span>
                    <span className="text-primary/40 text-4xl md:text-6xl">:</span>
                    <span className="text-white">{match.awayScore}</span>
                  </div>
                  <Badge variant="outline" className="border-primary/20 text-primary uppercase font-mono tracking-widest px-6">
                    {match.time}
                  </Badge>
                </div>

                <div className="flex-1 text-center">
                  <div className="w-24 h-24 md:w-32 md:h-32 bg-secondary/30 rounded-full mx-auto mb-6 flex items-center justify-center p-4 border border-white/5 shadow-inner overflow-hidden">
                    {awayTeam?.logo?.includes('data:image') ? <img src={awayTeam.logo} className="w-full h-full object-contain" /> : <span className="text-5xl">{awayTeam?.logo}</span>}
                  </div>
                  <h2 className="text-xl md:text-3xl font-black font-heading uppercase tracking-tighter">{awayTeam?.name}</h2>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Lineups */}
          <Card className="bg-card/50 backdrop-blur border-white/5 overflow-hidden">
            <CardHeader className="border-b border-white/5 bg-secondary/20">
              <CardTitle className="font-heading uppercase text-sm tracking-widest flex items-center gap-2">
                <Users className="w-4 h-4 text-primary" /> Starting Lineups
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="grid grid-cols-2 divide-x divide-white/5">
                <div className="p-6">
                  <h4 className="font-heading font-bold uppercase text-primary mb-4 text-center">{homeTeam?.name}</h4>
                  <div className="space-y-3">
                    {match.homeLineup && match.homeLineup.length > 0 ? (
                      match.homeLineup.map(pid => {
                        const p = players.find(player => player.id === pid);
                        return (
                          <div key={pid} className="flex items-center gap-3 group">
                            <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center font-bold text-xs border border-white/10 group-hover:border-primary/50 transition-colors overflow-hidden">
                              {p?.photo ? <img src={p.photo} className="w-full h-full object-cover" /> : p?.number}
                            </div>
                            <div>
                              <p className="font-bold text-sm leading-none">{p?.name}</p>
                              <p className="text-[10px] text-muted-foreground uppercase">{p?.position}</p>
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <p className="text-xs text-muted-foreground italic text-center py-4">Lineup not announced</p>
                    )}
                  </div>
                </div>
                <div className="p-6">
                  <h4 className="font-heading font-bold uppercase text-primary mb-4 text-center">{awayTeam?.name}</h4>
                  <div className="space-y-3">
                    {match.awayLineup && match.awayLineup.length > 0 ? (
                      match.awayLineup.map(pid => {
                        const p = players.find(player => player.id === pid);
                        return (
                          <div key={pid} className="flex items-center gap-3 group justify-end">
                            <div className="text-right">
                              <p className="font-bold text-sm leading-none">{p?.name}</p>
                              <p className="text-[10px] text-muted-foreground uppercase">{p?.position}</p>
                            </div>
                            <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center font-bold text-xs border border-white/10 group-hover:border-primary/50 transition-colors overflow-hidden">
                              {p?.photo ? <img src={p.photo} className="w-full h-full object-cover" /> : p?.number}
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <p className="text-xs text-muted-foreground italic text-center py-4">Lineup not announced</p>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Timeline / Events */}
          <Card className="bg-card/50 backdrop-blur border-white/5">
            <CardHeader className="border-b border-white/5 bg-secondary/20">
              <CardTitle className="font-heading uppercase text-sm tracking-widest flex items-center gap-2">
                <Activity className="w-4 h-4 text-primary" /> Match Events
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-white/5">
                {match.events.length > 0 ? (
                  match.events.sort((a, b) => b.minute - a.minute).map(event => {
                    const player = players.find(p => p.id === event.playerId);
                    const team = teams.find(t => t.id === event.teamId);
                    return (
                      <div key={event.id} className="p-4 flex items-center justify-between hover:bg-white/5 transition-colors">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded bg-primary/10 flex items-center justify-center border border-primary/20">
                             <span className="text-lg">⚽</span>
                          </div>
                          <div>
                            <p className="font-bold font-heading uppercase">{player?.name}</p>
                            <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">{team?.name}</p>
                          </div>
                        </div>
                        <div className="text-2xl font-black font-heading text-primary italic">
                          {event.minute}'
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="p-12 text-center text-muted-foreground italic">
                    No major events recorded yet.
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-4 space-y-6">
          <Card className="bg-card/50 backdrop-blur border-white/5">
            <CardHeader className="border-b border-white/5 bg-secondary/10">
              <CardTitle className="font-heading uppercase text-sm tracking-widest">Match Information</CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center border border-primary/20">
                  <Calendar className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Date</p>
                  <p className="font-bold">{format(new Date(match.date), "EEEE, MMMM d, yyyy")}</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center border border-primary/20">
                  <MapPin className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Venue</p>
                  <p className="font-bold">{match.venue}</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center border border-primary/20">
                  <Trophy className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Competition</p>
                  <p className="font-bold">{match.type} • {match.category}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}