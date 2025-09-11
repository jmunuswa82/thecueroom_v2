
import { Suspense } from "react";
import Header from "./components/Header";
import Sidebar from "./components/Sidebar";
import { Button } from "@thecueroom/ui";
import { Palette, MessageSquare, Newspaper, Calendar, Plus, MapPin } from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gray-900 flex">
      <Sidebar />
      
      <div className="flex-1 flex flex-col">
        <Header />
        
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
                <Button className="bg-lime-400 text-black hover:bg-lime-500 w-full">
                  <Palette className="w-4 h-4 mr-2" />
                  Open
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
                <Button className="bg-lime-400 text-black hover:bg-lime-500 w-full">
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
                <Button className="bg-lime-400 text-black hover:bg-lime-500 w-full">
                  <Newspaper className="w-4 h-4 mr-2" />
                  Read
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
