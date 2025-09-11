"use client";

import { Suspense } from "react";
import { notFound, useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import Header from "../../components/Header";
import MobileNav from "../../components/MobileNav";
import { Button } from "@thecueroom/ui";
import { Calendar, ExternalLink, MapPin, Music, User, Edit, Settings, Flag } from "lucide-react";
import { formatDate, formatRelativeTime } from "@thecueroom/utils";

export default function ProfilePage() {
  const params = useParams();
  const handle = params?.handle as string;

  const { data: user, isLoading, error } = useQuery({
    queryKey: [`/api/users/${handle}`],
    enabled: !!handle,
  });

  const { data: posts } = useQuery({
    queryKey: [`/api/users/${handle}/posts`],
    enabled: !!handle,
  });

  const { data: gigs } = useQuery({
    queryKey: [`/api/users/${handle}/gigs`],
    enabled: !!handle,
  });

  if (error) {
    notFound();
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <div className="max-w-4xl mx-auto">
            <div className="animate-pulse">
              <div className="h-32 bg-secondary rounded-lg mb-6"></div>
              <div className="h-8 bg-secondary rounded w-1/3 mb-4"></div>
              <div className="h-4 bg-secondary rounded w-2/3"></div>
            </div>
          </div>
        </main>
        <MobileNav />
      </div>
    );
  }

  if (!user) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Profile Header */}
          <div className="bg-card border border-border rounded-lg p-6 mb-8">
            <div className="flex flex-col md:flex-row md:items-start gap-6">
              <div className="w-24 h-24 bg-secondary rounded-full flex items-center justify-center">
                {user.profileImage ? (
                  <img 
                    src={user.profileImage} 
                    alt={`${user.handle}'s profile`}
                    className="w-full h-full rounded-full object-cover"
                  />
                ) : (
                  <User className="h-12 w-12 text-muted-foreground" />
                )}
              </div>

              <div className="flex-1">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div>
                    <h1 className="text-2xl font-bold mb-1" data-testid="profile-name">
                      {user.name || `@${user.handle}`}
                    </h1>
                    <p className="text-muted-foreground mb-2" data-testid="profile-handle">
                      @{user.handle}
                    </p>
                    {user.verified && (
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-primary/10 text-primary">
                        ✓ Verified Artist
                      </span>
                    )}
                  </div>

                  <div className="flex space-x-2">
                    <Button variant="outline" size="sm" data-testid="button-edit-profile">
                      <Edit className="h-4 w-4 mr-2" />
                      Edit Profile
                    </Button>
                    <Button variant="outline" size="sm" data-testid="button-profile-settings">
                      <Settings className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="sm" data-testid="button-report-user">
                      <Flag className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                {user.bio && (
                  <p className="text-muted-foreground mt-4" data-testid="profile-bio">
                    {user.bio}
                  </p>
                )}

                <div className="flex flex-wrap gap-4 mt-4 text-sm text-muted-foreground">
                  {user.location && (
                    <div className="flex items-center space-x-1">
                      <MapPin className="h-4 w-4" />
                      <span data-testid="profile-location">{user.location}</span>
                    </div>
                  )}

                  <div className="flex items-center space-x-1">
                    <Calendar className="h-4 w-4" />
                    <span data-testid="profile-joined">
                      Joined {formatDate(new Date(user.createdAt))}
                    </span>
                  </div>

                  {user.website && (
                    <a 
                      href={user.website} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex items-center space-x-1 text-primary hover:text-primary/80"
                      data-testid="profile-website"
                    >
                      <ExternalLink className="h-4 w-4" />
                      <span>Website</span>
                    </a>
                  )}
                </div>

                <div className="flex space-x-6 mt-4 text-sm">
                  <div>
                    <span className="font-semibold" data-testid="profile-posts-count">
                      {user.stats?.postsCount || 0}
                    </span>
                    <span className="text-muted-foreground ml-1">Posts</span>
                  </div>
                  <div>
                    <span className="font-semibold" data-testid="profile-followers-count">
                      {user.stats?.followersCount || 0}
                    </span>
                    <span className="text-muted-foreground ml-1">Followers</span>
                  </div>
                  <div>
                    <span className="font-semibold" data-testid="profile-following-count">
                      {user.stats?.followingCount || 0}
                    </span>
                    <span className="text-muted-foreground ml-1">Following</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Content Tabs */}
          <div className="space-y-6">
            {/* Recent Posts */}
            <section>
              <h2 className="text-xl font-semibold mb-4">Recent Posts</h2>
              {posts?.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Music className="h-12 w-12 mx-auto mb-2" />
                  <p>No posts yet</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {posts?.slice(0, 5).map((post: any) => (
                    <div key={post.id} className="bg-card border border-border rounded-lg p-4" data-testid={`post-${post.id}`}>
                      <p className="mb-2" data-testid={`post-content-${post.id}`}>
                        {post.content}
                      </p>
                      <p className="text-xs text-muted-foreground" data-testid={`post-timestamp-${post.id}`}>
                        {formatRelativeTime(new Date(post.createdAt))}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Upcoming Gigs */}
            {user.isArtist && (
              <section>
                <h2 className="text-xl font-semibold mb-4">Upcoming Gigs</h2>
                {gigs?.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <Calendar className="h-12 w-12 mx-auto mb-2" />
                    <p>No upcoming gigs</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {gigs?.slice(0, 3).map((gig: any) => (
                      <div key={gig.id} className="bg-card border border-border rounded-lg p-4" data-testid={`gig-${gig.id}`}>
                        <h3 className="font-medium mb-1" data-testid={`gig-title-${gig.id}`}>
                          {gig.title}
                        </h3>
                        <p className="text-sm text-muted-foreground mb-1" data-testid={`gig-venue-${gig.id}`}>
                          {gig.venue}
                        </p>
                        <p className="text-sm text-primary" data-testid={`gig-date-${gig.id}`}>
                          {formatDate(new Date(gig.date))}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}
          </div>
        </div>
      </main>

      <MobileNav />
    </div>
  );
}