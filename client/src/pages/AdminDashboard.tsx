import React, { useState } from "react";
import { useStore } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Plus, Edit, Shield, Trophy, Activity, Trash, 
  Lock, AlertCircle, BarChart3, Users 
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function AdminDashboard() {
  const { 
    matches, teams, players, isAdmin, login, logout,
    updateMatch, addGoal, deleteMatch,
    addTeam, updateTeam, deleteTeam,
    addPlayer, updatePlayer, deletePlayer
  } = useStore();

  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (login(pin)) {
      setError('');
    } else {
      setError('Invalid Admin PIN');
      setPin('');
    }
  };

  const handleGoal = (matchId: string, teamId: string) => {
    const teamPlayers = players.filter(p => p.teamId === teamId);
    if (teamPlayers.length === 0) return;
    const randomPlayer = teamPlayers[Math.floor(Math.random() * teamPlayers.length)];
    addGoal(matchId, teamId, randomPlayer.id, Math.floor(Math.random() * 90) + 1);
  };

  if (!isAdmin) {
    return (
      <div className="container min-h-[70vh] flex items-center justify-center px-4">
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
          <Card className="w-full max-w-md bg-card/50 backdrop-blur border-primary/20 shadow-2xl">
            <CardHeader className="text-center">
              <div className="mx-auto w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4 border border-primary/20">
                <Lock className="w-8 h-8 text-primary" />
              </div>
              <CardTitle className="font-heading text-2xl uppercase tracking-widest">Admin Authentication</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleLogin} className="space-y-6">
                <div className="space-y-2">
                  <Input 
                    type="password" 
                    placeholder="Enter Admin PIN"
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                    className="h-14 text-center text-2xl tracking-[0.5em]"
                    maxLength={4}
                  />
                  {error && <p className="text-destructive text-sm text-center font-medium">{error}</p>}
                </div>
                <Button type="submit" className="w-full h-14 font-heading text-lg uppercase tracking-widest bg-primary hover:shadow-[0_0_20px_rgba(34,197,94,0.4)]">
                  Access Dashboard
                </Button>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="container py-8 px-4">
      <div className="flex flex-col md:flex-row items-center justify-between mb-8 gap-4">
        <div className="flex items-center gap-4">
          <h1 className="text-3xl font-bold font-heading uppercase tracking-tighter">Command Center</h1>
          <Badge variant="outline" className="text-primary border-primary/30 font-mono">ROOT@XTRIKES</Badge>
        </div>
        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center gap-2 text-xs text-muted-foreground bg-secondary/30 px-3 py-1.5 rounded-full border border-white/5">
            <Activity className="w-3.5 h-3.5 text-primary animate-pulse" />
            <span className="uppercase tracking-widest">System Online</span>
          </div>
          <Button variant="ghost" size="sm" onClick={logout} className="text-muted-foreground hover:text-destructive">
            Logout
          </Button>
        </div>
      </div>

      {/* Analytics Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Matches', value: matches.length, icon: Trophy },
          { label: 'Total Goals', value: matches.reduce((acc, m) => acc + m.homeScore + m.awayScore, 0), icon: Activity },
          { label: 'Active Teams', value: teams.length, icon: Shield },
          { label: 'Top Scorer', value: players.length > 0 ? players.reduce((a, b) => (a.goals > b.goals ? a : b)).name : 'N/A', icon: BarChart3 },
        ].map((stat, i) => (
          <Card key={i} className="bg-card/30 border-white/5">
            <CardContent className="p-4 flex flex-col items-center text-center">
              <stat.icon className="w-5 h-5 text-primary/60 mb-2" />
              <div className="text-2xl font-black font-heading">{stat.value}</div>
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground">{stat.label}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="matches" className="space-y-8">
        <TabsList className="bg-secondary/30 border border-white/5 p-1 h-auto grid grid-cols-3 md:w-fit">
          <TabsTrigger value="matches" className="gap-2 font-heading uppercase tracking-wider py-2">
            <Trophy className="w-4 h-4" /> Matches
          </TabsTrigger>
          <TabsTrigger value="teams" className="gap-2 font-heading uppercase tracking-wider py-2">
            <Shield className="w-4 h-4" /> Teams
          </TabsTrigger>
          <TabsTrigger value="players" className="gap-2 font-heading uppercase tracking-wider py-2">
            <Users className="w-4 h-4" /> Players
          </TabsTrigger>
        </TabsList>

        <TabsContent value="matches">
          <Card className="bg-card/50 backdrop-blur border-white/10 overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between border-b border-white/5 pb-6">
              <CardTitle className="font-heading uppercase tracking-wider">Active Operations</CardTitle>
              <Button size="sm" className="bg-primary hover:bg-primary/90"><Plus className="w-4 h-4 mr-2" /> Schedule Match</Button>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-white/5">
                {matches.map(match => {
                  const home = teams.find(t => t.id === match.homeTeamId);
                  const away = teams.find(t => t.id === match.awayTeamId);
                  return (
                    <div key={match.id} className="p-6 flex flex-col xl:flex-row items-center justify-between gap-6 hover:bg-white/[0.02] transition-colors">
                      <div className="flex flex-col md:flex-row items-center gap-6 w-full xl:w-auto">
                        <Badge variant={match.status === 'LIVE' ? 'destructive' : 'secondary'} className="w-24 justify-center font-heading tracking-widest py-1 animate-in">
                          {match.status}
                        </Badge>
                        <div className="flex items-center gap-6 flex-1">
                          <div className="text-right flex-1">
                            <div className="font-bold font-heading text-lg">{home?.name}</div>
                            <div className="text-[10px] text-muted-foreground uppercase tracking-widest">Home</div>
                          </div>
                          <div className="bg-primary/20 text-primary px-5 py-2 rounded font-black font-heading text-2xl tracking-tighter border border-primary/20 min-w-[100px] text-center">
                            {match.homeScore} — {match.awayScore}
                          </div>
                          <div className="text-left flex-1">
                            <div className="font-bold font-heading text-lg">{away?.name}</div>
                            <div className="text-[10px] text-muted-foreground uppercase tracking-widest">Away</div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex flex-wrap gap-2 w-full xl:w-auto justify-center xl:justify-end">
                        {match.status === 'LIVE' && (
                          <>
                            <Button size="sm" variant="outline" className="border-primary/50 text-primary hover:bg-primary/10" onClick={() => handleGoal(match.id, match.homeTeamId)}>
                              + Goal {home?.logo}
                            </Button>
                            <Button size="sm" variant="outline" className="border-primary/50 text-primary hover:bg-primary/10" onClick={() => handleGoal(match.id, match.awayTeamId)}>
                              + Goal {away?.logo}
                            </Button>
                          </>
                        )}
                        <Button 
                          size="sm" 
                          variant={match.status === 'LIVE' ? 'secondary' : 'default'}
                          onClick={() => updateMatch(match.id, { status: match.status === 'LIVE' ? 'FINISHED' : 'LIVE' })}
                          className="min-w-[120px] font-heading uppercase"
                        >
                          {match.status === 'LIVE' ? 'Terminate' : 'Deploy Live'}
                        </Button>
                        <Button size="icon" variant="ghost" className="text-destructive hover:bg-destructive/10" onClick={() => deleteMatch(match.id)}>
                          <Trash className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="teams">
           <Card className="bg-card/50 backdrop-blur border-white/10">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="font-heading uppercase">Squad Database</CardTitle>
              <Button size="sm" onClick={() => addTeam({ name: 'New Team', logo: '⚽' })}><Plus className="w-4 h-4 mr-2" /> New Team</Button>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {teams.map(team => (
                  <div key={team.id} className="p-4 rounded-lg bg-background/50 border border-white/5 flex items-center justify-between group">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{team.logo}</span>
                      <div>
                        <div className="font-bold font-heading">{team.name}</div>
                        <div className="text-[10px] text-muted-foreground uppercase tracking-widest">{team.isPersonal ? 'Personal' : 'Vital'} Team</div>
                      </div>
                    </div>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button size="icon" variant="ghost" className="h-8 w-8"><Edit className="w-3.5 h-3.5" /></Button>
                      <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive" onClick={() => deleteTeam(team.id)}><Trash className="w-3.5 h-3.5" /></Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="players">
          <Card className="bg-card/50 backdrop-blur border-white/10">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="font-heading uppercase">Personnel Files</CardTitle>
              <Button size="sm"><Plus className="w-4 h-4 mr-2" /> Register Player</Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {players.map(player => (
                  <div key={player.id} className="p-3 flex items-center justify-between bg-background/40 rounded border border-white/5">
                    <div className="flex items-center gap-4">
                      <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center font-bold text-xs">#{player.number}</div>
                      <div>
                        <div className="font-bold">{player.name}</div>
                        <div className="text-[10px] text-muted-foreground uppercase">{player.position} • {teams.find(t => t.id === player.teamId)?.name}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-6">
                      <div className="hidden sm:flex gap-4 text-xs font-mono">
                        <div><span className="text-muted-foreground">G:</span> {player.goals}</div>
                        <div><span className="text-muted-foreground">A:</span> {player.assists}</div>
                      </div>
                      <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive" onClick={() => deletePlayer(player.id)}>
                        <Trash className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}