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
"use client";

import { useQuery } from "@tanstack/react-query";
import Header from "../components/Header";
import MobileNav from "../components/MobileNav";
import { Button } from "@thecueroom/ui";
import { Music, ExternalLink, Calendar, Play } from "lucide-react";
import { formatDate } from "@thecueroom/utils";

export default function PlaylistsPage() {
  const { data: playlists, isLoading } = useQuery({
    queryKey: ["/api/playlists"],
  });

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-4">Weekly Playlists</h1>
            <p className="text-muted-foreground">
              Curated collections of underground techno and house tracks
            </p>
          </div>

          {isLoading ? (
            <div className="grid md:grid-cols-2 gap-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="bg-card border border-border rounded-lg p-6 animate-pulse">
                  <div className="w-full h-40 bg-secondary rounded-lg mb-4"></div>
                  <div className="h-6 bg-secondary rounded w-3/4 mb-2"></div>
                  <div className="h-4 bg-secondary rounded w-1/2"></div>
                </div>
              ))}
            </div>
          ) : playlists?.length === 0 ? (
            <div className="text-center py-12">
              <Music className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-medium mb-2">No playlists available</h3>
              <p className="text-muted-foreground">Check back later for new weekly collections</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-6">
              {playlists?.map((playlist: any) => (
                <div key={playlist.id} className="bg-card border border-border rounded-lg overflow-hidden" data-testid={`playlist-card-${playlist.id}`}>
                  <div className="aspect-square bg-secondary flex items-center justify-center">
                    <Music className="h-20 w-20 text-muted-foreground" />
                  </div>
                  
                  <div className="p-6">
                    <h3 className="text-xl font-semibold mb-2" data-testid={`playlist-title-${playlist.id}`}>
                      {playlist.title}
                    </h3>
                    
                    <div className="flex items-center space-x-2 text-sm text-muted-foreground mb-4">
                      <Calendar className="h-4 w-4" />
                      <span data-testid={`playlist-week-${playlist.id}`}>
                        Week of {formatDate(new Date(playlist.weekOf))}
                      </span>
                    </div>

                    {playlist.description && (
                      <p className="text-sm text-muted-foreground mb-4" data-testid={`playlist-description-${playlist.id}`}>
                        {playlist.description}
                      </p>
                    )}

                    <div className="flex space-x-2">
                      <Button asChild className="flex-1" data-testid={`playlist-listen-${playlist.id}`}>
                        <a href={playlist.url} target="_blank" rel="noopener noreferrer">
                          <Play className="h-4 w-4 mr-2" />
                          Listen on Spotify
                        </a>
                      </Button>
                      
                      <Button variant="outline" size="icon" data-testid={`playlist-share-${playlist.id}`}>
                        <ExternalLink className="h-4 w-4" />
                      </Button>
                    </div>

                    {playlist.curator && (
                      <div className="mt-4 pt-4 border-t border-border">
                        <span className="text-xs text-muted-foreground">Curated by </span>
                        <span className="text-xs text-primary font-medium" data-testid={`playlist-curator-${playlist.id}`}>
                          @{playlist.curator.handle}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
      
      <MobileNav />
    </div>
  );
}
