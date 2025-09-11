
"use client";

import { Button } from "@thecueroom/ui";
import { Search, Settings, User } from "lucide-react";

export default function Header() {
  return (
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
            >
              Sign out
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
