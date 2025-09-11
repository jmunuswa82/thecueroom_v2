import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Link } from "wouter";

function Home() {
  const { data: user } = useQuery({
    queryKey: ['/api/auth/me'],
    retry: false,
  });

  if (user) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-background to-muted">
        <div className="container mx-auto px-4 py-8">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-blue-600 bg-clip-text text-transparent">
              TheCueRoom
            </h1>
            <div className="flex gap-4">
              <Button asChild>
                <Link href="/feed" data-testid="link-feed">
                  Feed
                </Link>
              </Button>
              <Button variant="outline" asChild>
                <Link href="/profile" data-testid="link-profile">
                  Profile
                </Link>
              </Button>
            </div>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle>Community Feed</CardTitle>
                <CardDescription>See what's happening in the underground music scene</CardDescription>
              </CardHeader>
              <CardContent>
                <Button asChild className="w-full" data-testid="button-explore-feed">
                  <Link href="/feed">Explore Feed</Link>
                </Button>
              </CardContent>
            </Card>
            
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle>Gig Radar</CardTitle>
                <CardDescription>Discover upcoming underground gigs in Bangalore</CardDescription>
              </CardHeader>
              <CardContent>
                <Button asChild className="w-full" data-testid="button-find-gigs">
                  <Link href="/gigs">Find Gigs</Link>
                </Button>
              </CardContent>
            </Card>
            
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle>Weekly Playlists</CardTitle>
                <CardDescription>Curated underground music collections</CardDescription>
              </CardHeader>
              <CardContent>
                <Button asChild className="w-full" data-testid="button-view-playlists">
                  <Link href="/playlists">View Playlists</Link>
                </Button>
              </CardContent>
            </Card>
            
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle>Meme Generator</CardTitle>
                <CardDescription>Create AI-powered underground music memes</CardDescription>
              </CardHeader>
              <CardContent>
                <Button asChild className="w-full" data-testid="button-create-memes">
                  <Link href="/creative">Create Memes</Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h1 className="text-6xl font-bold mb-4 bg-gradient-to-r from-primary to-blue-600 bg-clip-text text-transparent">
            TheCueRoom
          </h1>
          <p className="text-xl text-muted-foreground mb-8">
            The underground music community platform
          </p>
          <div className="flex gap-4 justify-center">
            <Button asChild size="lg" data-testid="button-join">
              <Link href="/register">Join the Scene</Link>
            </Button>
            <Button variant="outline" asChild size="lg" data-testid="button-login">
              <Link href="/login">Login</Link>
            </Button>
          </div>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Community Feed</CardTitle>
              <CardDescription>Connect with underground artists and fans</CardDescription>
            </CardHeader>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>Gig Radar</CardTitle>
              <CardDescription>Discover underground events in Bangalore</CardDescription>
            </CardHeader>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>Weekly Playlists</CardTitle>
              <CardDescription>Curated underground music collections</CardDescription>
            </CardHeader>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>AI Meme Generator</CardTitle>
              <CardDescription>Create underground music memes with AI</CardDescription>
            </CardHeader>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default Home;