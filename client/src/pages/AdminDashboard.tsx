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
  Lock, AlertCircle, BarChart3, Users, Calendar, Clock, MapPin, User, Save, Phone
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { MatchStatus, MatchType, Team, Player, PlayerCategory } from "@/lib/store";

export default function AdminDashboard() {
  const { 
    matches, teams, players, isAdmin, login, logout, currentSeason, setCurrentSeason,
    updateMatch, addGoal, deleteMatch, addMatch,
    addTeam, updateTeam, deleteTeam,
    addPlayer, updatePlayer, deletePlayer
  } = useStore();

  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [isUpdatingSeason, setIsUpdatingSeason] = useState(false);
  const [newSeasonLabel, setNewSeasonLabel] = useState(currentSeason);
  
  // Form States
  const [showMatchForm, setShowMatchForm] = useState(false);
  const [showTeamForm, setShowTeamForm] = useState(false);
  const [showPlayerForm, setShowPlayerForm] = useState(false);
  const [editingPlayer, setEditingPlayer] = useState<string | null>(null);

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
    category: PlayerCategory;
    phone: string;
    pin: string;
  }>({
    name: '', teamId: '', position: 'FW', number: '', dob: '', nationality: '', photo: '👤', category: 'VITAL', phone: '', pin: ''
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
    addMatch({ ...newMatch, season: currentSeason });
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
    addTeam(newTeam);
    setShowTeamForm(false);
    toast.success("Team created successfully");
  };

  const handleCreatePlayer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlayer.name || !newPlayer.teamId || !newPlayer.number) {
      toast.error("Required fields missing");
      return;
    }
    
    if (editingPlayer) {
        updatePlayer(editingPlayer, { ...newPlayer, number: Number(newPlayer.number) });
        setEditingPlayer(null);
        toast.success("Player updated successfully");
    } else {
        addPlayer({ ...newPlayer, number: Number(newPlayer.number), goals: 0, assists: 0, matches: 0 });
        toast.success("Player registered successfully");
    }
    setShowPlayerForm(false);
    setNewPlayer({ name: '', teamId: '', position: 'FW', number: '', dob: '', nationality: '', photo: '👤', category: 'VITAL', phone: '', pin: '' });
  };

  const startEditPlayer = (player: Player) => {
      setNewPlayer({
          name: player.name,
          teamId: player.teamId,
          position: player.position,
          number: player.number.toString(),
          dob: player.dob || '',
          nationality: player.nationality || '',
          photo: player.photo || '👤',
          category: player.category,
          phone: player.phone || '',
          pin: player.pin || ''
      });
      setEditingPlayer(player.id);
      setShowPlayerForm(true);
  };

  const [scorerSelect, setScorerSelect] = useState<{matchId: string, teamId: string} | null>(null);

  const handleGoal = (matchId: string, teamId: string, playerId: string) => {
    addGoal(matchId, teamId, playerId, Math.floor(Math.random() * 90) + 1);
    toast.success("Goal recorded!");
    setScorerSelect(null);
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
                <Input type="password" placeholder="Enter Admin PIN" value={pin} onChange={(e) => setPin(e.target.value)} className="h-14 text-center text-2xl tracking-[0.5em]" maxLength={4} />
                <Button type="submit" className="w-full h-14 font-heading text-lg uppercase tracking-widest bg-primary">Access Dashboard</Button>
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
        <div>
          <h1 className="text-3xl font-bold font-heading uppercase tracking-tighter">Command Center</h1>
          <div className="flex items-center gap-2 mt-1">
            <p className="text-primary text-xs font-mono uppercase tracking-widest">Season {currentSeason}</p>
            <Button 
              variant="ghost" 
              size="icon" 
              className="h-4 w-4 text-muted-foreground hover:text-primary"
              onClick={() => setIsUpdatingSeason(true)}
            >
              <Edit className="h-3 w-3" />
            </Button>
          </div>
        </div>
        <Button variant="ghost" onClick={logout} className="text-muted-foreground uppercase tracking-widest">Logout</Button>
      </div>

      <AnimatePresence>
        {isUpdatingSeason && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="mb-6">
            <Card className="bg-primary/5 border-primary/20 p-4 flex flex-col sm:flex-row gap-4 items-center">
              <div className="flex-1">
                <p className="text-xs uppercase font-bold text-primary mb-1 tracking-widest">Update Global Season Label</p>
                <p className="text-[10px] text-muted-foreground uppercase">This will update the season displayed across the entire platform.</p>
              </div>
              <div className="flex gap-2 w-full sm:w-auto">
                <Input 
                  value={newSeasonLabel} 
                  onChange={e => setNewSeasonLabel(e.target.value)} 
                  className="h-9 text-xs w-24 border-primary/20 bg-background" 
                />
                <Button size="sm" onClick={() => { setCurrentSeason(newSeasonLabel); setIsUpdatingSeason(false); toast.success("Season updated!"); }}>Save</Button>
                <Button size="sm" variant="ghost" onClick={() => setIsUpdatingSeason(false)}>Cancel</Button>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      <Tabs defaultValue="matches" className="space-y-8">
        <TabsList className="bg-secondary/30 border border-white/5 p-1 h-auto grid grid-cols-3 md:w-fit">
          <TabsTrigger value="matches" className="gap-2 font-heading uppercase tracking-wider py-2"><Trophy className="w-4 h-4" /> Matches</TabsTrigger>
          <TabsTrigger value="teams" className="gap-2 font-heading uppercase tracking-wider py-2"><Shield className="w-4 h-4" /> Teams</TabsTrigger>
          <TabsTrigger value="players" className="gap-2 font-heading uppercase tracking-wider py-2"><Users className="w-4 h-4" /> Players</TabsTrigger>
        </TabsList>

        <TabsContent value="matches" className="space-y-6">
          <div className="flex justify-between items-center">
             <h2 className="text-xl font-bold font-heading uppercase tracking-wide">Matches</h2>
             <Button onClick={() => setShowMatchForm(!showMatchForm)} className="gap-2">
               <Plus className="w-4 h-4" /> {showMatchForm ? 'Cancel' : 'Schedule Match'}
             </Button>
          </div>

          <AnimatePresence>
            {showMatchForm && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                <Card className="bg-card/30 border-primary/20 p-6">
                    <form onSubmit={handleCreateMatch} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      <Input type="date" value={newMatch.date} onChange={e => setNewMatch({...newMatch, date: e.target.value})} />
                      <Input type="time" value={newMatch.time} onChange={e => setNewMatch({...newMatch, time: e.target.value})} />
                      <Input placeholder="Venue" value={newMatch.venue} onChange={e => setNewMatch({...newMatch, venue: e.target.value})} />
                      <Select value={newMatch.homeTeamId} onValueChange={v => setNewMatch({...newMatch, homeTeamId: v})}>
                        <SelectTrigger><SelectValue placeholder="Home Team" /></SelectTrigger>
                        <SelectContent>{teams.map(t => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}</SelectContent>
                      </Select>
                      <Select value={newMatch.awayTeamId} onValueChange={v => setNewMatch({...newMatch, awayTeamId: v})}>
                        <SelectTrigger><SelectValue placeholder="Away Team" /></SelectTrigger>
                        <SelectContent>{teams.map(t => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}</SelectContent>
                      </Select>
                      <Select value={newMatch.type} onValueChange={v => setNewMatch({...newMatch, type: v as any})}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="LEAGUE">League</SelectItem>
                          <SelectItem value="FRIENDLY">Friendly</SelectItem>
                          <SelectItem value="TOURNAMENT">Tournament</SelectItem>
                        </SelectContent>
                      </Select>
                      <Button type="submit" className="w-full bg-primary font-heading uppercase tracking-widest">Save Match</Button>
                    </form>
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
                    <div key={match.id} className="p-6 flex flex-col xl:flex-row items-center justify-between gap-6">
                      <div className="flex flex-col md:flex-row items-center gap-6 w-full xl:w-auto">
                        <Badge variant={match.status === 'LIVE' ? 'destructive' : 'secondary'} className="w-24 justify-center">{match.status}</Badge>
                        <div className="flex items-center gap-6">
                          <span className="font-bold font-heading text-lg">{home?.name}</span>
                          <span className="bg-primary/20 text-primary px-5 py-2 rounded font-black font-heading text-2xl">{match.homeScore} — {match.awayScore}</span>
                          <span className="font-bold font-heading text-lg">{away?.name}</span>
                        </div>
                      </div>
                      
                      <div className="flex gap-2">
                        {match.status === 'LIVE' && (
                          <div className="flex gap-2">
                            <Button size="sm" variant="outline" onClick={() => setScorerSelect({matchId: match.id, teamId: match.homeTeamId})}>+ Goal {home?.logo}</Button>
                            <Button size="sm" variant="outline" onClick={() => setScorerSelect({matchId: match.id, teamId: match.awayTeamId})}>+ Goal {away?.logo}</Button>
                          </div>
                        )}
                        <Select value={match.status} onValueChange={v => updateMatch(match.id, { status: v as any })}>
                          <SelectTrigger className="w-[120px]"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="UPCOMING">Upcoming</SelectItem>
                            <SelectItem value="LIVE">Live</SelectItem>
                            <SelectItem value="FINISHED">Finished</SelectItem>
                          </SelectContent>
                        </Select>
                        <Button size="icon" variant="ghost" className="text-destructive" onClick={() => deleteMatch(match.id)}><Trash className="w-4 h-4" /></Button>
                      </div>

                      {scorerSelect?.matchId === match.id && (
                        <Card className="absolute z-10 p-4 bg-popover shadow-2xl border-primary">
                          <CardTitle className="text-xs uppercase mb-2">Select Goal Scorer</CardTitle>
                          <div className="grid grid-cols-2 gap-2">
                            {players.filter(p => p.teamId === scorerSelect.teamId).map(p => (
                              <Button key={p.id} size="sm" variant="ghost" className="justify-start" onClick={() => handleGoal(match.id, scorerSelect.teamId, p.id)}>
                                #{p.number} {p.name}
                              </Button>
                            ))}
                            <Button size="sm" variant="secondary" className="col-span-2" onClick={() => setScorerSelect(null)}>Cancel</Button>
                          </div>
                        </Card>
                      )}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="teams" className="space-y-6">
           <div className="flex justify-between items-center">
             <h2 className="text-xl font-bold font-heading uppercase tracking-wide">Teams</h2>
             <Button onClick={() => setShowTeamForm(!showTeamForm)} className="gap-2">
               <Plus className="w-4 h-4" /> {showTeamForm ? 'Cancel' : 'New Team'}
             </Button>
          </div>

          <AnimatePresence>
            {showTeamForm && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                <Card className="bg-card/30 border-primary/20 p-6">
                    <form onSubmit={handleCreateTeam} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      <Input placeholder="Team Name" value={newTeam.name} onChange={e => setNewTeam({...newTeam, name: e.target.value})} />
                      <Input placeholder="Coach Name" value={newTeam.coachName} onChange={e => setNewTeam({...newTeam, coachName: e.target.value})} />
                      <Input placeholder="Home Stadium" value={newTeam.homeStadium} onChange={e => setNewTeam({...newTeam, homeStadium: e.target.value})} />
                      <Select value={newTeam.isPersonal ? 'personal' : 'vital'} onValueChange={v => setNewTeam({...newTeam, isPersonal: v === 'personal'})}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="vital">Vital</SelectItem>
                          <SelectItem value="personal">Personal</SelectItem>
                        </SelectContent>
                      </Select>
                      <Button type="submit" className="bg-primary font-heading uppercase tracking-widest lg:col-span-4">Save Team</Button>
                    </form>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {teams.map(team => (
              <Card key={team.id} className="bg-background/40 border-white/5 flex items-center justify-between p-4 group">
                <div className="flex items-center gap-4">
                  <span className="text-2xl">{team.logo}</span>
                  <div>
                    <div className="font-bold font-heading">{team.name}</div>
                    <div className="text-[10px] text-muted-foreground uppercase">{team.isPersonal ? 'Personal' : 'Vital'} • {team.coachName}</div>
                  </div>
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button size="icon" variant="ghost" className="text-destructive" onClick={() => deleteTeam(team.id)}><Trash className="w-4 h-4" /></Button>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="players" className="space-y-6">
          <div className="flex justify-between items-center">
             <h2 className="text-xl font-bold font-heading uppercase tracking-wide">Players Registry</h2>
             <Button onClick={() => { setShowPlayerForm(!showPlayerForm); setEditingPlayer(null); }} className="gap-2">
               <Plus className="w-4 h-4" /> {showPlayerForm ? 'Cancel' : 'Register Player'}
             </Button>
          </div>

          <AnimatePresence>
            {showPlayerForm && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                <Card className="bg-card/30 border-primary/20 p-6">
                    <form onSubmit={handleCreatePlayer} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      <Input placeholder="Full Name" value={newPlayer.name} onChange={e => setNewPlayer({...newPlayer, name: e.target.value})} />
                      <Input placeholder="Nationality" value={newPlayer.nationality} onChange={e => setNewPlayer({...newPlayer, nationality: e.target.value})} />
                      <Select value={newPlayer.teamId} onValueChange={v => setNewPlayer({...newPlayer, teamId: v})}>
                        <SelectTrigger><SelectValue placeholder="Team" /></SelectTrigger>
                        <SelectContent>{teams.map(t => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}</SelectContent>
                      </Select>
                      <Input type="number" placeholder="Jersey #" value={newPlayer.number} onChange={e => setNewPlayer({...newPlayer, number: e.target.value})} />
                      <Select value={newPlayer.position} onValueChange={v => setNewPlayer({...newPlayer, position: v as any})}>
                        <SelectTrigger><SelectValue placeholder="Position" /></SelectTrigger>
                        <SelectContent><SelectItem value="GK">GK</SelectItem><SelectItem value="DF">DF</SelectItem><SelectItem value="MF">MF</SelectItem><SelectItem value="FW">FW</SelectItem></SelectContent>
                      </Select>
                      <Select value={newPlayer.category} onValueChange={v => setNewPlayer({...newPlayer, category: v as any})}>
                        <SelectTrigger><SelectValue placeholder="Category" /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="VITAL">Vital</SelectItem>
                            <SelectItem value="PERSONAL">Personal</SelectItem>
                            <SelectItem value="BOTH">Both</SelectItem>
                        </SelectContent>
                      </Select>
                      <Input placeholder="Phone Number" value={newPlayer.phone} onChange={e => setNewPlayer({...newPlayer, phone: e.target.value})} />
                      <Input placeholder="4-digit PIN" value={newPlayer.pin} onChange={e => setNewPlayer({...newPlayer, pin: e.target.value})} maxLength={4} />
                      <Button type="submit" className="bg-primary font-heading uppercase tracking-widest">{editingPlayer ? 'Update' : 'Register'}</Button>
                    </form>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="space-y-2">
            {players.map(player => (
              <Card key={player.id} className="p-4 bg-background/40 border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center font-bold">#{player.number}</div>
                  <div>
                    <div className="font-bold">{player.name}</div>
                    <div className="text-[10px] text-muted-foreground uppercase">{player.category} • {player.phone}</div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button size="icon" variant="ghost" onClick={() => startEditPlayer(player)}><Edit className="w-4 h-4" /></Button>
                  <Button size="icon" variant="ghost" className="text-destructive" onClick={() => deletePlayer(player.id)}><Trash className="w-4 h-4" /></Button>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}