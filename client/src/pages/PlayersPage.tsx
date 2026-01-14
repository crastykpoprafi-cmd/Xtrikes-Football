import React, { useState } from "react";
import { useStore } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Search, User } from "lucide-react";
import { Player } from "@/lib/store";

export default function PlayersPage() {
  const { players, teams, currentSeason, matches } = useStore();
  const [search, setSearch] = useState("");
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);

  const filteredPlayers = players.filter(p => 
    p.category !== 'PERSONAL' && 
    (p.name.toLowerCase().includes(search.toLowerCase()) || 
     teams.find(t => t.id === p.teamId)?.name.toLowerCase().includes(search.toLowerCase()))
  );

  const getPlayerMatches = (playerId: string) => {
    return matches.filter(m => 
      (m.homeLineup.includes(playerId) || m.awayLineup.includes(playerId)) &&
      m.status === 'FINISHED'
    );
  };

  return (
    <div className="container py-12 px-4">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-4xl font-bold uppercase font-heading">Players Gallery</h1>
          <p className="text-muted-foreground text-sm uppercase tracking-widest mt-1">Season {currentSeason}</p>
        </div>
        
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Search players or teams..." 
            className="pl-10 bg-secondary/30 border-white/5"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredPlayers.map(player => {
          const team = teams.find(t => t.id === player.teamId);
          return (
            <Card key={player.id} className="bg-card/50 backdrop-blur border-white/5 group hover:border-primary/50 transition-all overflow-hidden">
              <div className="aspect-square bg-secondary/50 relative overflow-hidden flex items-center justify-center">
                 {player.photo ? (
                   <img src={player.photo} alt={player.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                 ) : (
                   <User className="w-20 h-20 text-muted-foreground/20" />
                 )}
                 <div className="absolute top-4 right-4 bg-primary text-primary-foreground font-black font-heading px-3 py-1 rounded shadow-lg text-xl">
                   #{player.number}
                 </div>
              </div>
              <CardContent className="p-4">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="font-bold font-heading text-xl uppercase leading-tight">{player.name}</h3>
                    <p className="text-xs text-muted-foreground uppercase tracking-widest">{team?.name}</p>
                    {(player.category === 'PERSONAL' || player.category === 'BOTH') && (
                      <div className="mt-2 space-y-1">
                        <p className="text-[10px] font-bold text-primary uppercase">Elite Competitions</p>
                        <div className="flex flex-wrap gap-1">
                          {Array.from(new Set(getPlayerMatches(player.id).map(m => m.personalLeague).filter(Boolean))).map(league => (
                            <Badge key={league} variant="secondary" className="text-[8px] py-0 px-1">{league}</Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                  <Badge variant="outline" className="text-[10px]">{player.position}</Badge>
                </div>
                
                <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-white/5 text-center">
                  <div>
                    <div className="text-lg font-black font-heading">{player.goals}</div>
                    <div className="text-[8px] text-muted-foreground uppercase tracking-widest">Goals</div>
                  </div>
                  <div>
                    <div className="text-lg font-black font-heading">{player.assists}</div>
                    <div className="text-[8px] text-muted-foreground uppercase tracking-widest">Assists</div>
                  </div>
                  <div>
                    <div className="text-lg font-black font-heading">{player.matches}</div>
                    <div className="text-[8px] text-muted-foreground uppercase tracking-widest">Matches</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}