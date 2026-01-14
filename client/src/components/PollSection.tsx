import React, { useState } from 'react';
import { useStore } from '@/lib/store';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Shield, MapPin, CheckCircle2, Lock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

export default function PollSection() {
  const { polls, teams, voteInPoll } = useStore();
  const [votingId, setVotingId] = useState<string | null>(null);
  const [pin, setPin] = useState('');
  const [step, setStep] = useState<'PIN' | 'TEAM' | 'OPTION'>('PIN');
  const [selectedTeam, setSelectedTeam] = useState('');
  const [selectedOption, setSelectedOption] = useState('');

  const activePoll = polls.find(p => p.active);

  const handleVote = () => {
    if (activePoll && votingId) {
      const success = voteInPoll(activePoll.id, pin, selectedTeam, selectedOption);
      if (success) {
        toast.success("Vote recorded!");
        reset();
      } else {
        toast.error("Invalid PIN code.");
      }
    }
  };

  const reset = () => {
    setVotingId(null);
    setPin('');
    setStep('PIN');
    setSelectedTeam('');
    setSelectedOption('');
  };

  if (!activePoll) return null;

  const teamA = teams.find(t => t.id === activePoll.teamAId);
  const teamB = teams.find(t => t.id === activePoll.teamBId);

  return (
    <div className="w-full bg-primary/5 border-y border-primary/20 py-8 px-4 mb-12 relative overflow-hidden">
      <div className="max-w-4xl mx-auto relative z-10">
        <div className="flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="text-center md:text-left">
            <Badge className="mb-2 bg-primary text-primary-foreground animate-pulse">Live Poll</Badge>
            <h2 className="text-3xl font-black font-heading uppercase tracking-tighter italic">
              Who Will Dominate?
            </h2>
            <div className="flex items-center gap-2 text-muted-foreground mt-1 justify-center md:justify-start">
              <MapPin className="w-4 h-4" />
              <span className="text-sm font-bold uppercase">{activePoll.venue}</span>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="text-center">
              <div className="w-16 h-16 bg-card rounded-xl border border-white/10 flex items-center justify-center mb-2 shadow-2xl">
                 {teamA?.logo.includes('data:image') ? <img src={teamA.logo} className="w-full h-full object-contain p-2" /> : <span className="text-2xl">{teamA?.logo}</span>}
              </div>
              <p className="text-[10px] font-bold uppercase tracking-widest truncate w-20">{teamA?.name}</p>
            </div>
            <div className="text-2xl font-black font-heading text-primary italic">VS</div>
            <div className="text-center">
              <div className="w-16 h-16 bg-card rounded-xl border border-white/10 flex items-center justify-center mb-2 shadow-2xl">
                 {teamB?.logo.includes('data:image') ? <img src={teamB.logo} className="w-full h-full object-contain p-2" /> : <span className="text-2xl">{teamB?.logo}</span>}
              </div>
              <p className="text-[10px] font-bold uppercase tracking-widest truncate w-20">{teamB?.name}</p>
            </div>
          </div>

          <Button 
            size="lg" 
            onClick={() => setVotingId(activePoll.id)}
            className="h-14 px-8 font-heading text-xl uppercase tracking-widest bg-primary hover:shadow-[0_0_20px_rgba(34,197,94,0.4)] transition-all"
          >
            Cast Your Vote
          </Button>
        </div>
      </div>

      <AnimatePresence>
        {votingId && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4"
          >
            <Card className="w-full max-w-md bg-card border-primary/20 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-primary" />
              <CardContent className="pt-8 p-6">
                {step === 'PIN' && (
                  <div className="space-y-6 text-center">
                    <div className="mx-auto w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20">
                      <Lock className="w-8 h-8 text-primary" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-heading uppercase font-bold">Identity Verification</h3>
                      <p className="text-sm text-muted-foreground mt-1 italic">Enter your registered Player PIN to continue</p>
                    </div>
                    <Input 
                      type="password" 
                      placeholder="4-digit PIN" 
                      value={pin} 
                      onChange={e => setPin(e.target.value)}
                      maxLength={4}
                      className="h-16 text-center text-3xl tracking-[0.5em] border-white/10"
                    />
                    <div className="flex gap-3">
                      <Button variant="ghost" className="flex-1" onClick={reset}>Cancel</Button>
                      <Button className="flex-1 bg-primary" disabled={pin.length < 4} onClick={() => setStep('TEAM')}>Continue</Button>
                    </div>
                  </div>
                )}

                {step === 'TEAM' && (
                  <div className="space-y-6 text-center">
                    <h3 className="text-2xl font-heading uppercase font-bold italic">Select Your Side</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <button 
                        onClick={() => setSelectedTeam(activePoll.teamAId)}
                        className={`p-6 rounded-xl border-2 transition-all flex flex-col items-center gap-3 ${selectedTeam === activePoll.teamAId ? 'border-primary bg-primary/10 shadow-[0_0_15px_rgba(34,197,94,0.2)]' : 'border-white/5 bg-white/5 hover:border-white/20'}`}
                      >
                         <div className="w-16 h-16 flex items-center justify-center">
                           {teamA?.logo.includes('data:image') ? <img src={teamA.logo} className="w-full h-full object-contain" /> : <span className="text-4xl">{teamA?.logo}</span>}
                         </div>
                         <span className="font-heading font-bold uppercase text-sm">{teamA?.name}</span>
                      </button>
                      <button 
                        onClick={() => setSelectedTeam(activePoll.teamBId)}
                        className={`p-6 rounded-xl border-2 transition-all flex flex-col items-center gap-3 ${selectedTeam === activePoll.teamBId ? 'border-primary bg-primary/10 shadow-[0_0_15px_rgba(34,197,94,0.2)]' : 'border-white/5 bg-white/5 hover:border-white/20'}`}
                      >
                         <div className="w-16 h-16 flex items-center justify-center">
                           {teamB?.logo.includes('data:image') ? <img src={teamB.logo} className="w-full h-full object-contain" /> : <span className="text-4xl">{teamB?.logo}</span>}
                         </div>
                         <span className="font-heading font-bold uppercase text-sm">{teamB?.name}</span>
                      </button>
                    </div>
                    <div className="flex gap-3">
                      <Button variant="ghost" className="flex-1" onClick={() => setStep('PIN')}>Back</Button>
                      <Button className="flex-1 bg-primary" disabled={!selectedTeam} onClick={() => setStep('OPTION')}>Next</Button>
                    </div>
                  </div>
                )}

                {step === 'OPTION' && (
                  <div className="space-y-6 text-center">
                    <h3 className="text-2xl font-heading uppercase font-bold italic">The Verdict</h3>
                    <div className="space-y-3">
                      {activePoll.options.map(opt => (
                        <button 
                          key={opt}
                          onClick={() => setSelectedOption(opt)}
                          className={`w-full p-4 rounded-lg border-2 text-left flex justify-between items-center transition-all ${selectedOption === opt ? 'border-primary bg-primary/10' : 'border-white/5 bg-white/5 hover:border-white/20'}`}
                        >
                          <span className="font-bold uppercase tracking-wider">{opt}</span>
                          {selectedOption === opt && <CheckCircle2 className="w-5 h-5 text-primary" />}
                        </button>
                      ))}
                    </div>
                    <div className="flex gap-3">
                      <Button variant="ghost" className="flex-1" onClick={() => setStep('TEAM')}>Back</Button>
                      <Button className="flex-1 bg-primary h-12" disabled={!selectedOption} onClick={handleVote}>Submit Vote</Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}