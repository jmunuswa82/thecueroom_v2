"use client";

import { Heart, MessageCircle, Share, Flag } from "lucide-react";
import { Button } from "@thecueroom/ui";
import { formatRelativeTime } from "@thecueroom/utils";
import { useState } from "react";

interface PostCardProps {
  post: {
    id: string;
    body: string;
    mediaUrl?: string;
    createdAt: string;
    author: {
      handle: string;
      avatar?: string;
    };
    _count?: {
      reactions: number;
      comments: number;
    };
  };
}

export default function PostCard({ post }: PostCardProps) {
  const [liked, setLiked] = useState(false);

  const handleLike = () => {
    setLiked(!liked);
    // TODO: Implement like functionality
  };

  return (
    <article className="bg-card border border-border rounded-lg p-6" data-testid={`post-${post.id}`}>
      <header className="flex items-center space-x-3 mb-4">
        <div className="h-10 w-10 rounded-full bg-secondary flex items-center justify-center">
          {post.author.avatar ? (
            <img
              src={post.author.avatar}
              alt={`${post.author.handle} avatar`}
              className="h-10 w-10 rounded-full object-cover"
            />
          ) : (
            <span className="text-sm font-medium">
              {post.author.handle.slice(0, 2).toUpperCase()}
            </span>
          )}
        </div>
        <div>
          <h3 className="font-medium" data-testid={`text-author-${post.id}`}>
            @{post.author.handle}
          </h3>
          <time className="text-sm text-muted-foreground" data-testid={`text-time-${post.id}`}>
            {formatRelativeTime(new Date(post.createdAt))}
          </time>
        </div>
      </header>

      <div className="mb-4">
        <p className="text-foreground mb-2" data-testid={`text-body-${post.id}`}>
          {post.body}
        </p>
        {post.mediaUrl && (
          <img
            src={post.mediaUrl}
            alt="Post media"
            className="w-full rounded-lg mt-3"
            data-testid={`img-media-${post.id}`}
          />
        )}
      </div>

      <footer className="flex items-center justify-between pt-4 border-t border-border">
        <div className="flex items-center space-x-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleLike}
            className={liked ? "text-primary" : "text-muted-foreground hover:text-primary"}
            data-testid={`button-like-${post.id}`}
          >
            <Heart className={`h-4 w-4 ${liked ? "fill-current" : ""}`} />
            <span>{post._count?.reactions || 0}</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-muted-foreground hover:text-foreground"
            data-testid={`button-comment-${post.id}`}
          >
            <MessageCircle className="h-4 w-4" />
            <span>{post._count?.comments || 0}</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-muted-foreground hover:text-foreground"
            data-testid={`button-share-${post.id}`}
          >
            <Share className="h-4 w-4" />
          </Button>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="text-muted-foreground hover:text-destructive"
          aria-label="Report post"
          data-testid={`button-report-${post.id}`}
        >
          <Flag className="h-4 w-4" />
        </Button>
      </footer>
    </article>
  );
}
