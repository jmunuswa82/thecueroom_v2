"use client";

import Link from "next/link";
import { Bell, User } from "lucide-react";
import { Button } from "@thecueroom/ui";

export default function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <div className="flex items-center space-x-4">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 1000 1000"
              aria-label="thecueRoom logo with anchored blink"
              role="img"
              className="h-8 w-auto fill-primary"
            >
              <g transform="translate(150, 150) scale(0.8)">
                <path d="M0 0 C6.96680886 6.58190229 11.20844039 13.65367903 11.55859375 23.37890625 C11.30936167 32.83888919 7.46815214 40.08780125 1.12109375 47.00390625 C-5.94764579 53.3672115 -12.89475479 56.69746301 -22.51953125 56.41015625 C-34.08188846 55.0119177 -44.36926826 49.46378088 -54.56640625 44.19433594 C-87.12810684 27.43221051 -120.73014096 18.37179144 -156.87890625 13.00390625" />
                <path d="M0 0 C6.74416465 5.70826096 8.54398583 10.38230184 9.31640625 19.12890625 C9.4504755 22.44035359 9.45584523 25.74710991 9.45011902 29.06095886" transform="translate(534.68359375,292.87109375)" fill="#D1E231" />
                <g transform="translate(696.4375,390.4375)">
                  <path
                    id="blinkPath"
                    d="M0 0 C8.13079618 8.13079618 7.81655899 18.7192856 7.83355713 29.61096191 C7.82966977 31.18335012 7.82557351 32.75573782 7.82128906 34.328125"
                    fill="#D1E231"
                  />
                </g>
              </g>
            </svg>
            <span className="font-mono text-xl font-medium">thecueRoom</span>
          </div>

          {/* Navigation */}
          <nav className="hidden md:flex items-center space-x-6" role="navigation" aria-label="Main navigation">
            <Link href="/feed" className="text-sm font-medium transition-colors hover:text-primary">
              Feed
            </Link>
            <Link href="/creative" className="text-sm font-medium transition-colors hover:text-primary">
              Creative
            </Link>
            <Link href="/gigs" className="text-sm font-medium transition-colors hover:text-primary">
              Gigs
            </Link>
            <Link href="/playlists" className="text-sm font-medium transition-colors hover:text-primary">
              Playlists
            </Link>
            <Link href="/admin" className="text-sm font-medium transition-colors hover:text-destructive">
              Admin
            </Link>
          </nav>

          {/* User Menu */}
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="icon" aria-label="Notifications" data-testid="button-notifications">
              <Bell className="h-4 w-4" />
              <span className="absolute -top-1 -right-1 h-2 w-2 bg-primary rounded-full" />
            </Button>
            <Button variant="ghost" size="icon" aria-label="Profile" data-testid="button-profile">
              <User className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
