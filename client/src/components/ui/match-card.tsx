import React from "react";
import { Link } from "wouter";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { useStore } from "@/lib/store";

interface MatchCardProps {
  matchId: string;
}

export function MatchCard({ matchId }: MatchCardProps) {
  const { matches, getTeam } = useStore();
  const match = matches.find(m => m.id === matchId);

  if (!match) return null;

  const homeTeam = getTeam(match.homeTeamId);
  const awayTeam = getTeam(match.awayTeamId);
  const date = new Date(match.date);

  const isLive = match.status === "LIVE";

  return (
    <Link href={`/match/${matchId}`}>
      <Card className="group overflow-hidden cursor-pointer border-border hover:border-primary/50 transition-all duration-300 hover:shadow-lg hover:shadow-primary/5 bg-card/50 backdrop-blur-sm">
        <CardContent className="p-6">
          <div className="flex justify-between items-center mb-4">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-widest font-heading">
              {format(date, "MMM d, HH:mm")} • {match.venue}
            </span>
            {isLive ? (
              <Badge variant="destructive" className="animate-pulse font-heading tracking-wider">LIVE</Badge>
            ) : (
              <Badge variant="secondary" className="font-heading tracking-wider">{match.status}</Badge>
            )}
          </div>

          <div className="flex items-center justify-between">
            {/* Home Team */}
            <div className="flex flex-col items-center gap-2 flex-1">
              <div className="w-16 h-16 rounded-full bg-secondary/50 flex items-center justify-center text-3xl shadow-inner border border-white/5">
                {homeTeam?.logo}
              </div>
              <span className="font-bold text-sm md:text-base text-center font-heading uppercase tracking-wide">
                {homeTeam?.name}
              </span>
            </div>

            {/* Score */}
            <div className="flex flex-col items-center px-4">
              <div className={cn(
                "text-4xl md:text-5xl font-black font-heading tracking-tighter tabular-nums flex gap-2 items-center",
                isLive ? "text-primary drop-shadow-[0_0_10px_rgba(34,197,94,0.3)]" : "text-foreground"
              )}>
                <span>{match.status === 'UPCOMING' ? '-' : match.homeScore}</span>
                <span className="text-muted-foreground text-2xl">:</span>
                <span>{match.status === 'UPCOMING' ? '-' : match.awayScore}</span>
              </div>
              {isLive && (
                <span className="text-xs text-primary font-bold mt-1 animate-pulse">
                  {match.events.length > 0 ? `${match.events[match.events.length - 1].minute}'` : "1'"}
                </span>
              )}
            </div>

            {/* Away Team */}
            <div className="flex flex-col items-center gap-2 flex-1">
              <div className="w-16 h-16 rounded-full bg-secondary/50 flex items-center justify-center text-3xl shadow-inner border border-white/5">
                {awayTeam?.logo}
              </div>
              <span className="font-bold text-sm md:text-base text-center font-heading uppercase tracking-wide">
                {awayTeam?.name}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}