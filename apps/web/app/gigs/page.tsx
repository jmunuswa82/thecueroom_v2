
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import { Button } from "@thecueroom/ui";
import { Calendar, MapPin, Clock, Filter } from "lucide-react";

export default function GigsPage() {
  return (
    <div className="min-h-screen bg-gray-900 flex">
      <Sidebar />
      
      <div className="flex-1 flex flex-col">
        <Header />
        
        <main className="flex-1 p-6">
          <div className="max-w-4xl">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-2xl font-bold text-white mb-2">Gigs</h1>
                <p className="text-gray-400">Discover, submit, and manage underground gigs. Synced to your calendar, built for late nights.</p>
              </div>
              <div className="text-xs text-gray-500">Invite-first</div>
            </div>

            {/* Filters */}
            <div className="mb-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div>
                  <label className="block text-white text-sm font-medium mb-2">City</label>
                  <input
                    type="text"
                    placeholder="Berlin"
                    className="w-full bg-gray-800 border border-gray-700 rounded-md px-3 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-lime-500"
                  />
                </div>
                <div>
                  <label className="block text-white text-sm font-medium mb-2">Genre</label>
                  <input
                    type="text"
                    placeholder="Techno, House"
                    className="w-full bg-gray-800 border border-gray-700 rounded-md px-3 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-lime-500"
                  />
                </div>
                <div>
                  <label className="block text-white text-sm font-medium mb-2">Calendar</label>
                  <div className="bg-gray-800 border border-gray-700 rounded-md px-3 py-2 text-gray-400">
                    <span>Monthly calendar UI</span>
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                <Button size="sm" className="bg-lime-400 text-black hover:bg-lime-500">This weekend</Button>
                <Button variant="outline" size="sm" className="border-gray-700 text-gray-300 hover:bg-gray-800">Afterhours</Button>
                <Button variant="outline" size="sm" className="border-gray-700 text-gray-300 hover:bg-gray-800">All ages</Button>
                <Button variant="outline" size="sm" className="border-gray-700 text-gray-300 hover:bg-gray-800">Warehouse</Button>
              </div>
            </div>

            {/* Upcoming Gigs */}
            <div className="mb-8">
              <h3 className="text-white font-medium mb-4">Upcoming</h3>
              
              <div className="space-y-4">
                <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="text-white font-medium mb-1">Sat, 01:00 — Tresor Basement, Berlin</h4>
                      <div className="flex gap-2 mb-2">
                        <span className="bg-gray-700 text-gray-300 px-2 py-1 rounded text-xs">Techno</span>
                        <span className="bg-gray-700 text-gray-300 px-2 py-1 rounded text-xs">Live</span>
                        <span className="bg-gray-700 text-gray-300 px-2 py-1 rounded text-xs">Invite</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="text-white font-medium mb-1">Sun, 04:30 — Secret Warehouse, Neukölln</h4>
                      <div className="flex gap-2 mb-2">
                        <span className="bg-gray-700 text-gray-300 px-2 py-1 rounded text-xs">Afterhours</span>
                        <span className="bg-gray-700 text-gray-300 px-2 py-1 rounded text-xs">House</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="text-white font-medium mb-1">Fri, 23:00 — Griessmühle Pop-up</h4>
                      <div className="flex gap-2 mb-2">
                        <span className="bg-gray-700 text-gray-300 px-2 py-1 rounded text-xs">Industrial</span>
                        <span className="bg-gray-700 text-gray-300 px-2 py-1 rounded text-xs">Rave</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="text-white font-medium mb-1">Thu, 22:00 — Berghain Garden</h4>
                      <div className="flex gap-2 mb-2">
                        <span className="bg-gray-700 text-gray-300 px-2 py-1 rounded text-xs">House</span>
                        <span className="bg-gray-700 text-gray-300 px-2 py-1 rounded text-xs">Open air</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="text-white font-medium mb-1">Mon, 20:00 — About Blank</h4>
                      <div className="flex gap-2 mb-2">
                        <span className="bg-gray-700 text-gray-300 px-2 py-1 rounded text-xs">Live</span>
                        <span className="bg-gray-700 text-gray-300 px-2 py-1 rounded text-xs">Ambient</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>

        {/* Map Sidebar */}
        <aside className="w-80 bg-gray-950 border-l border-gray-800 p-6">
          <h3 className="text-white font-medium mb-4">Map</h3>
          <div className="bg-gray-800 rounded border border-gray-700 h-64 flex items-center justify-center">
            <span className="text-gray-500">Interactive map placeholder</span>
          </div>
        </aside>
      </div>
    </div>
  );
}
