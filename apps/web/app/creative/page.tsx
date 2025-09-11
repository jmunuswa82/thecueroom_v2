
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import { Button } from "@thecueroom/ui";

export default function CreativePage() {
  return (
    <div className="min-h-screen bg-gray-900 flex">
      <Sidebar />
      
      <div className="flex-1 flex flex-col">
        <Header />
        
        <main className="flex-1 p-6">
          <div className="max-w-4xl">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-2xl font-bold text-white mb-2">Cover Art Studio</h1>
                <p className="text-gray-400">Describe your vibe and get 3x square covers and a wide banner. Export as PNG/JPG.</p>
              </div>
              <div className="text-xs text-gray-500">AI-powered</div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Left Panel - Controls */}
              <div className="space-y-6">
                {/* Style Presets */}
                <div>
                  <h3 className="text-white font-medium mb-4">Style presets</h3>
                  <div className="flex gap-2">
                    <Button className="bg-lime-400 text-black hover:bg-lime-500">Brutalist</Button>
                    <Button variant="outline" className="border-gray-700 text-gray-300 hover:bg-gray-800">Acid</Button>
                    <Button variant="outline" className="border-gray-700 text-gray-300 hover:bg-gray-800">Industrial</Button>
                    <Button variant="outline" className="border-gray-700 text-gray-300 hover:bg-gray-800">Minimal</Button>
                    <Button variant="outline" className="border-gray-700 text-gray-300 hover:bg-gray-800">Deep</Button>
                  </div>
                </div>

                {/* Prompt */}
                <div>
                  <h3 className="text-white font-medium mb-2">Prompt</h3>
                  <textarea
                    className="w-full h-32 bg-gray-800 border border-gray-700 rounded-md p-3 text-white placeholder-gray-400 resize-none focus:outline-none focus:ring-2 focus:ring-lime-500"
                    placeholder="high contrast, monochrome, glitch typography, concrete textures, neon lime accent"
                    defaultValue="high contrast, monochrome, glitch typography, concrete textures, neon lime accent"
                  />
                </div>

                {/* Form Fields */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-white text-sm font-medium mb-2">Artist</label>
                    <input
                      type="text"
                      placeholder="Your alias"
                      className="w-full bg-gray-800 border border-gray-700 rounded-md px-3 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-lime-500"
                    />
                  </div>
                  <div>
                    <label className="block text-white text-sm font-medium mb-2">Track/EP title</label>
                    <input
                      type="text"
                      placeholder="Untitled 303"
                      className="w-full bg-gray-800 border border-gray-700 rounded-md px-3 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-lime-500"
                    />
                  </div>
                  <div>
                    <label className="block text-white text-sm font-medium mb-2">Primary color</label>
                    <input
                      type="text"
                      placeholder="Lime"
                      className="w-full bg-gray-800 border border-gray-700 rounded-md px-3 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-lime-500"
                    />
                  </div>
                  <div>
                    <label className="block text-white text-sm font-medium mb-2">Explicit label</label>
                    <input
                      type="text"
                      placeholder="None"
                      className="w-full bg-gray-800 border border-gray-700 rounded-md px-3 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-lime-500"
                    />
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3">
                  <Button className="bg-lime-400 text-black hover:bg-lime-500">Generate</Button>
                  <Button variant="outline" className="border-gray-700 text-gray-300 hover:bg-gray-800">Randomize</Button>
                </div>
              </div>

              {/* Right Panel - Preview */}
              <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-white font-medium">Preview</h3>
                  <div className="flex gap-2">
                    <Button size="sm" className="bg-lime-400 text-black hover:bg-lime-500">Export selected</Button>
                    <Button variant="outline" size="sm" className="border-gray-700 text-gray-300 hover:bg-gray-700">Save to library</Button>
                  </div>
                </div>

                <div className="bg-gray-900 rounded border border-gray-700 h-64 flex items-center justify-center">
                  <span className="text-gray-500">Preview will appear here</span>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
