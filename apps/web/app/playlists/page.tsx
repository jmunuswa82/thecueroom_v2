
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import { Button } from "@thecueroom/ui";

export default function PlaylistsPage() {
  return (
    <div className="min-h-screen bg-gray-900 flex">
      <Sidebar />
      
      <div className="flex-1 flex flex-col">
        <Header />
        
        <main className="flex-1 p-6">
          <div className="max-w-4xl">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-2xl font-bold text-white mb-2">Curated News Rail</h1>
                <p className="text-gray-400">Categories—Electronic, Techno, House, Underground, Industry, Production/Education (regions: India/Asia/Europe).</p>
              </div>
              <Button className="bg-lime-400 text-black hover:bg-lime-500">
                Login / Sign Up
              </Button>
            </div>

            {/* Category Filters */}
            <div className="flex gap-2 mb-6">
              <Button size="sm" className="bg-lime-400 text-black hover:bg-lime-500">Electronic</Button>
              <Button size="sm" className="bg-lime-400 text-black hover:bg-lime-500">Techno</Button>
              <Button variant="outline" size="sm" className="border-gray-700 text-gray-300 hover:bg-gray-800">House</Button>
              <Button variant="outline" size="sm" className="border-gray-700 text-gray-300 hover:bg-gray-800">Underground</Button>
            </div>

            <div className="flex gap-2 mb-8">
              <Button variant="outline" size="sm" className="border-gray-700 text-gray-300 hover:bg-gray-800">Industry/Business</Button>
              <Button variant="outline" size="sm" className="border-gray-700 text-gray-300 hover:bg-gray-800">Production/Education</Button>
            </div>

            {/* Region Filters */}
            <div className="flex gap-2 mb-8">
              <Button variant="outline" size="sm" className="border-gray-700 text-gray-300 hover:bg-gray-800">India</Button>
              <Button variant="outline" size="sm" className="border-gray-700 text-gray-300 hover:bg-gray-800">Asia</Button>
              <Button variant="outline" size="sm" className="border-gray-700 text-gray-300 hover:bg-gray-800">Europe</Button>
              <Button variant="outline" size="sm" className="border-gray-700 text-gray-300 hover:bg-gray-800">Global</Button>
            </div>

            {/* Search and Sort */}
            <div className="flex gap-4 mb-8">
              <input
                type="text"
                placeholder="Search headlines..."
                className="flex-1 bg-gray-800 border border-gray-700 rounded-md px-3 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-lime-500"
              />
              <select className="bg-gray-800 border border-gray-700 rounded-md px-3 py-2 text-white">
                <option>Sort: Newest</option>
              </select>
              <Button className="bg-lime-400 text-black hover:bg-lime-500">Refresh</Button>
            </div>

            {/* News Articles */}
            <div className="space-y-6">
              <article className="bg-gray-800 rounded-lg p-6 border border-gray-700">
                <h2 className="text-xl font-bold text-white mb-3">Beatport updates genre charts amid surge in techno-house</h2>
                <p className="text-gray-400 mb-4">Platform tweaks reflect underground trends. Artists respond with mixed reactions as new tags roll out...</p>
                <div className="flex items-center gap-4 text-sm">
                  <span className="text-gray-500">Beatport News</span>
                  <span className="bg-gray-700 text-gray-300 px-2 py-1 rounded text-xs">Techno</span>
                  <span className="bg-gray-700 text-gray-300 px-2 py-1 rounded text-xs">Global</span>
                  <span className="text-gray-500">2h ago</span>
                </div>
                <div className="flex gap-2 mt-4">
                  <Button variant="outline" size="sm" className="border-gray-700 text-gray-300 hover:bg-gray-700">Open</Button>
                  <Button variant="outline" size="sm" className="border-gray-700 text-gray-300 hover:bg-gray-700">Copy Link</Button>
                </div>
              </article>

              <article className="bg-gray-800 rounded-lg p-6 border border-gray-700">
                <h2 className="text-xl font-bold text-white mb-3">Resident Advisor: Inside Europe's micro-club renaissance</h2>
                <p className="text-gray-400 mb-4">Tiny rooms, big systems, zero phones. A look at how micro-venues are shaping the next wave of dance culture...</p>
                <div className="flex items-center gap-4 text-sm">
                  <span className="text-gray-500">Resident Advisor</span>
                  <span className="bg-gray-700 text-gray-300 px-2 py-1 rounded text-xs">Underground</span>
                  <span className="bg-gray-700 text-gray-300 px-2 py-1 rounded text-xs">Europe</span>
                  <span className="text-gray-500">6h ago</span>
                </div>
                <div className="flex gap-2 mt-4">
                  <Button variant="outline" size="sm" className="border-gray-700 text-gray-300 hover:bg-gray-700">Open</Button>
                  <Button variant="outline" size="sm" className="border-gray-700 text-gray-300 hover:bg-gray-700">Copy Link</Button>
                </div>
              </article>
            </div>
          </div>
        </main>
      </div>

      {/* Sidebar */}
      <aside className="w-80 bg-gray-950 border-l border-gray-800 p-6">
        <div className="mb-6">
          <h3 className="text-white font-medium mb-4">Active Filters</h3>
          <div className="space-y-2 text-sm">
            <div className="text-gray-400">Categories: Electronic, Techno</div>
            <div className="text-gray-400">Regions: All</div>
            <div className="text-gray-400">Sort: newest</div>
          </div>
        </div>

        <div>
          <h3 className="text-white font-medium mb-4">Sources</h3>
          <div className="space-y-3">
            <div className="p-3 bg-gray-900 rounded border border-gray-700">
              <div className="text-white text-sm font-medium">Resident Advisor</div>
              <div className="text-xs text-gray-500">Electronic • Global</div>
            </div>
            <div className="p-3 bg-gray-900 rounded border border-gray-700">
              <div className="text-white text-sm font-medium">Mixmag</div>
              <div className="text-xs text-gray-500">Electronic • Global</div>
            </div>
            <div className="p-3 bg-gray-900 rounded border border-gray-700">
              <div className="text-white text-sm font-medium">DJ Mag</div>
              <div className="text-xs text-gray-500">Electronic • Global</div>
            </div>
            <div className="p-3 bg-gray-900 rounded border border-gray-700">
              <div className="text-white text-sm font-medium">Beatport News</div>
              <div className="text-xs text-gray-500">Techno • Global</div>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
