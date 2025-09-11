"use client";

import { Button } from "@thecueroom/ui";

export default function Hero() {
  return (
    <section className="relative py-20 px-4 overflow-hidden" id="hero">
      <div className="absolute inset-0 bg-gradient-to-br from-background via-background to-secondary/20" />
      <div className="relative container mx-auto text-center">
        <h1 className="text-4xl md:text-6xl font-bold mb-6">
          Underground{" "}
          <span className="text-primary">Techno/House</span>
          <br />
          Community
        </h1>
        <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
          Closed artist collective based in Bangalore. Curated content, strict moderation, zero mainstream bullshit.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button size="lg" data-testid="button-request-access">
            Request Access
          </Button>
          <Button variant="outline" size="lg" data-testid="button-explore-feed">
            Explore Feed
          </Button>
        </div>
      </div>
    </section>
  );
}
