import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Link } from "wouter";
import { LoginModal } from "@/components/LoginModal";
import { Bot, Palette, Shield, Lock, Newspaper, MapPin, Settings, Users, CheckCircle, Search, MessageSquare, Zap } from "lucide-react";

function Home() {
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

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
                <Link href={`/profile/${(user as any)?.user?.handle}`} data-testid="link-profile">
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
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <header className="container mx-auto px-4 py-6">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-[#D1E231] rounded-full flex items-center justify-center">
              <span className="text-black font-bold text-sm">C</span>
            </div>
            <span className="text-xl font-semibold">theCueRoom</span>
          </div>
          <Button
            asChild
            className="bg-[#D1E231] text-black hover:bg-[#B8C727] font-medium"
            data-testid="button-login-signup"
            onClick={() => setIsLoginModalOpen(true)}
          >
            <Link href="#">Login / Sign Up</Link>
          </Button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-16">
        <div className="max-w-4xl">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
            Welcome to theCueRoom
          </h1>
          <p className="text-xl text-gray-300 mb-4">
            an AI-powered studio and community for underground techno and house artists.
          </p>
          <p className="text-lg text-gray-400 mb-6 max-w-3xl leading-relaxed">
            Create with smart tools, stay verified and scam-free, and tap into a curated feed of underground news, gigs, and culture.
          </p>
          <p className="text-lg text-purple-400 italic mb-8">
            Where music meets machine, and the underground stays pure.
          </p>
          <div className="flex gap-4">
            <Button
              asChild
              size="lg"
              className="bg-[#D1E231] text-black hover:bg-[#B8C727] font-medium px-8"
              data-testid="button-join-community"
            >
              <Link href="/register">Join the Community</Link>
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="border-gray-600 text-white hover:bg-gray-800 px-8"
              data-testid="button-learn-more"
            >
              Learn More
            </Button>
          </div>
        </div>
      </section>

      {/* What you get Section */}
      <section className="container mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold mb-12">What you get</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="bg-gray-900 border-gray-800 hover:border-[#D1E231] transition-colors" data-testid="card-ai-cover-art">
            <CardHeader>
              <Palette className="w-8 h-8 text-[#D1E231] mb-2" />
              <CardTitle className="text-white">AI Cover Art</CardTitle>
              <CardDescription className="text-gray-400">
                Generate unique cover art from Vibe, genre, theme—or prompt. shareable.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="bg-gray-900 border-gray-800 hover:border-[#D1E231] transition-colors" data-testid="card-ai-meme-generator">
            <CardHeader>
              <Bot className="w-8 h-8 text-[#D1E231] mb-2" />
              <CardTitle className="text-white">AI Meme Generator</CardTitle>
              <CardDescription className="text-gray-400">
                Turn prompts (optional ref image) into on-brand memes—safe and shareable.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="bg-gray-900 border-gray-800 hover:border-[#D1E231] transition-colors" data-testid="card-ai-verification">
            <CardHeader>
              <Shield className="w-8 h-8 text-[#D1E231] mb-2" />
              <CardTitle className="text-white">AI Artist Verification</CardTitle>
              <CardDescription className="text-gray-400">
                Gemini-assisted checks; re-check if needed info supported.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="bg-gray-900 border-gray-800 hover:border-[#D1E231] transition-colors" data-testid="card-secure-access">
            <CardHeader>
              <Lock className="w-8 h-8 text-[#D1E231] mb-2" />
              <CardTitle className="text-white">Secure Auth & Tiered Access</CardTitle>
              <CardDescription className="text-gray-400">
                Private dashboard unlocks after approval; robust loading/empty/error states.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="bg-gray-900 border-gray-800 hover:border-[#D1E231] transition-colors" data-testid="card-news-rail">
            <CardHeader>
              <Newspaper className="w-8 h-8 text-[#D1E231] mb-2" />
              <CardTitle className="text-white">Curated News Rail</CardTitle>
              <CardDescription className="text-gray-400">
                Categories—Electronic, Techno, House, Underground, Industry, Production/Education (regions: India/Asia/Europe).
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="bg-gray-900 border-gray-800 hover:border-[#D1E231] transition-colors" data-testid="card-gig-radar">
            <CardHeader>
              <MapPin className="w-8 h-8 text-[#D1E231] mb-2" />
              <CardTitle className="text-white">Gig Radar</CardTitle>
              <CardDescription className="text-gray-400">
                Discover underground gigs—Bangalore-first, global by design.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="bg-gray-900 border-gray-800 hover:border-[#D1E231] transition-colors" data-testid="card-admin-console">
            <CardHeader>
              <Settings className="w-8 h-8 text-[#D1E231] mb-2" />
              <CardTitle className="text-white">Admin Console</CardTitle>
              <CardDescription className="text-gray-400">
                Approve users, manage flags & content ops, monitor system health.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="bg-gray-900 border-gray-800 hover:border-[#D1E231] transition-colors" data-testid="card-invite-community">
            <CardHeader>
              <Users className="w-8 h-8 text-[#D1E231] mb-2" />
              <CardTitle className="text-white">Invite-Only Community</CardTitle>
              <CardDescription className="text-gray-400">
                Built for serious techno/house creators.
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </section>

      {/* Community Feed Preview */}
      <section className="container mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold mb-8">Community Feed Preview</h2>
        <div className="space-y-4 max-w-2xl">
          <div className="flex gap-3 p-4 bg-gray-900 rounded-lg border border-gray-800" data-testid="post-kara-nova">
            <div className="w-2 h-2 bg-[#D1E231] rounded-full mt-2 flex-shrink-0"></div>
            <div>
              <p className="text-gray-300">
                <span className="text-white font-medium">Kara Nova</span> · 2h —
                <span className="text-gray-400"> "New set up on SC — jungle rollers recorded live in Mana Rainforest."</span>
              </p>
            </div>
          </div>

          <div className="flex gap-3 p-4 bg-gray-900 rounded-lg border border-gray-800" data-testid="post-ryan">
            <div className="w-2 h-2 bg-[#D1E231] rounded-full mt-2 flex-shrink-0"></div>
            <div>
              <p className="text-gray-300">
                <span className="text-white font-medium">Ryan</span> · 4h —
                <span className="text-gray-400"> "Looking for a lighting tech for Saturday's gig — DM me."</span>
              </p>
            </div>
          </div>

          <div className="flex gap-3 p-4 bg-gray-900 rounded-lg border border-gray-800" data-testid="post-sol">
            <div className="w-2 h-2 bg-[#D1E231] rounded-full mt-2 flex-shrink-0"></div>
            <div>
              <p className="text-gray-300">
                <span className="text-white font-medium">Sol</span> · 6h —
                <span className="text-gray-400"> "Posted a new mix: Deep night drive at 128 BPM."</span>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How TheCueRoom Works */}
      <section className="container mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold mb-12">How TheCueRoom Works</h2>
        <div className="space-y-8 max-w-lg">
          <div className="flex items-start gap-4" data-testid="step-apply">
            <div className="w-8 h-8 bg-[#D1E231] text-black rounded-full flex items-center justify-center font-bold">1</div>
            <div>
              <p className="text-white font-medium mb-1">Apply or get invited by verified members</p>
            </div>
          </div>

          <div className="flex items-start gap-4" data-testid="step-build">
            <div className="w-8 h-8 bg-[#D1E231] text-black rounded-full flex items-center justify-center font-bold">2</div>
            <div>
              <p className="text-white font-medium mb-1">Build your EPK & Stage Plot</p>
            </div>
          </div>

          <div className="flex items-start gap-4" data-testid="step-discover">
            <div className="w-8 h-8 bg-[#D1E231] text-black rounded-full flex items-center justify-center font-bold">3</div>
            <div>
              <p className="text-white font-medium mb-1">Post, reply, and discover gigs/collabs</p>
            </div>
          </div>

          <div className="flex items-start gap-4" data-testid="step-tune">
            <div className="w-8 h-8 bg-[#D1E231] text-black rounded-full flex items-center justify-center font-bold">4</div>
            <div>
              <p className="text-white font-medium mb-1">Tune your AI feed with a 'Why' explainer</p>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="container mx-auto px-4 py-16">
        <div className="bg-gray-900 rounded-lg p-12 text-center border border-gray-800">
          <h2 className="text-4xl font-bold mb-4" data-testid="text-ready-headline">
            Ready to plug into the underground?
          </h2>
          <p className="text-xl text-gray-300 mb-8">
            Join the community, build your profile, and get seen by the right people.
          </p>
          <div className="flex gap-4 justify-center">
            <Button
              asChild
              size="lg"
              className="bg-[#D1E231] text-black hover:bg-[#B8C727] font-medium px-8"
              data-testid="button-join-community-cta"
            >
              <Link href="/register">Join the Community</Link>
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="border-gray-600 text-white hover:bg-gray-800 px-8"
              data-testid="button-learn-more-cta"
            >
              Learn More
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="container mx-auto px-4 py-16 border-t border-gray-800">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-6 h-6 bg-[#D1E231] rounded-full flex items-center justify-center">
                <span className="text-black font-bold text-xs">C</span>
              </div>
              <span className="font-semibold">TheCueRoom</span>
            </div>
            <p className="text-sm text-gray-400">
              Built for serious techno & house artists.
            </p>
          </div>

          <div data-testid="footer-product">
            <h3 className="font-semibold mb-4 text-white">Product</h3>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><Link href="#" className="hover:text-[#D1E231] transition-colors" data-testid="link-overview">Overview</Link></li>
              <li><Link href="#" className="hover:text-[#D1E231] transition-colors" data-testid="link-features">Features</Link></li>
              <li><Link href="#" className="hover:text-[#D1E231] transition-colors" data-testid="link-pricing">Pricing</Link></li>
            </ul>
          </div>

          <div data-testid="footer-community">
            <h3 className="font-semibold mb-4 text-white">Community</h3>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><Link href="/feed" className="hover:text-[#D1E231] transition-colors" data-testid="link-feed">Feed</Link></li>
              <li><Link href="/gigs" className="hover:text-[#D1E231] transition-colors" data-testid="link-gig-radar">Gig Radar</Link></li>
              <li><Link href="/playlists" className="hover:text-[#D1E231] transition-colors" data-testid="link-playlists">Playlists</Link></li>
            </ul>
          </div>

          <div data-testid="footer-social">
            <h3 className="font-semibold mb-4 text-white">Social</h3>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><Link href="#" className="hover:text-[#D1E231] transition-colors" data-testid="link-instagram">Instagram</Link></li>
              <li><Link href="#" className="hover:text-[#D1E231] transition-colors" data-testid="link-soundcloud">SoundCloud</Link></li>
              <li><Link href="#" className="hover:text-[#D1E231] transition-colors" data-testid="link-youtube">YouTube</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-gray-800">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-gray-400">
              © TheCueRoom. Built for serious techno & house artists.
            </p>
            <div className="flex gap-6 text-sm text-gray-400">
              <Link href="#" className="hover:text-[#D1E231] transition-colors" data-testid="link-terms">Terms</Link>
              <Link href="#" className="hover:text-[#D1E231] transition-colors" data-testid="link-privacy">Privacy</Link>
            </div>
          </div>
        </div>
      </footer>

      <LoginModal isOpen={isLoginModalOpen} onClose={() => setIsLoginModalOpen(false)} />
    </div>
  );
}

export default Home;