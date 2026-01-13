import React, { useState } from "react";
import { useStore } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Plus, Edit, Shield, Trophy, Activity, Trash, 
  Lock, AlertCircle, BarChart3, Users, Calendar, Clock, MapPin, User, Save
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

import { MatchStatus, MatchType, Team, Player } from "@/lib/store";

export default function AdminDashboard() {
  const { 
    matches, teams, players, isAdmin, login, logout,
    updateMatch, addGoal, deleteMatch, addMatch,
    addTeam, updateTeam, deleteTeam,
    addPlayer, updatePlayer, deletePlayer
  } = useStore();

  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  
  // Form States
  const [showMatchForm, setShowMatchForm] = useState(false);
  const [showTeamForm, setShowTeamForm] = useState(false);
  const [showPlayerForm, setShowPlayerForm] = useState(false);

  const [newMatch, setNewMatch] = useState<{
    date: string;
    time: string;
    venue: string;
    homeTeamId: string;
    awayTeamId: string;
    type: MatchType;
    referee: string;
    status: MatchStatus;
  }>({
    date: '', time: '', venue: '', homeTeamId: '', awayTeamId: '', type: 'LEAGUE', referee: '', status: 'UPCOMING'
  });

  const [newTeam, setNewTeam] = useState({
    name: '', logo: '⚽', coachName: '', homeStadium: '', isPersonal: false
  });

  const [newPlayer, setNewPlayer] = useState<{
    name: string;
    teamId: string;
    position: 'GK' | 'DF' | 'MF' | 'FW';
    number: string;
    dob: string;
    nationality: string;
    photo: string;
  }>({
    name: '', teamId: '', position: 'FW', number: '', dob: '', nationality: '', photo: '👤'
  });

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (login(pin)) {
      toast.success("Welcome back, Admin");
      setError('');
    } else {
      toast.error("Invalid Admin PIN");
      setError('Invalid Admin PIN');
      setPin('');
    }
  };

  const handleCreateMatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMatch.date || !newMatch.time || !newMatch.venue || !newMatch.homeTeamId || !newMatch.awayTeamId) {
      toast.error("Please fill all required fields");
      return;
    }
    if (newMatch.homeTeamId === newMatch.awayTeamId) {
      toast.error("Team A cannot be the same as Team B");
      return;
    }
    addMatch(newMatch);
    setShowMatchForm(false);
    toast.success("Match scheduled successfully");
    setNewMatch({ date: '', time: '', venue: '', homeTeamId: '', awayTeamId: '', type: 'LEAGUE', referee: '', status: 'UPCOMING' });
  };

  const handleCreateTeam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTeam.name) {
      toast.error("Team name is required");
      return;
    }
    if (teams.some(t => t.name.toLowerCase() === newTeam.name.toLowerCase())) {
      toast.error("Team name already exists");
      return;
    }
    addTeam(newTeam);
    setShowTeamForm(false);
    toast.success("Team created successfully");
    setNewTeam({ name: '', logo: '⚽', coachName: '', homeStadium: '', isPersonal: false });
  };

  const handleCreatePlayer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlayer.name || !newPlayer.teamId || !newPlayer.number) {
      toast.error("Required fields missing");
      return;
    }
    // Check unique number per team
    const teamPlayers = players.filter(p => p.teamId === newPlayer.teamId);
    if (teamPlayers.some(p => p.number === Number(newPlayer.number))) {
      toast.error("Jersey number already taken in this team");
      return;
    }
    addPlayer({ ...newPlayer, number: Number(newPlayer.number), goals: 0, assists: 0, matches: 0 });
    setShowPlayerForm(false);
    toast.success("Player registered successfully");
    setNewPlayer({ name: '', teamId: '', position: 'FW', number: '', dob: '', nationality: '', photo: '👤' });
  };

  const handleGoal = (matchId: string, teamId: string) => {
    const teamPlayers = players.filter(p => p.teamId === teamId);
    if (teamPlayers.length === 0) {
      toast.error("No players registered for this team");
      return;
    }
    const randomPlayer = teamPlayers[Math.floor(Math.random() * teamPlayers.length)];
    addGoal(matchId, teamId, randomPlayer.id, Math.floor(Math.random() * 90) + 1);
    toast.success("Goal recorded!");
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
          <Button variant="ghost" size="sm" onClick={logout} className="text-muted-foreground hover:text-destructive font-heading uppercase tracking-widest">
            Logout
          </Button>
        </div>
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

        <TabsContent value="matches" className="space-y-6">
          <div className="flex justify-between items-center">
             <h2 className="text-xl font-bold font-heading uppercase tracking-wide">Match Management</h2>
             <Button onClick={() => setShowMatchForm(!showMatchForm)} className="gap-2">
               <Plus className="w-4 h-4" /> {showMatchForm ? 'Cancel' : 'Schedule Match'}
             </Button>
          </div>

          <AnimatePresence>
            {showMatchForm && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                <Card className="bg-card/30 border-primary/20">
                  <CardHeader><CardTitle className="text-sm uppercase tracking-widest font-heading">Schedule New Match</CardTitle></CardHeader>
                  <CardContent>
                    <form onSubmit={handleCreateMatch} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-bold text-muted-foreground ml-1">Date</label>
                        <Input type="date" value={newMatch.date} onChange={e => setNewMatch({...newMatch, date: e.target.value})} />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-bold text-muted-foreground ml-1">Time</label>
                        <Input type="time" value={newMatch.time} onChange={e => setNewMatch({...newMatch, time: e.target.value})} />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-bold text-muted-foreground ml-1">Venue</label>
                        <Input placeholder="Stadium Name" value={newMatch.venue} onChange={e => setNewMatch({...newMatch, venue: e.target.value})} />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-bold text-muted-foreground ml-1">Team A (Home)</label>
                        <Select value={newMatch.homeTeamId} onValueChange={v => setNewMatch({...newMatch, homeTeamId: v})}>
                          <SelectTrigger><SelectValue placeholder="Select Team" /></SelectTrigger>
                          <SelectContent>{teams.map(t => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}</SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-bold text-muted-foreground ml-1">Team B (Away)</label>
                        <Select value={newMatch.awayTeamId} onValueChange={v => setNewMatch({...newMatch, awayTeamId: v})}>
                          <SelectTrigger><SelectValue placeholder="Select Team" /></SelectTrigger>
                          <SelectContent>{teams.map(t => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}</SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-bold text-muted-foreground ml-1">Type</label>
                        <Select value={newMatch.type} onValueChange={v => setNewMatch({...newMatch, type: v as any})}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="LEAGUE">League</SelectItem>
                            <SelectItem value="FRIENDLY">Friendly</SelectItem>
                            <SelectItem value="TOURNAMENT">Tournament</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-1 lg:col-span-2">
                         <label className="text-[10px] uppercase font-bold text-muted-foreground ml-1">Referee</label>
                         <Input placeholder="Referee Name" value={newMatch.referee} onChange={e => setNewMatch({...newMatch, referee: e.target.value})} />
                      </div>
                      <div className="flex items-end">
                        <Button type="submit" className="w-full bg-primary font-heading uppercase tracking-widest">Save Match</Button>
                      </div>
                    </form>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>

          <Card className="bg-card/50 backdrop-blur border-white/10 overflow-hidden">
            <CardContent className="p-0">
              <div className="divide-y divide-white/5">
                {matches.map(match => {
                  const home = teams.find(t => t.id === match.homeTeamId);
                  const away = teams.find(t => t.id === match.awayTeamId);
                  return (
                    <div key={match.id} className="p-6 flex flex-col xl:flex-row items-center justify-between gap-6 hover:bg-white/[0.02] transition-colors">
                      <div className="flex flex-col md:flex-row items-center gap-6 w-full xl:w-auto">
                        <div className="flex flex-col items-center">
                          <Badge variant={match.status === 'LIVE' ? 'destructive' : 'secondary'} className="w-24 justify-center font-heading tracking-widest mb-1">
                            {match.status}
                          </Badge>
                          <span className="text-[10px] text-muted-foreground uppercase font-bold">{match.type}</span>
                        </div>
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
                        <Select value={match.status} onValueChange={v => updateMatch(match.id, { status: v as any })}>
                          <SelectTrigger className="w-[120px] h-9 text-xs"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="UPCOMING">Upcoming</SelectItem>
                            <SelectItem value="LIVE">Live</SelectItem>
                            <SelectItem value="FINISHED">Finished</SelectItem>
                          </SelectContent>
                        </Select>
                        <Button size="icon" variant="ghost" className="text-destructive hover:bg-destructive/10" onClick={() => { deleteMatch(match.id); toast.success("Match deleted"); }}>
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

        <TabsContent value="teams" className="space-y-6">
          <div className="flex justify-between items-center">
             <h2 className="text-xl font-bold font-heading uppercase tracking-wide">Team Management</h2>
             <Button onClick={() => setShowTeamForm(!showTeamForm)} className="gap-2">
               <Plus className="w-4 h-4" /> {showTeamForm ? 'Cancel' : 'New Team'}
             </Button>
          </div>

          <AnimatePresence>
            {showTeamForm && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                <Card className="bg-card/30 border-primary/20">
                  <CardHeader><CardTitle className="text-sm uppercase tracking-widest font-heading">Add New Team</CardTitle></CardHeader>
                  <CardContent>
                    <form onSubmit={handleCreateTeam} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-bold text-muted-foreground ml-1">Team Name</label>
                        <Input placeholder="e.g. Thunder FC" value={newTeam.name} onChange={e => setNewTeam({...newTeam, name: e.target.value})} />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-bold text-muted-foreground ml-1">Coach Name</label>
                        <Input placeholder="Coach Name" value={newTeam.coachName} onChange={e => setNewTeam({...newTeam, coachName: e.target.value})} />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-bold text-muted-foreground ml-1">Home Stadium</label>
                        <Input placeholder="Stadium Name" value={newTeam.homeStadium} onChange={e => setNewTeam({...newTeam, homeStadium: e.target.value})} />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-bold text-muted-foreground ml-1">Team Type</label>
                        <Select value={newTeam.isPersonal ? 'personal' : 'vital'} onValueChange={v => setNewTeam({...newTeam, isPersonal: v === 'personal'})}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="vital">Vital (Public)</SelectItem>
                            <SelectItem value="personal">Personal (Private)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="lg:col-span-4 flex justify-end">
                        <Button type="submit" className="bg-primary font-heading uppercase tracking-widest px-8">Save Team</Button>
                      </div>
                    </form>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {teams.map(team => (
              <Card key={team.id} className="bg-background/50 border-white/5 group hover:border-primary/30 transition-all">
                <CardContent className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <span className="text-3xl bg-secondary/50 w-12 h-12 rounded-full flex items-center justify-center">{team.logo}</span>
                    <div>
                      <div className="font-bold font-heading text-lg">{team.name}</div>
                      <div className="text-[10px] text-muted-foreground uppercase tracking-widest flex gap-2">
                        <span>{team.isPersonal ? 'Personal' : 'Vital'}</span>
                        <span>•</span>
                        <span>{team.coachName || 'No Coach'}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive" onClick={() => { deleteTeam(team.id); toast.success("Team removed"); }}><Trash className="w-3.5 h-3.5" /></Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="players" className="space-y-6">
          <div className="flex justify-between items-center">
             <h2 className="text-xl font-bold font-heading uppercase tracking-wide">Player Registration</h2>
             <Button onClick={() => setShowPlayerForm(!showPlayerForm)} className="gap-2">
               <Plus className="w-4 h-4" /> {showPlayerForm ? 'Cancel' : 'Register Player'}
             </Button>
          </div>

          <AnimatePresence>
            {showPlayerForm && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                <Card className="bg-card/30 border-primary/20">
                  <CardHeader><CardTitle className="text-sm uppercase tracking-widest font-heading">New Player Registry</CardTitle></CardHeader>
                  <CardContent>
                    <form onSubmit={handleCreatePlayer} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-bold text-muted-foreground ml-1">Full Name</label>
                        <Input placeholder="Player Name" value={newPlayer.name} onChange={e => setNewPlayer({...newPlayer, name: e.target.value})} />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-bold text-muted-foreground ml-1">Team</label>
                        <Select value={newPlayer.teamId} onValueChange={v => setNewPlayer({...newPlayer, teamId: v})}>
                          <SelectTrigger><SelectValue placeholder="Select Team" /></SelectTrigger>
                          <SelectContent>{teams.map(t => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}</SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-bold text-muted-foreground ml-1">Jersey Number</label>
                        <Input type="number" placeholder="10" value={newPlayer.number} onChange={e => setNewPlayer({...newPlayer, number: e.target.value})} />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-bold text-muted-foreground ml-1">Position</label>
                        <Select value={newPlayer.position} onValueChange={v => setNewPlayer({...newPlayer, position: v as any})}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="GK">Goalkeeper</SelectItem>
                            <SelectItem value="DF">Defender</SelectItem>
                            <SelectItem value="MF">Midfielder</SelectItem>
                            <SelectItem value="FW">Forward</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-bold text-muted-foreground ml-1">Date of Birth</label>
                        <Input type="date" value={newPlayer.dob} onChange={e => setNewPlayer({...newPlayer, dob: e.target.value})} />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-bold text-muted-foreground ml-1">Nationality</label>
                        <Input placeholder="e.g. Brazil" value={newPlayer.nationality} onChange={e => setNewPlayer({...newPlayer, nationality: e.target.value})} />
                      </div>
                      <div className="lg:col-span-2 flex items-end">
                        <Button type="submit" className="w-full bg-primary font-heading uppercase tracking-widest h-10">Register Player</Button>
                      </div>
                    </form>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="space-y-2">
            {players.map(player => (
              <Card key={player.id} className="bg-background/40 border-white/5 hover:border-white/10 transition-colors">
                <CardContent className="p-3 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center font-bold text-sm border border-white/5 shadow-inner">#{player.number}</div>
                    <div>
                      <div className="font-bold flex items-center gap-2">
                        {player.name}
                        <Badge variant="outline" className="text-[8px] h-4 py-0 uppercase">{player.position}</Badge>
                      </div>
                      <div className="text-[10px] text-muted-foreground uppercase tracking-wider">
                        {teams.find(t => t.id === player.teamId)?.name} • {player.nationality || 'Unknown'}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="hidden sm:flex gap-6 text-xs font-mono">
                      <div className="flex flex-col items-center"><span className="text-[8px] text-muted-foreground uppercase">Goals</span> {player.goals}</div>
                      <div className="flex flex-col items-center"><span className="text-[8px] text-muted-foreground uppercase">Assts</span> {player.assists}</div>
                      <div className="flex flex-col items-center"><span className="text-[8px] text-muted-foreground uppercase">Apps</span> {player.matches}</div>
                    </div>
                    <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive hover:bg-destructive/10" onClick={() => { deletePlayer(player.id); toast.success("Player removed"); }}>
                      <Trash className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}