import React, { useState } from "react";
import { useStore, PERSONAL_LEAGUES } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Plus, Edit, Shield, Trophy, Activity, Trash, 
  Lock, Users, User, Save, Phone, Image as ImageIcon, BarChart2
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { MatchStatus, MatchType, Team, Player, PlayerCategory, MatchCategory } from "@/lib/store";

export default function AdminDashboard() {
  const { 
    matches, teams, players, polls, isAdmin, login, logout, currentSeason, setCurrentSeason,
    updateMatch, addGoal, deleteMatch, addMatch,
    addTeam, updateTeam, deleteTeam,
    addPlayer, updatePlayer, deletePlayer,
    addPoll, updatePoll, deletePoll
  } = useStore();

  const [pin, setPin] = useState('');
  const [showGoalForm, setShowGoalForm] = useState<string | null>(null);
  const [goalData, setGoalData] = useState({ playerId: '', minute: '', teamId: '' });
  const [isUpdatingSeason, setIsUpdatingSeason] = useState(false);
  const [newSeasonLabel, setNewSeasonLabel] = useState(currentSeason);
  
  const [showMatchForm, setShowMatchForm] = useState(false);
  const [showTeamForm, setShowTeamForm] = useState(false);
  const [showPlayerForm, setShowPlayerForm] = useState(false);
  const [showPollForm, setShowPollForm] = useState(false);
  const [editingPlayer, setEditingPlayer] = useState<string | null>(null);
  const [editingPoll, setEditingPoll] = useState<string | null>(null);

  const [newMatch, setNewMatch] = useState<{
    date: string;
    time: string;
    venue: string;
    homeTeamId: string;
    awayTeamId: string;
    type: MatchType;
    category: MatchCategory;
    personalLeague?: string;
    homeLineup: string[];
    awayLineup: string[];
    referee: string;
    status: MatchStatus;
  }>({
    date: '', time: '', venue: '', homeTeamId: '', awayTeamId: '', type: 'LEAGUE', category: 'VITAL', homeLineup: [], awayLineup: [], referee: '', status: 'UPCOMING'
  });

  const [newTeam, setNewTeam] = useState({
    name: '', logo: '', coachName: '', homeStadium: '', isPersonal: false
  });

  const [newPlayer, setNewPlayer] = useState({
    name: '', teamId: '', position: 'FW' as any, number: '', dob: '', nationality: '', photo: '', category: 'VITAL' as any, phone: '', pin: ''
  });

  const [newPoll, setNewPoll] = useState({
    teamAId: '', teamBId: '', venue: '', options: ['', '']
  });

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (login(pin)) toast.success("Welcome Admin");
    else toast.error("Invalid PIN");
  };

  const handleCreateMatch = (e: React.FormEvent) => {
    e.preventDefault();
    addMatch(newMatch);
    setShowMatchForm(false);
    toast.success("Match created");
  };

  const handleTeamLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setNewTeam({ ...newTeam, logo: reader.result as string });
      reader.readAsDataURL(file);
    }
  };

  const handlePlayerPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setNewPlayer({ ...newPlayer, photo: reader.result as string });
      reader.readAsDataURL(file);
    }
  };

  const handleCreateTeam = (e: React.FormEvent) => {
    e.preventDefault();
    addTeam(newTeam);
    setShowTeamForm(false);
    setNewTeam({ name: '', logo: '', coachName: '', homeStadium: '', isPersonal: false });
    toast.success("Team created");
  };

  const handleCreatePlayer = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingPlayer) {
      updatePlayer(editingPlayer, { ...newPlayer, number: Number(newPlayer.number) });
      setEditingPlayer(null);
    } else {
      addPlayer({ ...newPlayer, number: Number(newPlayer.number), goals: 0, assists: 0, matches: 0 });
    }
    setShowPlayerForm(false);
    setNewPlayer({ name: '', teamId: '', position: 'FW', number: '', dob: '', nationality: '', photo: '', category: 'VITAL', phone: '', pin: '' });
  };

  const handleCreatePoll = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingPoll) {
      updatePoll(editingPoll, newPoll);
      setEditingPoll(null);
    } else {
      addPoll(newPoll);
    }
    setShowPollForm(false);
    setNewPoll({ teamAId: '', teamBId: '', venue: '', options: ['', ''] });
    toast.success(editingPoll ? "Poll updated" : "Poll created");
  };

  if (!isAdmin) {
    return (
      <div className="container min-h-[70vh] flex items-center justify-center px-4">
        <Card className="w-full max-w-md bg-card/50 backdrop-blur border-primary/20">
          <CardHeader className="text-center">
            <Lock className="mx-auto w-8 h-8 text-primary mb-2" />
            <CardTitle className="font-heading text-2xl uppercase tracking-widest">Admin Access</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <Input type="password" placeholder="Admin PIN" value={pin} onChange={(e) => setPin(e.target.value)} className="h-12 text-center text-xl tracking-[0.5em]" maxLength={4} />
              <Button type="submit" className="w-full h-12 bg-primary">Login</Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container py-8 px-4 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold font-heading uppercase">Command Center</h1>
          <p className="text-primary text-xs font-mono uppercase">Season {currentSeason}</p>
        </div>
        <Button variant="ghost" onClick={logout}>Logout</Button>
      </div>

      <Tabs defaultValue="matches" className="space-y-8">
        <TabsList className="bg-secondary/30 p-1 grid grid-cols-4 w-fit">
          <TabsTrigger value="matches"><Trophy className="w-4 h-4 mr-2" /> Matches</TabsTrigger>
          <TabsTrigger value="teams"><Shield className="w-4 h-4 mr-2" /> Teams</TabsTrigger>
          <TabsTrigger value="players"><Users className="w-4 h-4 mr-2" /> Players</TabsTrigger>
          <TabsTrigger value="polls"><BarChart2 className="w-4 h-4 mr-2" /> Polls</TabsTrigger>
        </TabsList>

        <TabsContent value="matches" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold font-heading uppercase">Matches</h2>
            <Button onClick={() => setShowMatchForm(!showMatchForm)}><Plus className="w-4 h-4 mr-2" /> Schedule</Button>
          </div>
          {showMatchForm && (
            <Card className="p-6 bg-card/30">
              <form onSubmit={handleCreateMatch} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <Input type="date" value={newMatch.date} onChange={e => setNewMatch({...newMatch, date: e.target.value})} />
                <Input type="time" value={newMatch.time} onChange={e => setNewMatch({...newMatch, time: e.target.value})} />
                <Input placeholder="Venue" value={newMatch.venue} onChange={e => setNewMatch({...newMatch, venue: e.target.value})} />
                <Select value={newMatch.homeTeamId} onValueChange={v => setNewMatch({...newMatch, homeTeamId: v, homeLineup: []})}>
                  <SelectTrigger><SelectValue placeholder="Home Team" /></SelectTrigger>
                  <SelectContent>{teams.map(t => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}</SelectContent>
                </Select>
                <Select value={newMatch.awayTeamId} onValueChange={v => setNewMatch({...newMatch, awayTeamId: v, awayLineup: []})}>
                  <SelectTrigger><SelectValue placeholder="Away Team" /></SelectTrigger>
                  <SelectContent>{teams.map(t => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}</SelectContent>
                </Select>
                <Select value={newMatch.category} onValueChange={v => setNewMatch({...newMatch, category: v as any})}>
                  <SelectTrigger><SelectValue placeholder="Match Category" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="VITAL">Vital</SelectItem>
                    <SelectItem value="PERSONAL">Personal</SelectItem>
                  </SelectContent>
                </Select>
                {newMatch.category === 'PERSONAL' && (
                  <Select value={newMatch.personalLeague} onValueChange={v => setNewMatch({...newMatch, personalLeague: v})}>
                    <SelectTrigger><SelectValue placeholder="Select League" /></SelectTrigger>
                    <SelectContent>{PERSONAL_LEAGUES.map(l => <SelectItem key={l} value={l}>{l}</SelectItem>)}</SelectContent>
                  </Select>
                )}
                <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs uppercase font-bold text-muted-foreground">Home Lineup</label>
                    <div className="grid grid-cols-2 gap-2 h-32 overflow-y-auto p-2 border border-white/10 rounded">
                      {players.filter(p => p.teamId === newMatch.homeTeamId).map(p => (
                        <div key={p.id} className="flex items-center gap-2">
                          <input type="checkbox" checked={newMatch.homeLineup.includes(p.id)} onChange={e => {
                            const lineup = e.target.checked ? [...newMatch.homeLineup, p.id] : newMatch.homeLineup.filter(id => id !== p.id);
                            setNewMatch({...newMatch, homeLineup: lineup});
                          }} />
                          <span className="text-xs">{p.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs uppercase font-bold text-muted-foreground">Away Lineup</label>
                    <div className="grid grid-cols-2 gap-2 h-32 overflow-y-auto p-2 border border-white/10 rounded">
                      {players.filter(p => p.teamId === newMatch.awayTeamId).map(p => (
                        <div key={p.id} className="flex items-center gap-2">
                          <input type="checkbox" checked={newMatch.awayLineup.includes(p.id)} onChange={e => {
                            const lineup = e.target.checked ? [...newMatch.awayLineup, p.id] : newMatch.awayLineup.filter(id => id !== p.id);
                            setNewMatch({...newMatch, awayLineup: lineup});
                          }} />
                          <span className="text-xs">{p.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                <Button type="submit" className="lg:col-span-3 bg-primary">Save Match</Button>
              </form>
            </Card>
          )}
            {matches.map(m => (
              <Card key={m.id} className="p-4 bg-card/50 border-white/5 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <Badge variant={m.category === 'VITAL' ? 'default' : 'secondary'}>{m.category}</Badge>
                    <div className="flex flex-col">
                      <span className="font-bold">{teams.find(t => t.id === m.homeTeamId)?.name} {m.homeScore} - {m.awayScore} {teams.find(t => t.id === m.awayTeamId)?.name}</span>
                      <span className="text-[10px] uppercase text-muted-foreground">{m.status} • {m.time}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {m.status === 'LIVE' && (
                      <Button size="sm" variant="outline" className="h-8 border-primary/20 text-primary hover:bg-primary/10" onClick={() => setShowGoalForm(m.id)}>
                        <Plus className="w-3 h-3 mr-1" /> Add Goal
                      </Button>
                    )}
                    <Select value={m.status} onValueChange={(v) => updateMatch(m.id, { status: v as MatchStatus })}>
                      <SelectTrigger className="h-8 w-32"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="UPCOMING">Upcoming</SelectItem>
                        <SelectItem value="LIVE">Live</SelectItem>
                        <SelectItem value="FINISHED">Finished</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button size="icon" variant="ghost" className="text-destructive" onClick={() => deleteMatch(m.id)}><Trash className="w-4 h-4" /></Button>
                  </div>
                </div>

                {showGoalForm === m.id && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="p-4 bg-secondary/20 rounded-lg border border-white/5 space-y-4">
                    <div className="flex justify-between items-center">
                      <h4 className="text-xs font-bold uppercase tracking-widest text-primary">Record Goal</h4>
                      <Button variant="ghost" size="sm" onClick={() => setShowGoalForm(null)}>Cancel</Button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <Select value={goalData.teamId} onValueChange={(v) => setGoalData({ ...goalData, teamId: v, playerId: '' })}>
                        <SelectTrigger><SelectValue placeholder="Team" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value={m.homeTeamId}>{teams.find(t => t.id === m.homeTeamId)?.name}</SelectItem>
                          <SelectItem value={m.awayTeamId}>{teams.find(t => t.id === m.awayTeamId)?.name}</SelectItem>
                        </SelectContent>
                      </Select>
                      <Select value={goalData.playerId} onValueChange={(v) => setGoalData({ ...goalData, playerId: v })}>
                        <SelectTrigger><SelectValue placeholder="Scorer" /></SelectTrigger>
                        <SelectContent>
                          {players.filter(p => p.teamId === goalData.teamId).map(p => (
                            <SelectItem key={p.id} value={p.id}>{p.name} (#{p.number})</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Input type="number" placeholder="Minute" value={goalData.minute} onChange={(e) => setGoalData({ ...goalData, minute: e.target.value })} />
                    </div>
                    <Button className="w-full bg-primary" disabled={!goalData.playerId || !goalData.minute || !goalData.teamId} onClick={() => {
                      addGoal(m.id, goalData.teamId, goalData.playerId, parseInt(goalData.minute));
                      setShowGoalForm(null);
                      setGoalData({ playerId: '', minute: '', teamId: '' });
                      toast.success("Goal recorded!");
                    }}>Save Goal</Button>
                  </motion.div>
                )}

                <div className="flex flex-wrap gap-2">
                  {m.events.filter(e => e.type === 'GOAL').map(e => (
                    <Badge key={e.id} variant="outline" className="text-[10px] bg-primary/5">
                      ⚽ {players.find(p => p.id === e.playerId)?.name} ({e.minute}')
                    </Badge>
                  ))}
                </div>
              </Card>
            ))}
        </TabsContent>

        <TabsContent value="teams" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold font-heading uppercase">Teams</h2>
            <Button onClick={() => setShowTeamForm(!showTeamForm)}><Plus className="w-4 h-4 mr-2" /> New Team</Button>
          </div>
          {showTeamForm && (
            <Card className="p-6 bg-card/30">
              <form onSubmit={handleCreateTeam} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input placeholder="Team Name" value={newTeam.name} onChange={e => setNewTeam({...newTeam, name: e.target.value})} />
                <Input placeholder="Coach Name" value={newTeam.coachName} onChange={e => setNewTeam({...newTeam, coachName: e.target.value})} />
                <Input placeholder="Home Stadium" value={newTeam.homeStadium} onChange={e => setNewTeam({...newTeam, homeStadium: e.target.value})} />
                <Select value={newTeam.isPersonal ? 'PERSONAL' : 'VITAL'} onValueChange={v => setNewTeam({...newTeam, isPersonal: v === 'PERSONAL'})}>
                  <SelectTrigger><SelectValue placeholder="Team Category" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="VITAL">Vital</SelectItem>
                    <SelectItem value="PERSONAL">Personal</SelectItem>
                  </SelectContent>
                </Select>
                <div className="flex items-center gap-4">
                  <Button type="button" variant="outline" className="flex-1 h-10 relative">
                    <ImageIcon className="w-4 h-4 mr-2" /> {newTeam.logo ? 'Change Photo' : 'Upload Photo'}
                    <input type="file" accept="image/*" onChange={handleTeamLogoUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
                  </Button>
                  {newTeam.logo && <div className="w-10 h-10 border rounded overflow-hidden"><img src={newTeam.logo} className="w-full h-full object-cover" /></div>}
                </div>
                <Button type="submit" className="md:col-span-2 bg-primary">Create Team</Button>
              </form>
            </Card>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {teams.map(t => (
              <Card key={t.id} className="p-4 flex items-center justify-between group">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-secondary rounded flex items-center justify-center overflow-hidden">
                    {t.logo.includes('data:image') ? <img src={t.logo} className="w-full h-full object-cover" /> : <span className="text-xl">{t.logo}</span>}
                  </div>
                  <div>
                    <h3 className="font-bold">{t.name}</h3>
                    <p className="text-xs text-muted-foreground">{t.coachName}</p>
                  </div>
                </div>
                <Button size="icon" variant="ghost" className="text-destructive opacity-0 group-hover:opacity-100" onClick={() => deleteTeam(t.id)}><Trash className="w-4 h-4" /></Button>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="players" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold font-heading uppercase">Players</h2>
            <Button onClick={() => setShowPlayerForm(!showPlayerForm)}><Plus className="w-4 h-4 mr-2" /> Register</Button>
          </div>
          {showPlayerForm && (
            <Card className="p-6 bg-card/30">
              <form onSubmit={handleCreatePlayer} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Input placeholder="Full Name" value={newPlayer.name} onChange={e => setNewPlayer({...newPlayer, name: e.target.value})} />
                <Input type="date" placeholder="Birth Date" value={newPlayer.dob} onChange={e => setNewPlayer({...newPlayer, dob: e.target.value})} />
                <Input placeholder="Nationality" value={newPlayer.nationality} onChange={e => setNewPlayer({...newPlayer, nationality: e.target.value})} />
                <Input placeholder="Jersey #" value={newPlayer.number} onChange={e => setNewPlayer({...newPlayer, number: e.target.value})} />
                <Select value={newPlayer.teamId} onValueChange={v => setNewPlayer({...newPlayer, teamId: v})}>
                  <SelectTrigger><SelectValue placeholder="Team" /></SelectTrigger>
                  <SelectContent>{teams.map(t => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}</SelectContent>
                </Select>
                <Select value={newPlayer.category} onValueChange={v => setNewPlayer({...newPlayer, category: v})}>
                  <SelectTrigger><SelectValue placeholder="Category" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="VITAL">Vital</SelectItem>
                    <SelectItem value="PERSONAL">Personal</SelectItem>
                    <SelectItem value="BOTH">Both</SelectItem>
                  </SelectContent>
                </Select>
                <div className="flex items-center gap-2">
                   <Button type="button" variant="outline" className="flex-1 relative h-10 overflow-hidden">
                      <ImageIcon className="w-4 h-4 mr-2" /> Photo
                      <input type="file" accept="image/*" onChange={handlePlayerPhotoUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
                   </Button>
                   {newPlayer.photo && <div className="w-10 h-10 rounded-full overflow-hidden border"><img src={newPlayer.photo} className="w-full h-full object-cover" /></div>}
                </div>
                <Input placeholder="4-digit PIN" value={newPlayer.pin} onChange={e => setNewPlayer({...newPlayer, pin: e.target.value})} maxLength={4} />
                <Button type="submit" className="bg-primary">Save Player</Button>
              </form>
            </Card>
          )}
          <div className="space-y-2">
            {players.map(p => (
              <Card key={p.id} className="p-3 flex items-center justify-between group">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-secondary rounded-full overflow-hidden flex items-center justify-center">
                    {p.photo.includes('data:image') ? <img src={p.photo} className="w-full h-full object-cover" /> : <User className="w-5 h-5" />}
                  </div>
                  <div>
                    <h3 className="font-bold text-sm">{p.name}</h3>
                    <p className="text-[10px] uppercase text-muted-foreground">{teams.find(t => t.id === p.teamId)?.name} • #{p.number}</p>
                  </div>
                </div>
                <Button size="icon" variant="ghost" className="text-destructive opacity-0 group-hover:opacity-100" onClick={() => deletePlayer(p.id)}><Trash className="w-4 h-4" /></Button>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="polls" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold font-heading uppercase">Live Polls</h2>
            <Button onClick={() => setShowPollForm(!showPollForm)}><Plus className="w-4 h-4 mr-2" /> New Poll</Button>
          </div>
          {showPollForm && (
            <Card className="p-6 bg-card/30">
              <form onSubmit={handleCreatePoll} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Select value={newPoll.teamAId} onValueChange={v => setNewPoll({...newPoll, teamAId: v})}>
                  <SelectTrigger><SelectValue placeholder="Team A" /></SelectTrigger>
                  <SelectContent>{teams.map(t => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}</SelectContent>
                </Select>
                <Select value={newPoll.teamBId} onValueChange={v => setNewPoll({...newPoll, teamBId: v})}>
                  <SelectTrigger><SelectValue placeholder="Team B" /></SelectTrigger>
                  <SelectContent>{teams.map(t => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}</SelectContent>
                </Select>
                <Input placeholder="Venue" className="md:col-span-2" value={newPoll.venue} onChange={e => setNewPoll({...newPoll, venue: e.target.value})} />
                <Input placeholder="Option 1 (e.g. Win)" value={newPoll.options[0]} onChange={e => {
                  const opts = [...newPoll.options];
                  opts[0] = e.target.value;
                  setNewPoll({...newPoll, options: opts});
                }} />
                <Input placeholder="Option 2 (e.g. Draw)" value={newPoll.options[1]} onChange={e => {
                  const opts = [...newPoll.options];
                  opts[1] = e.target.value;
                  setNewPoll({...newPoll, options: opts});
                }} />
                <Button type="submit" className="md:col-span-2 bg-primary">Launch Poll</Button>
              </form>
            </Card>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             {polls.map(poll => {
               const teamA = teams.find(t => t.id === poll.teamAId);
               const teamB = teams.find(t => t.id === poll.teamBId);
               const totalVotes = Object.keys(poll.votes).length;
               return (
                 <Card key={poll.id} className="p-6 relative overflow-hidden group">
                    <div className="flex justify-between items-center mb-4">
                      <Badge>{poll.active ? 'Active Poll' : 'Inactive'}</Badge>
                      <div className="flex items-center gap-2">
                        <Button size="icon" variant="ghost" onClick={() => {
                          setNewPoll({ teamAId: poll.teamAId, teamBId: poll.teamBId, venue: poll.venue, options: poll.options });
                          setEditingPoll(poll.id);
                          setShowPollForm(true);
                        }}><Edit className="w-4 h-4" /></Button>
                        <Button size="icon" variant="ghost" className="text-destructive" onClick={() => deletePoll(poll.id)}><Trash className="w-4 h-4" /></Button>
                        <span className="text-xs font-mono">{totalVotes} Votes</span>
                      </div>
                    </div>
                    <div className="text-center mb-6">
                      <h3 className="font-heading text-xl uppercase font-bold">{teamA?.name} vs {teamB?.name}</h3>
                      <p className="text-xs text-muted-foreground">{poll.venue}</p>
                    </div>
                    <div className="space-y-4">
                       <div className="space-y-2">
                          {poll.options.map(opt => {
                            const optVotes = Object.values(poll.votes).filter(v => v.option === opt).length;
                            const pct = totalVotes ? Math.round((optVotes / totalVotes) * 100) : 0;
                            return (
                              <div key={opt} className="space-y-1">
                                <div className="flex justify-between text-xs font-bold uppercase">
                                  <span>{opt}</span>
                                  <span>{pct}%</span>
                                </div>
                                <div className="h-2 bg-secondary rounded-full overflow-hidden">
                                  <div className="h-full bg-primary" style={{ width: `${pct}%` }} />
                                </div>
                              </div>
                            );
                          })}
                       </div>
                       
                       <div className="mt-4 pt-4 border-t border-white/5">
                          <h4 className="text-[10px] uppercase font-bold text-primary mb-2">Voter Registry</h4>
                          <div className="space-y-1 max-h-32 overflow-y-auto pr-2 custom-scrollbar">
                             {Object.entries(poll.votes).map(([voterPin, vote]) => {
                               const voter = players.find(p => p.pin === voterPin);
                               return (
                                 <div key={voterPin} className="text-[10px] flex justify-between bg-secondary/20 p-2 rounded">
                                   <span className="font-bold">{voter?.name || 'Unknown'}</span>
                                   <span className="text-muted-foreground italic">
                                     {teams.find(t => t.id === vote.team)?.name}: {vote.option}
                                   </span>
                                 </div>
                               );
                             })}
                             {totalVotes === 0 && <p className="text-[10px] text-muted-foreground italic">No votes yet</p>}
                          </div>
                       </div>
                    </div>
                 </Card>
               );
             })}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}