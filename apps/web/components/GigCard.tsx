import { Calendar, MapPin, ExternalLink, User } from "lucide-react";
import { Button } from "@thecueroom/ui";
import { formatDate, formatDateTime } from "@thecueroom/utils";

interface GigCardProps {
  gig: {
    id: string;
    title: string;
    venue: string;
    city: string;
    date: string;
    url?: string;
    artist: {
      id: string;
      handle: string;
    };
  };
}

export default function GigCard({ gig }: GigCardProps) {
  const gigDate = new Date(gig.date);
  const isUpcoming = gigDate > new Date();

  return (
    <article
      className={`bg-card border rounded-lg p-6 transition-colors hover:border-primary/50 ${
        isUpcoming ? "border-border" : "border-muted opacity-75"
      }`}
      data-testid={`gig-${gig.id}`}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-2">
            <h3 className="text-lg font-semibold" data-testid={`text-gig-title-${gig.id}`}>
              {gig.title}
            </h3>
            {!isUpcoming && (
              <span className="text-xs px-2 py-1 bg-muted text-muted-foreground rounded">
                Past Event
              </span>
            )}
          </div>

          <div className="space-y-2 text-sm text-muted-foreground">
            <div className="flex items-center space-x-2">
              <MapPin className="h-4 w-4" />
              <span data-testid={`text-gig-venue-${gig.id}`}>
                {gig.venue}, {gig.city}
              </span>
            </div>

            <div className="flex items-center space-x-2">
              <Calendar className="h-4 w-4" />
              <time data-testid={`text-gig-date-${gig.id}`}>
                {formatDateTime(gigDate)}
              </time>
            </div>

            <div className="flex items-center space-x-2">
              <User className="h-4 w-4" />
              <span data-testid={`text-gig-artist-${gig.id}`}>
                @{gig.artist.handle}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center space-y-2 ml-4">
          <div className="w-16 h-16 bg-primary/20 rounded-lg flex flex-col items-center justify-center text-primary">
            <span className="text-lg font-bold">
              {gigDate.getDate()}
            </span>
            <span className="text-xs uppercase">
              {gigDate.toLocaleString('default', { month: 'short' })}
            </span>
          </div>

          {gig.url && (
            <Button
              variant="outline"
              size="sm"
              asChild
              data-testid={`button-gig-link-${gig.id}`}
            >
              <a
                href={gig.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`More info about ${gig.title}`}
              >
                <ExternalLink className="h-4 w-4" />
              </a>
            </Button>
          )}
        </div>
      </div>

      {isUpcoming && (
        <div className="pt-4 border-t border-border">
          <div className="flex items-center justify-between">
            <span className="text-xs text-primary font-medium">
              Upcoming Event
            </span>
            <Button
              variant="ghost"
              size="sm"
              className="text-xs"
              data-testid={`button-artist-profile-${gig.id}`}
            >
              View Artist Profile →
            </Button>
          </div>
        </div>
      )}
    </article>
  );
}
