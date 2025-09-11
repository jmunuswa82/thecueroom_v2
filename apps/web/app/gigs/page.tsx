import { Suspense } from "react";
import Header from "../components/Header";
import GigCard from "../components/GigCard";
import MobileNav from "../components/MobileNav";
import { Calendar, MapPin } from "lucide-react";

export default function GigsPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center space-x-2 mb-8">
            <Calendar className="h-6 w-6 text-primary" />
            <h1 className="text-3xl font-bold">Gig Radar</h1>
            <div className="flex items-center space-x-1 ml-4 text-muted-foreground">
              <MapPin className="h-4 w-4" />
              <span className="text-sm">Bangalore Only</span>
            </div>
          </div>

          <Suspense fallback={<GigsSkeleton />}>
            <GigsList />
          </Suspense>
        </div>
      </main>
      
      <MobileNav />
    </div>
  );
}

async function GigsList() {
  // In a real app, this would fetch from the API
  const response = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/gigs`, {
    cache: 'no-store'
  });
  
  if (!response.ok) {
    return (
      <div className="bg-card border border-destructive/20 rounded-lg p-8 text-center">
        <p className="text-destructive">Failed to load gigs. Please try again later.</p>
      </div>
    );
  }
  
  const gigs = await response.json();

  if (gigs.length === 0) {
    return (
      <div className="bg-card border border-border rounded-lg p-12 text-center">
        <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <p className="text-muted-foreground mb-4">
          No upcoming gigs found. Check back soon for underground events!
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {gigs.map((gig: any) => (
        <GigCard key={gig.id} gig={gig} />
      ))}
    </div>
  );
}

function GigsSkeleton() {
  return (
    <div className="space-y-6">
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="bg-card border border-border rounded-lg p-6 animate-pulse">
          <div className="flex items-start justify-between mb-4">
            <div className="space-y-2 flex-1">
              <div className="h-5 w-3/4 bg-muted rounded" />
              <div className="h-4 w-1/2 bg-muted rounded" />
              <div className="h-4 w-1/3 bg-muted rounded" />
            </div>
            <div className="h-16 w-16 bg-muted rounded-lg ml-4" />
          </div>
          <div className="flex items-center space-x-4 text-sm">
            <div className="h-4 w-24 bg-muted rounded" />
            <div className="h-4 w-32 bg-muted rounded" />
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
import { Calendar, MapPin, ExternalLink, Music, Clock } from "lucide-react";
import { formatDate } from "@thecueroom/utils";

export default function GigsPage() {
  const { data: gigs, isLoading } = useQuery({
    queryKey: ["/api/gigs"],
  });

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-4">Gig Radar - Bangalore</h1>
            <p className="text-muted-foreground">
              Discover upcoming underground techno and house events in the city
            </p>
          </div>

          {isLoading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="bg-card border border-border rounded-lg p-6 animate-pulse">
                  <div className="h-6 bg-secondary rounded w-3/4 mb-3"></div>
                  <div className="h-4 bg-secondary rounded w-1/2 mb-2"></div>
                  <div className="h-4 bg-secondary rounded w-1/3"></div>
                </div>
              ))}
            </div>
          ) : gigs?.length === 0 ? (
            <div className="text-center py-12">
              <Music className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-medium mb-2">No gigs found</h3>
              <p className="text-muted-foreground">Check back later for upcoming events</p>
            </div>
          ) : (
            <div className="space-y-6">
              {gigs?.map((gig: any) => (
                <div key={gig.id} className="bg-card border border-border rounded-lg p-6" data-testid={`gig-card-${gig.id}`}>
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold mb-2" data-testid={`gig-title-${gig.id}`}>
                        {gig.title}
                      </h3>
                      
                      <div className="space-y-2 mb-4">
                        <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                          <MapPin className="h-4 w-4" />
                          <span data-testid={`gig-venue-${gig.id}`}>{gig.venue}</span>
                        </div>
                        
                        <div className="flex items-center space-x-2 text-sm text-primary">
                          <Calendar className="h-4 w-4" />
                          <span data-testid={`gig-date-${gig.id}`}>
                            {formatDate(new Date(gig.date))}
                          </span>
                        </div>
                        
                        {gig.time && (
                          <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                            <Clock className="h-4 w-4" />
                            <span data-testid={`gig-time-${gig.id}`}>{gig.time}</span>
                          </div>
                        )}
                      </div>

                      {gig.description && (
                        <p className="text-sm text-muted-foreground mb-4" data-testid={`gig-description-${gig.id}`}>
                          {gig.description}
                        </p>
                      )}

                      <div className="flex items-center space-x-2 text-sm">
                        <span className="text-muted-foreground">by</span>
                        <span className="text-primary font-medium" data-testid={`gig-artist-${gig.id}`}>
                          @{gig.artist?.handle}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col space-y-2">
                      {gig.ticketUrl && (
                        <Button asChild data-testid={`gig-tickets-${gig.id}`}>
                          <a href={gig.ticketUrl} target="_blank" rel="noopener noreferrer">
                            Get Tickets
                            <ExternalLink className="h-4 w-4 ml-2" />
                          </a>
                        </Button>
                      )}
                      
                      <Button variant="outline" size="sm" data-testid={`gig-share-${gig.id}`}>
                        Share Event
                      </Button>
                    </div>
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
