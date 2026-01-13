import React, { useState } from "react";
import { useRoute } from "wouter";
import { useStore } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { Calendar, MapPin, Clock } from "lucide-react";

export default function MatchDetails() {
  const [match, params] = useRoute("/match/:id");
  const { matches, getTeam, getPlayer } = useStore();
  
  if (!match || !params?.id) return <div>Match not found</div>;
  
  const matchData = matches.find(m => m.id === params.id);
  if (!matchData) return <div className="p-8 text-center">Match not found</div>;

  const homeTeam = getTeam(matchData.homeTeamId);
  const awayTeam = getTeam(matchData.awayTeamId);

  return (
    <div className="min-h-screen bg-background pb-12">
      {/* Header */}
      <div className="bg-secondary/20 border-b border-border/50 py-12">
        <div className="container px-4">
          <div className="flex flex-col items-center gap-8">
            <div className="flex items-center gap-2 text-muted-foreground text-sm font-heading tracking-widest uppercase">
              <Calendar className="w-4 h-4" />
              {format(new Date(matchData.date), "PPP")}
              <span className="mx-2">•</span>
              <Clock className="w-4 h-4" />
              {format(new Date(matchData.date), "HH:mm")}
              <span className="mx-2">•</span>
              <MapPin className="w-4 h-4" />
              {matchData.venue}
            </div>

            <div className="flex items-center justify-center w-full max-w-4xl gap-4 md:gap-12">
              {/* Home */}
              <div className="flex flex-col items-center gap-4 flex-1 text-center">
                <div className="w-24 h-24 md:w-32 md:h-32 rounded-full bg-secondary flex items-center justify-center text-4xl md:text-6xl shadow-xl border-4 border-background ring-1 ring-border">
                  {homeTeam?.logo}
                </div>
                <h2 className="text-xl md:text-3xl font-bold font-heading uppercase">{homeTeam?.name}</h2>
              </div>

              {/* Score */}
              <div className="flex flex-col items-center">
                <div className="text-6xl md:text-8xl font-black font-heading tabular-nums bg-clip-text text-transparent bg-gradient-to-b from-white to-white/50 leading-none">
                  {matchData.status === 'UPCOMING' ? 'VS' : `${matchData.homeScore}:${matchData.awayScore}`}
                </div>
                <Badge variant={matchData.status === 'LIVE' ? 'destructive' : 'secondary'} className="mt-4 text-lg px-4 py-1 font-heading tracking-widest">
                  {matchData.status}
                </Badge>
              </div>

              {/* Away */}
              <div className="flex flex-col items-center gap-4 flex-1 text-center">
                <div className="w-24 h-24 md:w-32 md:h-32 rounded-full bg-secondary flex items-center justify-center text-4xl md:text-6xl shadow-xl border-4 border-background ring-1 ring-border">
                  {awayTeam?.logo}
                </div>
                <h2 className="text-xl md:text-3xl font-bold font-heading uppercase">{awayTeam?.name}</h2>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container px-4 mt-8">
        <Tabs defaultValue="events" className="w-full max-w-3xl mx-auto">
          <TabsList className="grid w-full grid-cols-3 bg-secondary/50">
            <TabsTrigger value="events">Timeline</TabsTrigger>
            <TabsTrigger value="lineups">Lineups</TabsTrigger>
            <TabsTrigger value="stats">Stats</TabsTrigger>
          </TabsList>
          
          <TabsContent value="events" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Match Events</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="relative border-l-2 border-border ml-6 space-y-8 py-2">
                  {matchData.events.length === 0 ? (
                    <p className="text-muted-foreground pl-6">No events recorded yet.</p>
                  ) : (
                    matchData.events.map(event => {
                      const player = getPlayer(event.playerId);
                      const isHome = event.teamId === matchData.homeTeamId;
                      return (
                        <div key={event.id} className="relative pl-6">
                          <span className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-primary border-4 border-background" />
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-primary font-bold">{event.minute}'</span>
                            <span className="font-bold">{event.type.replace('_', ' ')}</span>
                            <span className="text-muted-foreground">- {player?.name} ({isHome ? homeTeam?.name : awayTeam?.name})</span>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="lineups">
            <Card>
              <CardContent className="p-6 text-center text-muted-foreground">
                Lineup data not available in this preview.
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="stats">
            <Card>
               <CardContent className="p-6 text-center text-muted-foreground">
                Detailed stats not available in this preview.
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}