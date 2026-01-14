import React, { createContext, useContext, useState } from 'react';

// Types
export type MatchStatus = 'UPCOMING' | 'LIVE' | 'FINISHED';
export type MatchType = 'FRIENDLY' | 'LEAGUE' | 'TOURNAMENT';
export type PlayerCategory = 'VITAL' | 'PERSONAL' | 'BOTH';
export type MatchCategory = 'VITAL' | 'PERSONAL';

export const PERSONAL_LEAGUES = [
  "English Premier League (EPL): (England) {MUN vs LIV}",
  "Spanish La Liga: (Spain) {FCB vs RMA}",
  "German Bundesliga: (Germany) {BM vs DOR}",
  "Italian Serie A: (Italy) {JUV vs ACM}",
  "Brazilian Serie A: (Brazil) {FLA vs SAN}",
  "Major League Soccer (MLS): (USA) {INM vs PFT}",
  "Champions League: (Matriox vs The Regiments)"
];

export interface Team {
  id: string;
  name: string;
  logo: string;
  wins: number;
  draws: number;
  losses: number;
  points: number;
  goalsFor: number;
  goalsAgainst: number;
  isPersonal?: boolean;
  coachName?: string;
  homeStadium?: string;
  season?: string;
}

export interface Player {
  id: string;
  name: string;
  teamId: string;
  position: 'GK' | 'DF' | 'MF' | 'FW';
  number: number;
  goals: number;
  assists: number;
  matches: number;
  photo: string;
  dob?: string;
  nationality?: string;
  category: PlayerCategory;
  phone?: string;
  pin?: string;
}

export interface MatchEvent {
  id: string;
  type: 'GOAL' | 'YELLOW_CARD' | 'RED_CARD' | 'SUBSTITUTION';
  minute: number;
  playerId: string;
  teamId: string;
  assistId?: string;
}

export interface Poll {
  id: string;
  teamAId: string;
  teamBId: string;
  venue: string;
  options: string[];
  votes: Record<string, { option: string, team: string }>; // pin -> vote
  active: boolean;
}

export interface Match {
  id: string;
  homeTeamId: string;
  awayTeamId: string;
  date: string;
  time: string;
  venue: string;
  status: MatchStatus;
  type: MatchType;
  category: MatchCategory;
  personalLeague?: string;
  homeLineup: string[]; // player IDs
  awayLineup: string[]; // player IDs
  referee?: string;
  homeScore: number;
  awayScore: number;
  events: MatchEvent[];
  season: string;
}

interface StoreContextType {
  teams: Team[];
  players: Player[];
  matches: Match[];
  polls: Poll[];
  addMatch: (match: any) => void;
  updateMatch: (id: string, updates: Partial<Match>) => void;
  deleteMatch: (id: string) => void;
  addGoal: (matchId: string, teamId: string, playerId: string, minute: number, assistId?: string) => void;
  addTeam: (team: any) => void;
  updateTeam: (id: string, updates: Partial<Team>) => void;
  deleteTeam: (id: string) => void;
  addPlayer: (player: any) => void;
  updatePlayer: (id: string, updates: Partial<Player>) => void;
  deletePlayer: (id: string) => void;
  addPoll: (poll: any) => void;
  updatePoll: (id: string, updates: Partial<Poll>) => void;
  deletePoll: (id: string) => void;
  voteInPoll: (pollId: string, pin: string, team: string, option: string) => boolean;
  getTeam: (id: string) => Team | undefined;
  getPlayer: (id: string) => Player | undefined;
  isAdmin: boolean;
  login: (pin: string) => boolean;
  logout: () => void;
  currentSeason: string;
  setCurrentSeason: (season: string) => void;
}

const INITIAL_TEAMS: Team[] = [
  { id: 't1', name: 'Neon Strikers', logo: '⚡', wins: 5, draws: 2, losses: 1, points: 17, goalsFor: 18, goalsAgainst: 8, coachName: 'Coach Spark', homeStadium: 'Neon Arena', season: '25-26' },
  { id: 't2', name: 'Dark Knights', logo: '🛡️', wins: 4, draws: 3, losses: 1, points: 15, goalsFor: 14, goalsAgainst: 7, coachName: 'Coach Steel', homeStadium: 'Shadow Park', season: '25-26' },
];

const INITIAL_PLAYERS: Player[] = [
  { id: 'pl1', name: 'Alex Bolt', teamId: 't1', position: 'FW', number: 10, goals: 8, assists: 3, matches: 8, photo: '', category: 'VITAL', phone: '1234567890', pin: '1111' },
  { id: 'pl2', name: 'Leo Flux', teamId: 't2', position: 'FW', number: 9, goals: 10, assists: 2, matches: 8, photo: '', category: 'BOTH', phone: '0987654321', pin: '2222' },
];

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [teams, setTeams] = useState<Team[]>(INITIAL_TEAMS);
  const [players, setPlayers] = useState<Player[]>(INITIAL_PLAYERS);
  const [matches, setMatches] = useState<Match[]>([]);
  const [polls, setPolls] = useState<Poll[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [currentSeason, setCurrentSeason] = useState("25-26");

  const login = (pin: string) => {
    if (pin === '1026') {
      setIsAdmin(true);
      return true;
    }
    return false;
  };

  const logout = () => setIsAdmin(false);

  const addTeam = (teamData: any) => {
    const newTeam: Team = {
      ...teamData,
      id: Math.random().toString(36).substr(2, 9),
      wins: 0, draws: 0, losses: 0, points: 0, goalsFor: 0, goalsAgainst: 0,
      season: currentSeason
    };
    setTeams(prev => [...prev, newTeam]);
  };

  const updateTeam = (id: string, updates: Partial<Team>) => {
    setTeams(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t));
  };

  const deleteTeam = (id: string) => {
    setTeams(prev => prev.filter(t => t.id !== id));
  };

  const addPlayer = (playerData: any) => {
    const newPlayer: Player = {
      ...playerData,
      id: Math.random().toString(36).substr(2, 9),
    };
    setPlayers(prev => [...prev, newPlayer]);
  };

  const updatePlayer = (id: string, updates: Partial<Player>) => {
    setPlayers(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
  };

  const deletePlayer = (id: string) => {
    setPlayers(prev => prev.filter(p => p.id !== id));
  };

  const addMatch = (matchData: any) => {
    const newMatch: Match = {
      ...matchData,
      id: Math.random().toString(36).substr(2, 9),
      homeScore: 0,
      awayScore: 0,
      events: [],
      season: currentSeason
    };
    setMatches(prev => [...prev, newMatch]);
  };

  const updateMatch = (id: string, updates: Partial<Match>) => {
    setMatches(prev => prev.map(m => m.id === id ? { ...m, ...updates } : m));
  };

  const deleteMatch = (id: string) => {
    setMatches(prev => prev.filter(m => m.id !== id));
  };

  const addGoal = (matchId: string, teamId: string, playerId: string, minute: number, assistId?: string) => {
    setMatches(prev => prev.map(m => {
      if (m.id !== matchId) return m;
      const isHome = m.homeTeamId === teamId;
      return {
        ...m,
        homeScore: isHome ? m.homeScore + 1 : m.homeScore,
        awayScore: !isHome ? m.awayScore + 1 : m.awayScore,
        events: [...m.events, { id: Math.random().toString(36).substr(2, 9), type: 'GOAL', minute, playerId, teamId, assistId }]
      };
    }));

    setPlayers(prev => prev.map(p => {
      if (p.id === playerId) return { ...p, goals: p.goals + 1 };
      if (p.id === assistId) return { ...p, assists: p.assists + 1 };
      return p;
    }));
  };

  const addPoll = (pollData: any) => {
    const newPoll: Poll = {
      ...pollData,
      id: Math.random().toString(36).substr(2, 9),
      votes: {},
      active: true
    };
    setPolls(prev => [...prev, newPoll]);
  };

  const updatePoll = (id: string, updates: Partial<Poll>) => {
    setPolls(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
  };

  const deletePoll = (id: string) => {
    setPolls(prev => prev.filter(p => p.id !== id));
  };

  const voteInPoll = (pollId: string, pin: string, team: string, option: string) => {
    const player = players.find(p => p.pin === pin);
    if (!player) return false;
    setPolls(prev => prev.map(p => p.id === pollId ? { ...p, votes: { ...p.votes, [pin]: { team, option } } } : p));
    return true;
  };

  const getTeam = (id: string) => teams.find(t => t.id === id);
  const getPlayer = (id: string) => players.find(p => p.id === id);

  return (
    <StoreContext.Provider value={{
      teams, players, matches, polls, isAdmin, login, logout, currentSeason, setCurrentSeason,
      addMatch, updateMatch, deleteMatch, addGoal,
      addTeam, updateTeam, deleteTeam,
      addPlayer, updatePlayer, deletePlayer,
      addPoll, updatePoll, deletePoll, voteInPoll,
      getTeam, getPlayer
    }}>
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) throw new Error('useStore must be used within a StoreProvider');
  return context;
};