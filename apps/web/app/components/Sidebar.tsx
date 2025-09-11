"use client";

import { useQuery } from "@tanstack/react-query";
import { Calendar, Music, Sparkles, ExternalLink, ImagePlus } from "lucide-react";
import { Button } from "@thecueroom/ui";
import { formatDate } from "@thecueroom/utils";
import { useState } from "react";

export default function Sidebar() {
  const [memePrompt, setMemePrompt] = useState("");

  const { data: gigs } = useQuery({
    queryKey: ["/api/gigs"],
  });

  const { data: playlists } = useQuery({
    queryKey: ["/api/playlists"],
  });

  const handleGenerateMeme = async () => {
    if (!memePrompt.trim()) return;
    
    // TODO: Implement meme generation
    console.log("Generating meme:", memePrompt);
    setMemePrompt("");
  };

  return (
    <div className="space-y-8">
      {/* Gig Radar */}
      <section className="bg-card border border-border rounded-lg p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
          <Calendar className="h-5 w-5 text-primary" />
          <span>Gig Radar - Bangalore</span>
        </h3>

        <div className="space-y-3">
          {gigs?.length === 0 ? (
            <p className="text-sm text-muted-foreground">No upcoming gigs found.</p>
          ) : (
            gigs?.slice(0, 3).map((gig: any) => (
              <div key={gig.id} className="border-l-2 border-primary pl-3" data-testid={`gig-${gig.id}`}>
                <h4 className="font-medium text-sm" data-testid={`text-gig-title-${gig.id}`}>
                  {gig.title}
                </h4>
                <p className="text-xs text-muted-foreground" data-testid={`text-gig-venue-${gig.id}`}>
                  {gig.venue}
                </p>
                <p className="text-xs text-primary font-mono" data-testid={`text-gig-date-${gig.id}`}>
                  {formatDate(new Date(gig.date))}
                </p>
                <p className="text-xs text-muted-foreground" data-testid={`text-gig-artist-${gig.id}`}>
                  @{gig.artist?.handle}
                </p>
              </div>
            ))
          )}
        </div>

        <Button
          variant="link"
          className="w-full mt-4 text-sm text-primary hover:text-primary/80"
          data-testid="button-view-all-gigs"
        >
          View All Gigs →
        </Button>
      </section>

      {/* Weekly Playlists */}
      <section className="bg-card border border-border rounded-lg p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
          <Music className="h-5 w-5 text-primary" />
          <span>Weekly Playlists</span>
        </h3>

        <div className="space-y-4">
          {playlists?.length === 0 ? (
            <p className="text-sm text-muted-foreground">No playlists available.</p>
          ) : (
            playlists?.slice(0, 2).map((playlist: any) => (
              <div key={playlist.id} className="flex items-center space-x-3" data-testid={`playlist-${playlist.id}`}>
                <div className="w-12 h-12 rounded-md bg-secondary flex items-center justify-center">
                  <Music className="h-6 w-6 text-muted-foreground" />
                </div>
                <div className="flex-1">
                  <h4 className="font-medium text-sm" data-testid={`text-playlist-title-${playlist.id}`}>
                    {playlist.title}
                  </h4>
                  <p className="text-xs text-muted-foreground" data-testid={`text-playlist-week-${playlist.id}`}>
                    Week of {formatDate(new Date(playlist.weekOf))}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  asChild
                  className="text-primary hover:text-primary/80"
                  data-testid={`button-playlist-link-${playlist.id}`}
                >
                  <a href={playlist.url} target="_blank" rel="noopener noreferrer" aria-label="Open on Spotify">
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </Button>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Creative AI Tool */}
      <section className="bg-card border border-border rounded-lg p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
          <Sparkles className="h-5 w-5 text-primary" />
          <span>AI Meme Creator</span>
        </h3>

        <div className="space-y-4">
          <div className="bg-secondary/50 border border-dashed border-border rounded-lg p-4 text-center">
            <ImagePlus className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
            <p className="text-sm text-muted-foreground mb-3">Generate underground music memes</p>
            <input
              type="text"
              value={memePrompt}
              onChange={(e) => setMemePrompt(e.target.value)}
              placeholder="Enter your meme prompt..."
              className="w-full bg-input border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring mb-3"
              data-testid="input-meme-prompt"
            />
            <Button
              onClick={handleGenerateMeme}
              className="w-full"
              disabled={!memePrompt.trim()}
              data-testid="button-generate-meme"
            >
              Generate Meme
            </Button>
          </div>

          <div className="text-center">
            <p className="text-xs text-muted-foreground">Recent creations:</p>
            <div className="grid grid-cols-2 gap-2 mt-2">
              <div className="w-full h-20 bg-secondary rounded-lg flex items-center justify-center">
                <span className="text-xs text-muted-foreground">No memes yet</span>
              </div>
              <div className="w-full h-20 bg-secondary rounded-lg flex items-center justify-center">
                <span className="text-xs text-muted-foreground">Create one!</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
