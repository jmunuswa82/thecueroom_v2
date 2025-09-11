import { Suspense } from "react";
import { notFound } from "next/navigation";
import Header from "../../components/Header";
import MobileNav from "../../components/MobileNav";
import { Button } from "@thecueroom/ui";
import { Calendar, ExternalLink, MapPin, Music, User } from "lucide-react";
import { formatDate, formatRelativeTime } from "@thecueroom/utils";

interface PageProps {
  params: {
    handle: string;
  };
}

export default function ProfilePage({ params }: PageProps) {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        <Suspense fallback={<ProfileSkeleton />}>
          <ProfileContent handle={params.handle} />
        </Suspense>
      </main>
      
      <MobileNav />
    </div>
  );
}

async function ProfileContent({ handle }: { handle: string }) {
  // In a real app, this would fetch user data from API
  const response = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/users/${handle}`, {
    cache: 'no-store'
  });
  
  if (!response.ok) {
    if (response.status === 404) {
      notFound();
    }
    throw new Error('Failed to load profile');
  }
  
  const user = await response.json();

  return (
    <div className="max-w-4xl mx-auto">
      {/* Profile Header */}
      <div className="bg-card border border-border rounded-lg p-6 mb-8">
        <div className="flex items-start space-x-6">
          <div className="w-24 h-24 bg-secondary rounded-full flex items-center justify-center flex-shrink-0">
            {user.avatar ? (
              <img
                src={user.avatar}
                alt={`${user.handle} avatar`}
                className="w-24 h-24 rounded-full object-cover"
              />
            ) : (
              <User className="h-12 w-12 text-muted-foreground" />
            )}
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center space-x-2 mb-2">
              <h1 className="text-2xl font-bold" data-testid="text-user-handle">
                @{user.handle}
              </h1>
              {user.verified && (
                <div className="w-5 h-5 bg-primary rounded-full flex items-center justify-center">
                  <span className="text-xs text-primary-foreground font-bold">✓</span>
                </div>
              )}
              <span className="text-sm text-muted-foreground px-2 py-1 bg-secondary rounded">
                {user.role}
              </span>
            </div>
            
            {user.bio && (
              <p className="text-muted-foreground mb-4" data-testid="text-user-bio">
                {user.bio}
              </p>
            )}
            
            {user.genres?.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {user.genres.map((genre: string, index: number) => (
                  <span
                    key={index}
                    className="text-xs px-2 py-1 bg-primary/20 text-primary rounded"
                    data-testid={`genre-${index}`}
                  >
                    {genre}
                  </span>
                ))}
              </div>
            )}
            
            {user.links?.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {user.links.map((link: string, index: number) => (
                  <Button
                    key={index}
                    variant="outline"
                    size="sm"
                    asChild
                    data-testid={`link-${index}`}
                  >
                    <a href={link} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="h-4 w-4 mr-2" />
                      Link {index + 1}
                    </a>
                  </Button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* User's Gigs */}
        <div className="bg-card border border-border rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4 flex items-center space-x-2">
            <Calendar className="h-5 w-5 text-primary" />
            <span>Upcoming Gigs</span>
          </h2>
          
          <Suspense fallback={<GigsSkeleton />}>
            <UserGigs userId={user.id} />
          </Suspense>
        </div>

        {/* User's Posts */}
        <div className="bg-card border border-border rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4 flex items-center space-x-2">
            <Music className="h-5 w-5 text-primary" />
            <span>Recent Posts</span>
          </h2>
          
          <Suspense fallback={<PostsSkeleton />}>
            <UserPosts userId={user.id} />
          </Suspense>
        </div>
      </div>
    </div>
  );
}

async function UserGigs({ userId }: { userId: string }) {
  // This would fetch user's gigs from API
  const mockGigs = [
    {
      id: "1",
      title: "Underground Sessions",
      venue: "Secret Location",
      date: new Date("2024-12-20T22:00:00Z"),
    },
  ];

  if (mockGigs.length === 0) {
    return (
      <div className="text-center py-8">
        <Calendar className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
        <p className="text-sm text-muted-foreground">No upcoming gigs</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {mockGigs.map((gig) => (
        <div key={gig.id} className="border-l-2 border-primary pl-3">
          <h4 className="font-medium text-sm">{gig.title}</h4>
          <div className="flex items-center space-x-2 text-xs text-muted-foreground">
            <MapPin className="h-3 w-3" />
            <span>{gig.venue}</span>
          </div>
          <p className="text-xs text-primary font-mono">
            {formatDate(gig.date)}
          </p>
        </div>
      ))}
    </div>
  );
}

async function UserPosts({ userId }: { userId: string }) {
  // This would fetch user's posts from API
  const mockPosts = [
    {
      id: "1",
      body: "Working on some new tracks for the underground scene...",
      createdAt: new Date("2024-12-10T18:00:00Z"),
    },
  ];

  if (mockPosts.length === 0) {
    return (
      <div className="text-center py-8">
        <Music className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
        <p className="text-sm text-muted-foreground">No posts yet</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {mockPosts.map((post) => (
        <div key={post.id} className="pb-3 border-b border-border last:border-b-0">
          <p className="text-sm mb-2">{post.body}</p>
          <time className="text-xs text-muted-foreground">
            {formatRelativeTime(post.createdAt)}
          </time>
        </div>
      ))}
    </div>
  );
}

function ProfileSkeleton() {
  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-card border border-border rounded-lg p-6 mb-8 animate-pulse">
        <div className="flex items-start space-x-6">
          <div className="w-24 h-24 bg-muted rounded-full" />
          <div className="flex-1 space-y-3">
            <div className="h-6 w-32 bg-muted rounded" />
            <div className="h-4 w-3/4 bg-muted rounded" />
            <div className="flex space-x-2">
              <div className="h-6 w-16 bg-muted rounded" />
              <div className="h-6 w-20 bg-muted rounded" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function GigsSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 2 }).map((_, i) => (
        <div key={i} className="border-l-2 border-muted pl-3 space-y-1">
          <div className="h-4 w-3/4 bg-muted rounded" />
          <div className="h-3 w-1/2 bg-muted rounded" />
          <div className="h-3 w-1/3 bg-muted rounded" />
        </div>
      ))}
    </div>
  );
}

function PostsSkeleton() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 2 }).map((_, i) => (
        <div key={i} className="pb-3 border-b border-border">
          <div className="h-4 w-full bg-muted rounded mb-2" />
          <div className="h-4 w-3/4 bg-muted rounded mb-2" />
          <div className="h-3 w-20 bg-muted rounded" />
        </div>
      ))}
    </div>
  );
}
