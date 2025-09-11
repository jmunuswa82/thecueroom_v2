import { Suspense } from "react";
import Header from "../components/Header";
import MobileNav from "../components/MobileNav";
import { Music, ExternalLink, Clock } from "lucide-react";
import { Button } from "@thecueroom/ui";
import { formatDate } from "@thecueroom/utils";

export default function PlaylistsPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center space-x-2 mb-8">
            <Music className="h-6 w-6 text-primary" />
            <h1 className="text-3xl font-bold">Weekly Playlists</h1>
          </div>

          <Suspense fallback={<PlaylistsSkeleton />}>
            <PlaylistsList />
          </Suspense>
        </div>
      </main>
      
      <MobileNav />
    </div>
  );
}

async function PlaylistsList() {
  // In a real app, this would fetch from the API
  const response = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/playlists`, {
    cache: 'no-store'
  });
  
  if (!response.ok) {
    return (
      <div className="bg-card border border-destructive/20 rounded-lg p-8 text-center">
        <p className="text-destructive">Failed to load playlists. Please try again later.</p>
      </div>
    );
  }
  
  const playlists = await response.json();

  if (playlists.length === 0) {
    return (
      <div className="bg-card border border-border rounded-lg p-12 text-center">
        <Music className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <p className="text-muted-foreground mb-4">
          No playlists available yet. Check back for curated underground selections!
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {playlists.map((playlist: any) => (
        <PlaylistCard key={playlist.id} playlist={playlist} />
      ))}
    </div>
  );
}

function PlaylistCard({ playlist }: { playlist: any }) {
  return (
    <div className="bg-card border border-border rounded-lg p-6 hover:border-primary/50 transition-colors" data-testid={`playlist-${playlist.id}`}>
      <div className="flex items-start space-x-4">
        <div className="w-16 h-16 bg-secondary rounded-lg flex items-center justify-center flex-shrink-0">
          <Music className="h-8 w-8 text-muted-foreground" />
        </div>
        
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-lg mb-2" data-testid={`text-playlist-title-${playlist.id}`}>
            {playlist.title}
          </h3>
          
          <div className="flex items-center space-x-4 text-sm text-muted-foreground mb-4">
            <div className="flex items-center space-x-1">
              <Clock className="h-4 w-4" />
              <span data-testid={`text-playlist-week-${playlist.id}`}>
                Week of {formatDate(new Date(playlist.weekOf))}
              </span>
            </div>
            <div className="flex items-center space-x-1">
              <span className="w-2 h-2 bg-primary rounded-full" />
              <span className="capitalize">{playlist.platform}</span>
            </div>
          </div>
          
          <Button
            asChild
            variant="outline"
            size="sm"
            className="group"
            data-testid={`button-playlist-link-${playlist.id}`}
          >
            <a
              href={playlist.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center space-x-2"
            >
              <span>Listen on Spotify</span>
              <ExternalLink className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </a>
          </Button>
        </div>
      </div>
    </div>
  );
}

function PlaylistsSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="bg-card border border-border rounded-lg p-6 animate-pulse">
          <div className="flex items-start space-x-4">
            <div className="w-16 h-16 bg-muted rounded-lg" />
            <div className="flex-1 space-y-2">
              <div className="h-5 w-3/4 bg-muted rounded" />
              <div className="h-4 w-1/2 bg-muted rounded" />
              <div className="h-4 w-1/3 bg-muted rounded" />
              <div className="h-8 w-32 bg-muted rounded" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
