
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Link } from "wouter";
import { LoginModal } from "@/components/LoginModal";
import { 
  Bot, 
  Palette, 
  Shield, 
  Lock, 
  Newspaper, 
  MapPin, 
  Settings, 
  Users, 
  CheckCircle, 
  Search, 
  MessageSquare, 
  Zap,
  Circle,
  LayoutDashboard,
  Music2,
  User
} from "lucide-react";

function Home() {
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  const { data: user } = useQuery({
    queryKey: ['/api/auth/me'],
    retry: false,
  });

  if (user) {
    return (
      <div className="min-h-screen bg-gray-900 flex">
        {/* Sidebar */}
        <aside className="w-56 bg-gray-950 border-r border-gray-800 h-screen flex flex-col">
          {/* Logo */}
          <div className="p-4 border-b border-gray-800">
            <div className="flex items-center gap-2">
              <Circle className="w-5 h-5 text-lime-400" />
              <span className="text-white font-medium">TheCueRoom</span>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4">
            <ul className="space-y-1">
              <li>
                <Link href="/" className="flex items-center gap-3 px-3 py-2 rounded-md text-sm bg-lime-400 text-black font-medium">
                  <LayoutDashboard className="w-4 h-4" />
                  Dashboard
                </Link>
              </li>
              <li>
                <Link href="/creative" className="flex items-center gap-3 px-3 py-2 rounded-md text-sm text-gray-300 hover:text-white hover:bg-gray-800">
                  <Palette className="w-4 h-4" />
                  Cover Art
                </Link>
              </li>
              <li>
                <Link href="/memes" className="flex items-center gap-3 px-3 py-2 rounded-md text-sm text-gray-300 hover:text-white hover:bg-gray-800">
                  <MessageSquare className="w-4 h-4" />
                  Memes
                </Link>
              </li>
              <li>
                <Link href="/feed" className="flex items-center gap-3 px-3 py-2 rounded-md text-sm text-gray-300 hover:text-white hover:bg-gray-800">
                  <Newspaper className="w-4 h-4" />
                  News
                </Link>
              </li>
              <li>
                <Link href="/gigs" className="flex items-center gap-3 px-3 py-2 rounded-md text-sm text-gray-300 hover:text-white hover:bg-gray-800">
                  <MapPin className="w-4 h-4" />
                  Gigs
                </Link>
              </li>
              <li>
                <Link href="/playlists" className="flex items-center gap-3 px-3 py-2 rounded-md text-sm text-gray-300 hover:text-white hover:bg-gray-800">
                  <Music2 className="w-4 h-4" />
                  Genres
                </Link>
              </li>
              <li>
                <Link href="/settings" className="flex items-center gap-3 px-3 py-2 rounded-md text-sm text-gray-300 hover:text-white hover:bg-gray-800">
                  <Settings className="w-4 h-4" />
                  Settings
                </Link>
              </li>
            </ul>
          </nav>

          {/* Bottom Status */}
          <div className="p-4 border-t border-gray-800">
            <div className="text-xs text-gray-500">
              Invite-only access active
            </div>
          </div>
        </aside>
        
        <div className="flex-1 flex flex-col">
          {/* Header */}
          <header className="bg-gray-950 border-b border-gray-800 px-6 py-4">
            <div className="flex items-center justify-between">
              {/* Search Bar */}
              <div className="flex-1 max-w-md">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="text"
                    placeholder="Search artists, tracks, labels"
                    className="w-full bg-gray-800 border border-gray-700 rounded-md pl-10 pr-4 py-2 text-sm text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-lime-500 focus:border-transparent"
                  />
                </div>
              </div>

              {/* Right side - Tools and User */}
              <div className="flex items-center gap-3">
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-gray-400 hover:text-white hover:bg-gray-800"
                >
                  <Settings className="w-4 h-4 mr-2" />
                  Tools
                </Button>
                
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-gray-600 rounded-full flex items-center justify-center">
                    <User className="w-4 h-4 text-white" />
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="bg-lime-400 text-black border-lime-400 hover:bg-lime-500 hover:border-lime-500"
                    data-testid="button-sign-out"
                  >
                    Sign out
                  </Button>
                </div>
              </div>
            </div>
          </header>
          
          <main className="flex-1 p-6">
            <div className="max-w-6xl">
              {/* Welcome Section */}
              <div className="mb-8">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h1 className="text-2xl font-bold text-white mb-2">Welcome back</h1>
                    <p className="text-gray-400">Your feed is tuned to your preferences. Explore sections or upload new content.</p>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="bg-purple-900 text-purple-300 px-2 py-1 rounded">Private beta</span>
                  </div>
                </div>

                {/* Category Filters */}
                <div className="flex gap-2 mb-6">
                  <Button size="sm" className="bg-lime-400 text-black hover:bg-lime-500">All</Button>
                  <Button variant="outline" size="sm" className="border-gray-700 text-gray-300 hover:bg-gray-800">Techno</Button>
                  <Button variant="outline" size="sm" className="border-gray-700 text-gray-300 hover:bg-gray-800">House</Button>
                  <Button variant="outline" size="sm" className="border-gray-700 text-gray-300 hover:bg-gray-800">Minimal</Button>
                  <Button variant="outline" size="sm" className="border-gray-700 text-gray-300 hover:bg-gray-800">Deep</Button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                {/* Cover Art Section */}
                <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
                  <div className="flex items-center gap-2 mb-3">
                    <Palette className="w-5 h-5 text-lime-400" />
                    <h3 className="text-white font-medium">Cover Art</h3>
                  </div>
                  <p className="text-gray-400 text-sm mb-4">Generate striking visuals</p>
                  <Button asChild className="bg-lime-400 text-black hover:bg-lime-500 w-full" data-testid="button-cover-art">
                    <Link href="/creative">
                      <Palette className="w-4 h-4 mr-2" />
                      Open
                    </Link>
                  </Button>
                  <div className="mt-2 text-xs text-gray-500">View</div>
                </div>

                {/* Memes Section */}
                <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
                  <div className="flex items-center gap-2 mb-3">
                    <MessageSquare className="w-5 h-5 text-lime-400" />
                    <h3 className="text-white font-medium">Memes</h3>
                  </div>
                  <p className="text-gray-400 text-sm mb-4">Spark the community</p>
                  <Button className="bg-lime-400 text-black hover:bg-lime-500 w-full" data-testid="button-memes">
                    <MessageSquare className="w-4 h-4 mr-2" />
                    Create
                  </Button>
                  <div className="mt-2 text-xs text-gray-500">Explore</div>
                </div>

                {/* News Section */}
                <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
                  <div className="flex items-center gap-2 mb-3">
                    <Newspaper className="w-5 h-5 text-lime-400" />
                    <h3 className="text-white font-medium">News</h3>
                  </div>
                  <p className="text-gray-400 text-sm mb-4">Curated underground updates</p>
                  <Button asChild className="bg-lime-400 text-black hover:bg-lime-500 w-full" data-testid="button-news">
                    <Link href="/feed">
                      <Newspaper className="w-4 h-4 mr-2" />
                      Read
                    </Link>
                  </Button>
                  <div className="mt-2 text-xs text-gray-500">Sources</div>
                </div>
              </div>

              {/* Gigs Section */}
              <div className="bg-gray-800 rounded-lg p-6 border border-gray-700 mb-8">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-white font-medium">Gigs</h3>
                  <Button variant="outline" size="sm" className="border-gray-700 text-gray-300 hover:bg-gray-700">
                    Add gig
                  </Button>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-gray-900 rounded border border-gray-700">
                    <div>
                      <div className="text-white font-medium">Basement 23 • Berlin</div>
                      <div className="text-gray-400 text-sm">Fri 02:00 - Industrial Techno</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                      <span className="text-green-400 text-xs">Confirmed</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-gray-900 rounded border border-gray-700">
                    <div>
                      <div className="text-white font-medium">Warehouse Unit 7 • London</div>
                      <div className="text-gray-400 text-sm">Sat 03:30 - Raw House</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 bg-yellow-500 rounded-full"></span>
                      <span className="text-yellow-400 text-xs">Pending</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </main>
        </div>

        {/* News Spotlights Sidebar */}
        <aside className="w-80 bg-gray-950 border-l border-gray-800 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-white font-medium">News spotlights</h3>
            <div className="flex items-center gap-2 text-xs text-gray-500">
              Auto-scroll
            </div>
          </div>

          <div className="space-y-4">
            <div className="p-4 bg-gray-900 rounded border border-gray-700">
              <h4 className="text-white text-sm font-medium mb-2">Berghain announces extended Sunday sessions</h4>
              <div className="text-xs text-gray-500">Resident Advisor • 2h ago</div>
            </div>

            <div className="p-4 bg-gray-900 rounded border border-gray-700">
              <h4 className="text-white text-sm font-medium mb-2">Detroit mainstay drops surprise vinyl-only EP</h4>
              <div className="text-xs text-gray-500">XLRBR • 4h ago</div>
            </div>

            <div className="p-4 bg-gray-900 rounded border border-gray-700">
              <h4 className="text-white text-sm font-medium mb-2">Paris warehouse collective unveils fall lineup</h4>
              <div className="text-xs text-gray-500">Mixmag • 8h ago</div>
            </div>

            <div className="p-4 bg-gray-900 rounded border border-gray-700">
              <h4 className="text-white text-sm font-medium mb-2">Modular synth label releases free sample pack</h4>
              <div className="text-xs text-gray-500">CDM • 1d ago</div>
            </div>

            <div className="p-4 bg-gray-900 rounded border border-gray-700">
              <h4 className="text-white text-sm font-medium mb-2">Underground stream hits 1M concurrent listeners</h4>
              <div className="text-xs text-gray-500">Boiler Room • 1d ago</div>
            </div>
          </div>
        </aside>
      </div>
    );
  }

  // Landing page for non-authenticated users remains the same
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
