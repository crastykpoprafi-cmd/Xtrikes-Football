import React from "react";
import { useStore } from "@/lib/store";
import { MatchCard } from "@/components/ui/match-card";
import { Button } from "@/components/ui/button";
import { ArrowRight, Trophy } from "lucide-react";
import heroBg from "@assets/generated_images/dark_abstract_football_stadium_neon_lights_background.png";
import { Link } from "wouter";
import { motion } from "framer-motion";
import PollSection from "@/components/PollSection";

export default function Home() {
  const { matches, teams } = useStore();

  const vitalMatches = matches.filter(m => m.category === 'VITAL');
  // Only show vital matches between vital teams
  const publicMatches = vitalMatches.filter(m => {
    const home = teams.find(t => t.id === m.homeTeamId);
    const away = teams.find(t => t.id === m.awayTeamId);
    return !home?.isPersonal && !away?.isPersonal;
  });

  const liveMatches = publicMatches.filter(m => m.status === 'LIVE');
  const upcomingMatches = publicMatches.filter(m => m.status === 'UPCOMING');
  const finishedMatches = publicMatches.filter(m => m.status === 'FINISHED');

  return (
    <div className="flex flex-col min-h-screen pt-4">
      <PollSection />
      {/* Hero Section */}
      <section className="relative h-[600px] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src={heroBg} 
            alt="Stadium Background" 
            className="w-full h-full object-cover opacity-60"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
        </div>
        
        <div className="container relative z-10 px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="text-5xl md:text-7xl font-black mb-6 tracking-tighter uppercase font-heading bg-clip-text text-transparent bg-gradient-to-b from-white to-white/60">
              The Game is <span className="text-primary">Live</span>
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto font-light">
              Experience local football like never before. Real-time scores, detailed stats, and community leaderboards.
            </p>
            <div className="flex gap-4 justify-center">
              <Link href="/matches">
                <Button size="lg" className="font-heading uppercase tracking-wide text-lg h-14 px-8 bg-primary hover:bg-primary/90 text-primary-foreground">
                  View Fixtures
                </Button>
              </Link>
              <Link href="/leaderboard">
                <Button variant="outline" size="lg" className="font-heading uppercase tracking-wide text-lg h-14 px-8 border-white/20 hover:bg-white/10 hover:text-white backdrop-blur-sm">
                  Leaderboards
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Live Matches */}
      {liveMatches.length > 0 && (
        <section className="py-16 container px-4">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-red-500 animate-pulse" />
              Live Now
            </h2>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {liveMatches.map(match => (
              <MatchCard key={match.id} matchId={match.id} />
            ))}
          </div>
        </section>
      )}

      {/* Upcoming Matches */}
      <section className="py-16 bg-secondary/20 border-y border-border/50">
        <div className="container px-4">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold">Upcoming Fixtures</h2>
            <Link href="/matches">
              <Button variant="ghost" className="gap-2 text-muted-foreground hover:text-primary">
                View All <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {upcomingMatches.slice(0, 3).map(match => (
              <MatchCard key={match.id} matchId={match.id} />
            ))}
          </div>
        </div>
      </section>

      {/* Latest Results */}
      <section className="py-16 container px-4">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-bold">Latest Results</h2>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {finishedMatches.slice(0, 3).map(match => (
            <MatchCard key={match.id} matchId={match.id} />
          ))}
        </div>
      </section>
    </div>
  );
}