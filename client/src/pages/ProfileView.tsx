import { useQuery } from "@tanstack/react-query";
import { useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Link } from "wouter";
import { CheckCircle, MapPin, Calendar, ExternalLink, Edit, Music, Globe, Music2 } from "lucide-react";
import { format } from "date-fns";

// Type for auth response
type AuthUser = {
  id: string;
  handle: string;
  role: string;
  verified: boolean;
};

type AuthResponse = {
  user: AuthUser;
};

interface PublicUser {
  id: string;
  handle: string;
  role: "artist" | "admin";
  verified: boolean;
  bio?: string;
  links?: string[];
  genres?: string[];
  createdAt: string;
}

interface Gig {
  id: string;
  artistId: string;
  title: string;
  venue: string;
  city: string;
  date: string;
  url?: string;
  createdAt: string;
  artist: {
    id: string;
    handle: string;
    role: string;
    verified: boolean;
    bio?: string;
  };
}

function VerificationBadge({ verified }: { verified: boolean }) {
  if (!verified) return null;
  
  return (
    <Badge variant="default" className="bg-blue-600 hover:bg-blue-700 text-white">
      <CheckCircle className="w-3 h-3 mr-1" />
      Verified Artist
    </Badge>
  );
}

function GigCard({ gig, showArtist = false }: { gig: Gig; showArtist?: boolean }) {
  const gigDate = new Date(gig.date);
  const isPastGig = gigDate < new Date();
  
  return (
    <Card className={`${isPastGig ? 'opacity-75' : ''}`} data-testid={`gig-card-${gig.id}`}>
      <CardContent className="p-4">
        <div className="flex justify-between items-start mb-2">
          <div className="flex-1">
            <h3 className="font-semibold text-lg" data-testid={`gig-title-${gig.id}`}>
              {gig.title}
            </h3>
            {showArtist && (
              <p className="text-sm text-muted-foreground mb-1">
                by <Link href={`/profile/${gig.artist.handle}`} className="hover:underline">{gig.artist.handle}</Link>
                {gig.artist.verified && <CheckCircle className="w-3 h-3 inline ml-1 text-blue-600" />}
              </p>
            )}
          </div>
          {isPastGig && (
            <Badge variant="secondary" data-testid={`gig-past-badge-${gig.id}`}>Past</Badge>
          )}
        </div>
        
        <div className="space-y-2 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4" />
            <span data-testid={`gig-venue-${gig.id}`}>{gig.venue}, {gig.city}</span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            <span data-testid={`gig-date-${gig.id}`}>
              {format(gigDate, "PPP")} at {format(gigDate, "p")}
            </span>
          </div>
        </div>
        
        {gig.url && (
          <Button variant="outline" size="sm" className="mt-3" asChild data-testid={`gig-link-${gig.id}`}>
            <a href={gig.url} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="w-3 h-3 mr-1" />
              Event Details
            </a>
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

function ProfileView() {
  const { handle } = useParams() as { handle: string };
  
  const { data: currentUser } = useQuery<AuthResponse>({
    queryKey: ['/api/auth/me'],
    retry: false,
  });

  const { data: user, isLoading: userLoading, error: userError } = useQuery<PublicUser>({
    queryKey: ['/api/users', handle],
    queryFn: async () => {
      const response = await fetch(`/api/users/${handle}`);
      if (!response.ok) {
        throw new Error('Failed to fetch user profile');
      }
      return response.json();
    },
    enabled: !!handle,
  });

  const { data: gigs, isLoading: gigsLoading } = useQuery<Gig[]>({
    queryKey: ['/api/gigs/artist', user?.id],
    queryFn: async () => {
      const response = await fetch(`/api/gigs/artist/${user?.id}`);
      if (!response.ok) {
        throw new Error('Failed to fetch gigs');
      }
      return response.json();
    },
    enabled: !!user?.id,
  });

  // Check if this is the current user's profile
  const isOwnProfile = currentUser?.user?.id === user?.id;

  if (userLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8 max-w-4xl">
          <div className="text-center py-12">
            <p className="text-muted-foreground">Loading profile...</p>
          </div>
        </div>
      </div>
    );
  }

  if (userError || !user) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8 max-w-4xl">
          <Card>
            <CardContent className="p-8 text-center">
              <h1 className="text-2xl font-semibold mb-2">Profile Not Found</h1>
              <p className="text-muted-foreground mb-4">
                The profile you're looking for doesn't exist or has been removed.
              </p>
              <Button asChild data-testid="button-back-home">
                <Link href="/">Back to Home</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Separate upcoming and past gigs
  const now = new Date();
  const upcomingGigs = gigs?.filter(gig => new Date(gig.date) >= now) || [];
  const pastGigs = gigs?.filter(gig => new Date(gig.date) < now) || [];
  
  // Sort gigs: upcoming by date ascending, past by date descending
  upcomingGigs.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  pastGigs.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Profile Header */}
        <Card className="mb-8">
          <CardContent className="p-8">
            <div className="flex flex-col md:flex-row gap-6 items-start">
              <Avatar className="w-24 h-24">
                <AvatarFallback className="text-2xl">
                  {user.handle.slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              
              <div className="flex-1 space-y-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      <h1 className="text-3xl font-bold" data-testid="profile-handle">
                        {user.handle}
                      </h1>
                      <VerificationBadge verified={user.verified} />
                    </div>
                    <p className="text-muted-foreground">
                      Member since {format(new Date(user.createdAt), "MMMM yyyy")}
                    </p>
                  </div>
                  
                  {isOwnProfile && (
                    <Button asChild data-testid="button-edit-profile">
                      <Link href="/profile/edit">
                        <Edit className="w-4 h-4 mr-2" />
                        Edit Profile
                      </Link>
                    </Button>
                  )}
                </div>

                {user.bio && (
                  <div>
                    <h3 className="font-semibold mb-2">Bio</h3>
                    <p className="text-muted-foreground leading-relaxed" data-testid="profile-bio">
                      {user.bio}
                    </p>
                  </div>
                )}

                {user.genres && user.genres.length > 0 && (
                  <div>
                    <h3 className="font-semibold mb-2">Genres</h3>
                    <div className="flex flex-wrap gap-2" data-testid="profile-genres">
                      {user.genres.map((genre, index) => (
                        <Badge key={index} variant="secondary">
                          <Music className="w-3 h-3 mr-1" />
                          {genre}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {user.links && user.links.length > 0 && (
                  <div>
                    <h3 className="font-semibold mb-2">Links</h3>
                    <div className="flex flex-wrap gap-2" data-testid="profile-links">
                      {user.links.map((link, index) => (
                        <Button key={index} variant="outline" size="sm" asChild>
                          <a href={link} target="_blank" rel="noopener noreferrer">
                            <Globe className="w-3 h-3 mr-1" />
                            Link {index + 1}
                          </a>
                        </Button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Gigs Section */}
        {user.role === 'artist' && (
          <div className="space-y-6">
            {/* Upcoming Gigs */}
            {upcomingGigs.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="w-5 h-5" />
                    Upcoming Gigs ({upcomingGigs.length})
                  </CardTitle>
                  <CardDescription>Don't miss these upcoming performances!</CardDescription>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="grid gap-4 md:grid-cols-2" data-testid="upcoming-gigs">
                    {upcomingGigs.map((gig) => (
                      <GigCard key={gig.id} gig={gig} />
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Past Gigs */}
            {pastGigs.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Music2 className="w-5 h-5" />
                    Past Performances ({pastGigs.length})
                  </CardTitle>
                  <CardDescription>Previous gigs and performances</CardDescription>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="grid gap-4 md:grid-cols-2" data-testid="past-gigs">
                    {pastGigs.slice(0, 6).map((gig) => (
                      <GigCard key={gig.id} gig={gig} />
                    ))}
                  </div>
                  {pastGigs.length > 6 && (
                    <div className="text-center mt-4">
                      <Button variant="outline" data-testid="button-view-all-gigs">
                        View All {pastGigs.length} Past Gigs
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* No Gigs */}
            {!gigsLoading && upcomingGigs.length === 0 && pastGigs.length === 0 && (
              <Card>
                <CardContent className="p-8 text-center">
                  <Calendar className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Gigs Yet</h3>
                  <p className="text-muted-foreground mb-4">
                    {isOwnProfile 
                      ? "You haven't posted any gigs yet. Share your upcoming performances!"
                      : `${user.handle} hasn't posted any gigs yet.`
                    }
                  </p>
                  {isOwnProfile && (
                    <Button asChild data-testid="button-post-gig">
                      <Link href="/gigs/new">Post a Gig</Link>
                    </Button>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default ProfileView;