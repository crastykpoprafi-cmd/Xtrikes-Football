import React, { useState } from "react";
import { useStore } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit, Shield, Trophy, Activity } from "lucide-react";

export default function AdminDashboard() {
  const { matches, teams, players, updateMatch, addGoal } = useStore();
  const [activeTab, setActiveTab] = useState<'matches' | 'teams'>('matches');

  const handleGoal = (matchId: string, teamId: string) => {
    // Find a random player from that team for the demo
    const teamPlayers = players.filter(p => p.teamId === teamId);
    if (teamPlayers.length === 0) return;
    const randomPlayer = teamPlayers[Math.floor(Math.random() * teamPlayers.length)];
    
    addGoal(matchId, teamId, randomPlayer.id, Math.floor(Math.random() * 90) + 1);
  };

  return (
    <div className="container py-8 px-4">
      <div className="flex flex-col md:flex-row items-center justify-between mb-8 gap-4">
        <h1 className="text-3xl font-bold font-heading uppercase">Admin Dashboard</h1>
        <div className="flex items-center gap-2 text-sm text-muted-foreground bg-secondary/30 px-4 py-2 rounded-full border border-white/5">
          <Activity className="w-4 h-4 text-primary animate-pulse" />
          <span>Real-time System Active</span>
        </div>
      </div>

      <div className="flex gap-4 mb-8">
        <Button 
          variant={activeTab === 'matches' ? 'default' : 'outline'}
          onClick={() => setActiveTab('matches')}
          className="gap-2"
        >
          <Trophy className="w-4 h-4" /> Match Management
        </Button>
        <Button 
          variant={activeTab === 'teams' ? 'default' : 'outline'}
          onClick={() => setActiveTab('teams')}
          className="gap-2"
        >
          <Shield className="w-4 h-4" /> Team Management
        </Button>
      </div>

      {activeTab === 'matches' && (
        <div className="space-y-6">
          <Card className="bg-card/50 backdrop-blur border-border/50">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Matches</CardTitle>
              <Button size="sm"><Plus className="w-4 h-4 mr-2" /> New Match</Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {matches.map(match => {
                  const home = teams.find(t => t.id === match.homeTeamId);
                  const away = teams.find(t => t.id === match.awayTeamId);

                  return (
                    <div key={match.id} className="flex flex-col xl:flex-row items-center justify-between p-4 border rounded-lg bg-background/50 gap-4">
                      <div className="flex flex-col md:flex-row items-center gap-4 w-full xl:w-auto">
                        <Badge variant={match.status === 'LIVE' ? 'destructive' : 'secondary'} className="w-24 justify-center">
                          {match.status}
                        </Badge>
                        <div className="flex items-center gap-4 flex-1 justify-center md:justify-start">
                          <span className="font-bold text-right min-w-[120px]">{home?.name}</span>
                          <span className="bg-secondary px-3 py-1 rounded font-mono font-bold">
                            {match.homeScore} - {match.awayScore}
                          </span>
                          <span className="font-bold min-w-[120px]">{away?.name}</span>
                        </div>
                      </div>
                      
                      <div className="flex gap-2 w-full xl:w-auto justify-center xl:justify-end">
                        {match.status !== 'FINISHED' && (
                          <>
                            <Button size="sm" variant="outline" onClick={() => handleGoal(match.id, match.homeTeamId)} disabled={match.status !== 'LIVE'}>
                              + Goal {home?.name.split(' ')[0]}
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => handleGoal(match.id, match.awayTeamId)} disabled={match.status !== 'LIVE'}>
                              + Goal {away?.name.split(' ')[0]}
                            </Button>
                            <Button 
                              size="sm" 
                              variant={match.status === 'LIVE' ? 'secondary' : 'default'}
                              onClick={() => updateMatch(match.id, { status: match.status === 'LIVE' ? 'FINISHED' : 'LIVE' })}
                              className="min-w-[100px]"
                            >
                              {match.status === 'LIVE' ? 'End Match' : 'Go Live'}
                            </Button>
                          </>
                        )}
                        <Button size="icon" variant="ghost"><Edit className="w-4 h-4" /></Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'teams' && (
         <Card>
            <CardHeader>
              <CardTitle>Teams</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Team management interface placeholder.</p>
            </CardContent>
         </Card>
      )}
    </div>
  );
}