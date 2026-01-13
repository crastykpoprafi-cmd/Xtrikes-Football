import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { Calendar, Users, BarChart2, Shield, UserCircle } from "lucide-react";
import logoUrl from "@assets/generated_images/xtrikes_logo_modern_sports_football_textual.png";

export function Navbar() {
  const [location] = useLocation();

  const navItems = [
    { href: "/matches", label: "Matches", icon: Calendar },
    { href: "/teams", label: "Teams", icon: Shield },
    { href: "/players", label: "Players", icon: Users },
    { href: "/leaderboard", label: "Stats", icon: BarChart2 },
  ];

  return (
    <nav className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center px-4">
        <Link href="/">
          <a className="mr-8 flex items-center space-x-2 font-heading font-bold text-xl uppercase tracking-wider text-foreground hover:text-primary transition-colors">
            <img src={logoUrl} alt="Xtrikes" className="h-8 w-auto" />
            <span className="hidden sm:inline-block">Xtrikes</span>
          </a>
        </Link>
        
        <div className="flex items-center space-x-6 text-sm font-medium">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href}>
              <a
                className={cn(
                  "transition-colors hover:text-foreground/80 flex items-center gap-2",
                  location === item.href ? "text-primary" : "text-foreground/60"
                )}
              >
                <item.icon className="h-4 w-4" />
                <span className="hidden sm:inline">{item.label}</span>
              </a>
            </Link>
          ))}
        </div>

        <div className="ml-auto flex items-center space-x-2">
           <Link href="/player-panel">
            <a className="text-foreground/60 hover:text-primary p-2 transition-colors">
              <UserCircle className="h-6 w-6" />
            </a>
          </Link>
          <Link href="/admin">
            <a className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 h-9 px-4 py-2 font-heading uppercase tracking-wide">
              Admin
            </a>
          </Link>
        </div>
      </div>
    </nav>
  );
}