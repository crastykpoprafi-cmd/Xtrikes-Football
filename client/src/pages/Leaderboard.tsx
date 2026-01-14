import React, { useState } from "react";
import { useStore } from "@/lib/store";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Lock, Eye, EyeOff, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

export default function Leaderboard() {
  const { teams, matches } = useStore();
  const [viewType, setViewType] = useState<'vital' | 'personal'>('vital');
  const [pin, setPin] = useState('');
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [error, setError] = useState('');

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin === '5869') {
      setIsUnlocked(true);
      setError('');
      toast.success("Personal League Access Granted");
    } else {
      setError('Invalid PIN. Access Denied.');
      setPin('');
    }
  };

  const [selectedLeague, setSelectedLeague] = useState<string | null>(null);

  const calculateTable = (tableMatches: any[], teamList: any[]) => {
    const table: Record<string, any> = {};
    teamList.forEach(t => {
      table[t.id] = { ...t, wins: 0, draws: 0, losses: 0, points: 0, goalsFor: 0, goalsAgainst: 0, matchesPlayed: 0 };
    });

    const filteredMatches = tableMatches.filter(m => 
      !selectedLeague || m.personalLeague === selectedLeague
    );

    filteredMatches.forEach(match => {
      const home = table[match.homeTeamId];
      const away = table[match.awayTeamId];
      if (!home || !away) return;

      home.matchesPlayed++;
      away.matchesPlayed++;
      home.goalsFor += match.homeScore;
      home.goalsAgainst += match.awayScore;
      away.goalsFor += match.awayScore;
      away.goalsAgainst += match.homeScore;

      if (match.homeScore > match.awayScore) {
        home.wins++;
        home.points += 3;
        away.losses++;
      } else if (match.homeScore < match.awayScore) {
        away.wins++;
        away.points += 3;
        home.losses++;
      } else {
        home.draws++;
        away.draws++;
        home.points += 1;
        away.points += 1;
      }
    });

    return Object.values(table).sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      const aGD = a.goalsFor - a.goalsAgainst;
      const bGD = b.goalsFor - b.goalsAgainst;
      if (bGD !== aGD) return bGD - aGD;
      return b.goalsFor - a.goalsFor;
    });
  };

  const relevantMatches = matches.filter(m => 
    m.status === 'FINISHED' && (viewType === 'vital' ? m.category === 'VITAL' : m.category === 'PERSONAL')
  );
  
  const relevantTeams = teams.filter(t => 
    viewType === 'vital' ? !t.isPersonal : t.isPersonal
  );

  const sortedTeams = calculateTable(relevantMatches, relevantTeams);

  const personalLeagues = Array.from(new Set(matches.filter(m => m.category === 'PERSONAL').map(m => m.personalLeague).filter(Boolean)));

  return (
    <div className="container py-12 px-4">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <h1 className="text-4xl font-bold uppercase font-heading">League Table</h1>
        
        <div className="flex gap-2 p-1 bg-secondary/30 rounded-lg border border-white/5">
          <Button 
            variant={viewType === 'vital' ? 'default' : 'ghost'} 
            size="sm"
            onClick={() => { setViewType('vital'); setIsUnlocked(false); }}
            className="font-heading uppercase tracking-wider"
          >
            Vital
          </Button>
          <Button 
            variant={viewType === 'personal' ? 'default' : 'ghost'} 
            size="sm"
            onClick={() => setViewType('personal')}
            className="font-heading uppercase tracking-wider flex gap-2 items-center"
          >
            {isUnlocked ? <Eye className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
            Personal
          </Button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {viewType === 'personal' && !isUnlocked ? (
          <motion.div
            key="pin-entry"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="max-w-md mx-auto"
          >
            <Card className="bg-card/50 backdrop-blur border-primary/20">
              <CardHeader className="text-center">
                <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                  <Lock className="w-6 h-6 text-primary" />
                </div>
                <CardTitle className="font-heading uppercase">Restricted Access</CardTitle>
                <p className="text-sm text-muted-foreground mt-2">Enter 4-digit PIN to view Personal teams</p>
              </CardHeader>
              <CardContent>
                <form onSubmit={handlePinSubmit} className="space-y-4">
                  <Input 
                    type="password" 
                    maxLength={4}
                    placeholder="••••"
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                    className="text-center text-2xl tracking-[1em] h-14"
                  />
                  {error && (
                    <div className="flex items-center gap-2 text-destructive text-sm bg-destructive/10 p-3 rounded border border-destructive/20">
                      <AlertCircle className="w-4 h-4" />
                      {error}
                    </div>
                  )}
                  <Button type="submit" className="w-full h-12 font-heading uppercase tracking-widest">
                    Unlock View
                  </Button>
                </form>
              </CardContent>
            </Card>
          </motion.div>
        ) : (
          <motion.div
            key="table"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            {viewType === 'personal' && isUnlocked && personalLeagues.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4">
                <Button 
                  variant={selectedLeague === null ? 'secondary' : 'outline'} 
                  size="sm"
                  onClick={() => setSelectedLeague(null)}
                  className="text-[10px] uppercase"
                >
                  All Leagues
                </Button>
                {personalLeagues.map(league => (
                  <Button 
                    key={league}
                    variant={selectedLeague === league ? 'secondary' : 'outline'} 
                    size="sm"
                    onClick={() => setSelectedLeague(league || null)}
                    className="text-[10px] uppercase"
                  >
                    {league}
                  </Button>
                ))}
              </div>
            )}
            <Card className="bg-card/50 backdrop-blur">
              <CardContent className="p-0 sm:p-6 overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[50px]">Pos</TableHead>
                      <TableHead>Team</TableHead>
                      <TableHead className="text-center">P</TableHead>
                      <TableHead className="text-center">W</TableHead>
                      <TableHead className="text-center">D</TableHead>
                      <TableHead className="text-center">L</TableHead>
                      <TableHead className="text-center hidden md:table-cell">GF</TableHead>
                      <TableHead className="text-center hidden md:table-cell">GA</TableHead>
                      <TableHead className="text-center">GD</TableHead>
                      <TableHead className="text-center font-bold">Pts</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sortedTeams.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={10} className="h-32 text-center text-muted-foreground">
                          No teams found in this category.
                        </TableCell>
                      </TableRow>
                    ) : (
                      sortedTeams.map((team: any, index: number) => (
                        <TableRow key={team.id} className="hover:bg-primary/5 transition-colors group">
                          <TableCell className="font-medium">{index + 1}</TableCell>
                          <TableCell className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded overflow-hidden bg-secondary flex items-center justify-center">
                              {team.logo?.includes('data:image') ? <img src={team.logo} className="w-full h-full object-cover" /> : <span className="text-xl">{team.logo}</span>}
                            </div>
                            <span className="font-bold whitespace-nowrap">{team.name}</span>
                          </TableCell>
                          <TableCell className="text-center">{team.matchesPlayed}</TableCell>
                          <TableCell className="text-center">{team.wins}</TableCell>
                          <TableCell className="text-center">{team.draws}</TableCell>
                          <TableCell className="text-center">{team.losses}</TableCell>
                          <TableCell className="text-center hidden md:table-cell">{team.goalsFor}</TableCell>
                          <TableCell className="text-center hidden md:table-cell">{team.goalsAgainst}</TableCell>
                          <TableCell className="text-center">{(team.goalsFor - team.goalsAgainst)}</TableCell>
                          <TableCell className="text-center font-bold text-primary group-hover:text-neon">{team.points}</TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}