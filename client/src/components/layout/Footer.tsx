export function Footer() {
  return (
    <footer className="border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 py-8 mt-auto">
      <div className="container flex flex-col md:flex-row justify-between items-center gap-4 px-4">
        <div className="flex flex-col items-center md:items-start">
          <span className="font-heading font-bold text-lg uppercase tracking-wider text-foreground">Xtrikes</span>
          <span className="text-sm text-muted-foreground">Local Football League Tracking</span>
        </div>
        
        <div className="flex gap-6 text-sm text-muted-foreground">
          <a href="#" className="hover:text-primary transition-colors">About</a>
          <a href="#" className="hover:text-primary transition-colors">League Rules</a>
          <a href="#" className="hover:text-primary transition-colors">Contact</a>
        </div>

        <div className="text-xs text-muted-foreground">
          &copy; {new Date().getFullYear()} Xtrikes League. All rights reserved.
        </div>
      </div>
    </footer>
  );
}