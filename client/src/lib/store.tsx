import React, { createContext, useContext, useState, useEffect } from 'react';
import { format, addDays, subDays } from 'date-fns';

// Types
export type MatchStatus = 'UPCOMING' | 'LIVE' | 'FINISHED';
export type MatchType = 'FRIENDLY' | 'LEAGUE' | 'TOURNAMENT';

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
}

export interface MatchEvent {
  id: string;
  type: 'GOAL' | 'YELLOW_CARD' | 'RED_CARD' | 'SUBSTITUTION';
  minute: number;
  playerId: string;
  teamId: string;
  assistId?: string;
}

export interface Match {
  id: string;
  homeTeamId: string;
  awayTeamId: string;
  date: string; // ISO string
  time: string; // HH:mm
  venue: string;
  status: MatchStatus;
  type: MatchType;
  referee?: string;
  homeScore: number;
  awayScore: number;
  events: MatchEvent[];
}

interface StoreContextType {
  teams: Team[];
  players: Player[];
  matches: Match[];
  addMatch: (match: Omit<Match, 'id' | 'homeScore' | 'awayScore' | 'events'>) => void;
  updateMatch: (id: string, updates: Partial<Match>) => void;
  deleteMatch: (id: string) => void;
  addGoal: (matchId: string, teamId: string, playerId: string, minute: number, assistId?: string) => void;
  addTeam: (team: Omit<Team, 'id' | 'points' | 'wins' | 'draws' | 'losses' | 'goalsFor' | 'goalsAgainst'>) => void;
  updateTeam: (id: string, updates: Partial<Team>) => void;
  deleteTeam: (id: string) => void;
  addPlayer: (player: Omit<Player, 'id'>) => void;
  updatePlayer: (id: string, updates: Partial<Player>) => void;
  deletePlayer: (id: string) => void;
  getTeam: (id: string) => Team | undefined;
  getPlayer: (id: string) => Player | undefined;
  isAdmin: boolean;
  login: (pin: string) => boolean;
  logout: () => void;
}

// Mock Data
const INITIAL_TEAMS: Team[] = [
  { id: 't1', name: 'Neon Strikers', logo: '⚡', wins: 5, draws: 2, losses: 1, points: 17, goalsFor: 18, goalsAgainst: 8, coachName: 'Coach Spark', homeStadium: 'Neon Arena' },
  { id: 't2', name: 'Dark Knights', logo: '🛡️', wins: 4, draws: 3, losses: 1, points: 15, goalsFor: 14, goalsAgainst: 7, coachName: 'Coach Steel', homeStadium: 'Shadow Park' },
  { id: 't3', name: 'Cyber United', logo: '🤖', wins: 3, draws: 1, losses: 4, points: 10, goalsFor: 11, goalsAgainst: 15, coachName: 'Coach Byte', homeStadium: 'Silicon Stadium' },
  { id: 'p1', name: 'Secret Squad', logo: '🕵️', wins: 8, draws: 0, losses: 0, points: 24, goalsFor: 30, goalsAgainst: 2, isPersonal: true, coachName: 'Agent X', homeStadium: 'The Bunker' },
];

const INITIAL_PLAYERS: Player[] = [
  { id: 'pl1', name: 'Alex Bolt', teamId: 't1', position: 'FW', number: 10, goals: 8, assists: 3, matches: 8, photo: '' },
  { id: 'pl2', name: 'Leo Flux', teamId: 't2', position: 'FW', number: 9, goals: 10, assists: 2, matches: 8, photo: '' },
];

const INITIAL_MATCHES: Match[] = [
  {
    id: 'm1',
    homeTeamId: 't1',
    awayTeamId: 't2',
    date: new Date().toISOString(),
    time: '20:00',
    venue: 'Cyber Arena',
    status: 'LIVE',
    type: 'LEAGUE',
    referee: 'Judge Dredd',
    homeScore: 2,
    awayScore: 1,
    events: [
      { id: 'e1', type: 'GOAL', minute: 15, playerId: 'pl1', teamId: 't1' },
    ]
  },
];

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [teams, setTeams] = useState<Team[]>(INITIAL_TEAMS);
  const [players, setPlayers] = useState<Player[]>(INITIAL_PLAYERS);
  const [matches, setMatches] = useState<Match[]>(INITIAL_MATCHES);
  const [isAdmin, setIsAdmin] = useState(false);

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
      wins: 0, draws: 0, losses: 0, points: 0, goalsFor: 0, goalsAgainst: 0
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
      events: []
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

  const getTeam = (id: string) => teams.find(t => t.id === id);
  const getPlayer = (id: string) => players.find(p => p.id === id);

  return (
    <StoreContext.Provider value={{
      teams, players, matches, isAdmin, login, logout,
      addMatch, updateMatch, deleteMatch, addGoal,
      addTeam, updateTeam, deleteTeam,
      addPlayer, updatePlayer, deletePlayer,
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