"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Palette,
  MessageSquare,
  Newspaper,
  MapPin,
  Music2,
  Settings,
  Circle
} from "lucide-react";

const navigation = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Cover Art", href: "/creative", icon: Palette },
  { name: "Memes", href: "/memes", icon: MessageSquare },
  { name: "News", href: "/news", icon: Newspaper },
  { name: "Gigs", href: "/gigs", icon: MapPin },
  { name: "Genres", href: "/genres", icon: Music2 },
  { name: "Settings", href: "/settings", icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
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
          {navigation.map((item) => {
            const isActive = pathname === item.href;
            return (
              <li key={item.name}>
                <Link
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors",
                    isActive
                      ? "bg-lime-400 text-black font-medium"
                      : "text-gray-300 hover:text-white hover:bg-gray-800"
                  )}
                >
                  <item.icon className="w-4 h-4" />
                  {item.name}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Bottom Status */}
      <div className="p-4 border-t border-gray-800">
        <div className="text-xs text-gray-500">
          Invite-only access active
        </div>
      </div>
    </aside>
  );
}