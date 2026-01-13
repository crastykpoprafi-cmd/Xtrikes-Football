import React, { createContext, useContext, useState, useEffect } from 'react';
import { format, addDays, subDays } from 'date-fns';

// Types
export type MatchStatus = 'UPCOMING' | 'LIVE' | 'FINISHED';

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
}

export interface Player {
  id: string;
  name: string;
  teamId: string;
  position: 'FW' | 'MF' | 'DF' | 'GK';
  number: number;
  goals: number;
  assists: number;
  matches: number;
  photo: string;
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
  venue: string;
  status: MatchStatus;
  homeScore: number;
  awayScore: number;
  events: MatchEvent[];
}

interface StoreContextType {
  teams: Team[];
  players: Player[];
  matches: Match[];
  addMatch: (match: Match) => void;
  updateMatch: (id: string, updates: Partial<Match>) => void;
  addGoal: (matchId: string, teamId: string, playerId: string, minute: number, assistId?: string) => void;
  getTeam: (id: string) => Team | undefined;
  getPlayer: (id: string) => Player | undefined;
}

// Mock Data Generators
const TEAMS: Team[] = [
  { id: 't1', name: 'Neon Strikers', logo: '⚡', wins: 5, draws: 2, losses: 1, points: 17, goalsFor: 18, goalsAgainst: 8 },
  { id: 't2', name: 'Dark Knights', logo: '🛡️', wins: 4, draws: 3, losses: 1, points: 15, goalsFor: 14, goalsAgainst: 7 },
  { id: 't3', name: 'Cyber United', logo: '🤖', wins: 3, draws: 1, losses: 4, points: 10, goalsFor: 11, goalsAgainst: 15 },
  { id: 't4', name: 'Voltage FC', logo: '🔋', wins: 2, draws: 2, losses: 4, points: 8, goalsFor: 9, goalsAgainst: 12 },
  { id: 't5', name: 'Shadow Rovers', logo: '🌑', wins: 1, draws: 2, losses: 5, points: 5, goalsFor: 6, goalsAgainst: 16 },
  { id: 't6', name: 'Plasma City', logo: '🟣', wins: 6, draws: 1, losses: 1, points: 19, goalsFor: 22, goalsAgainst: 5 },
];

const PLAYERS: Player[] = [
  // Neon Strikers
  { id: 'p1', name: 'Alex Bolt', teamId: 't1', position: 'FW', number: 10, goals: 8, assists: 3, matches: 8, photo: '' },
  { id: 'p2', name: 'Sam Shield', teamId: 't1', position: 'DF', number: 4, goals: 1, assists: 1, matches: 8, photo: '' },
  { id: 'p3', name: 'Max Power', teamId: 't1', position: 'MF', number: 8, goals: 4, assists: 5, matches: 8, photo: '' },
  // Plasma City
  { id: 'p4', name: 'Leo Flux', teamId: 't6', position: 'FW', number: 9, goals: 10, assists: 2, matches: 8, photo: '' },
  { id: 'p5', name: 'Kai Ray', teamId: 't6', position: 'MF', number: 7, goals: 3, assists: 6, matches: 8, photo: '' },
];

const MATCHES: Match[] = [
  {
    id: 'm1',
    homeTeamId: 't1',
    awayTeamId: 't2',
    date: new Date().toISOString(), // Today
    venue: 'Cyber Arena',
    status: 'LIVE',
    homeScore: 2,
    awayScore: 1,
    events: [
      { id: 'e1', type: 'GOAL', minute: 15, playerId: 'p1', teamId: 't1' },
      { id: 'e2', type: 'GOAL', minute: 32, playerId: 'p1', teamId: 't1', assistId: 'p3' },
      { id: 'e3', type: 'GOAL', minute: 40, playerId: 'unknown', teamId: 't2' },
    ]
  },
  {
    id: 'm2',
    homeTeamId: 't6',
    awayTeamId: 't3',
    date: format(addDays(new Date(), 2), "yyyy-MM-dd'T'HH:mm:ss"), // Upcoming
    venue: 'Neon Park',
    status: 'UPCOMING',
    homeScore: 0,
    awayScore: 0,
    events: []
  },
  {
    id: 'm3',
    homeTeamId: 't4',
    awayTeamId: 't5',
    date: format(subDays(new Date(), 1), "yyyy-MM-dd'T'HH:mm:ss"), // Yesterday
    venue: 'The Grid',
    status: 'FINISHED',
    homeScore: 1,
    awayScore: 1,
    events: []
  },
];

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [teams, setTeams] = useState<Team[]>(TEAMS);
  const [players, setPlayers] = useState<Player[]>(PLAYERS);
  const [matches, setMatches] = useState<Match[]>(MATCHES);

  // Auto-increment live match time simulation effect could go here
  
  const addMatch = (match: Match) => {
    setMatches(prev => [...prev, match]);
  };

  const updateMatch = (id: string, updates: Partial<Match>) => {
    setMatches(prev => prev.map(m => m.id === id ? { ...m, ...updates } : m));
  };

  const addGoal = (matchId: string, teamId: string, playerId: string, minute: number, assistId?: string) => {
    setMatches(prev => prev.map(m => {
      if (m.id !== matchId) return m;
      
      const isHome = m.homeTeamId === teamId;
      return {
        ...m,
        homeScore: isHome ? m.homeScore + 1 : m.homeScore,
        awayScore: !isHome ? m.awayScore + 1 : m.awayScore,
        events: [
          ...m.events,
          {
            id: Math.random().toString(36).substr(2, 9),
            type: 'GOAL',
            minute,
            playerId,
            teamId,
            assistId
          }
        ]
      };
    }));

    // Update player stats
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
      teams,
      players,
      matches,
      addMatch,
      updateMatch,
      addGoal,
      getTeam,
      getPlayer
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