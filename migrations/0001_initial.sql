-- Create enums
CREATE TYPE "user_role" AS ENUM('artist', 'admin');
CREATE TYPE "reaction_kind" AS ENUM('like', 'love', 'fire', 'bass');
CREATE TYPE "report_status" AS ENUM('pending', 'resolved', 'dismissed');
CREATE TYPE "entity_type" AS ENUM('post', 'comment', 'user');

-- Create users table
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"handle" varchar(50) NOT NULL,
	"email" varchar(255) NOT NULL,
	"role" "user_role" DEFAULT 'artist' NOT NULL,
	"verified" boolean DEFAULT false NOT NULL,
	"bio" text,
	"links" jsonb DEFAULT '[]'::jsonb,
	"genres" jsonb DEFAULT '[]'::jsonb,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "users_handle_unique" UNIQUE("handle"),
	CONSTRAINT "users_email_unique" UNIQUE("email")
);

-- Create posts table
CREATE TABLE "posts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"author_id" uuid NOT NULL,
	"body" text NOT NULL,
	"media_url" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "posts_author_id_users_id_fk" FOREIGN KEY ("author_id") REFERENCES "users"("id") ON DELETE cascade
);

-- Create comments table
CREATE TABLE "comments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"post_id" uuid NOT NULL,
	"author_id" uuid NOT NULL,
	"body" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "comments_post_id_posts_id_fk" FOREIGN KEY ("post_id") REFERENCES "posts"("id") ON DELETE cascade,
	CONSTRAINT "comments_author_id_users_id_fk" FOREIGN KEY ("author_id") REFERENCES "users"("id") ON DELETE cascade
);

-- Create reactions table
CREATE TABLE "reactions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"post_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"kind" "reaction_kind" NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "reactions_post_id_posts_id_fk" FOREIGN KEY ("post_id") REFERENCES "posts"("id") ON DELETE cascade,
	CONSTRAINT "reactions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE cascade
);

-- Create memes table
CREATE TABLE "memes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"owner_id" uuid NOT NULL,
	"image_url" text NOT NULL,
	"prompt" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "memes_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "users"("id") ON DELETE cascade
);

-- Create playlists table
CREATE TABLE "playlists" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" varchar(255) NOT NULL,
	"platform" varchar(50) DEFAULT 'spotify' NOT NULL,
	"url" text NOT NULL,
	"week_of" timestamp NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);

-- Create tracks table
CREATE TABLE "tracks" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"playlist_id" uuid NOT NULL,
	"title" varchar(255) NOT NULL,
	"artist" varchar(255) NOT NULL,
	"url" text,
	"position" integer NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "tracks_playlist_id_playlists_id_fk" FOREIGN KEY ("playlist_id") REFERENCES "playlists"("id") ON DELETE cascade
);

-- Create gigs table
CREATE TABLE "gigs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"artist_id" uuid NOT NULL,
	"title" varchar(255) NOT NULL,
	"venue" varchar(255) NOT NULL,
	"city" varchar(100) DEFAULT 'Bangalore' NOT NULL,
	"date" timestamp NOT NULL,
	"url" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "gigs_artist_id_users_id_fk" FOREIGN KEY ("artist_id") REFERENCES "users"("id") ON DELETE cascade
);

-- Create news_items table
CREATE TABLE "news_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"source" varchar(255) NOT NULL,
	"url" text NOT NULL,
	"title" varchar(500) NOT NULL,
	"summary" text,
	"published_at" timestamp NOT NULL,
	"tags" jsonb DEFAULT '[]'::jsonb,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "news_items_url_unique" UNIQUE("url")
);

-- Create reports table
CREATE TABLE "reports" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"entity_type" "entity_type" NOT NULL,
	"entity_id" uuid NOT NULL,
	"reporter_id" uuid NOT NULL,
	"reason" varchar(255) NOT NULL,
	"description" text,
	"status" "report_status" DEFAULT 'pending' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"resolved_at" timestamp,
	CONSTRAINT "reports_reporter_id_users_id_fk" FOREIGN KEY ("reporter_id") REFERENCES "users"("id") ON DELETE cascade
);

-- Create indexes for performance
CREATE INDEX "posts_author_id_idx" ON "posts" ("author_id");
CREATE INDEX "posts_created_at_idx" ON "posts" ("created_at");
CREATE INDEX "comments_post_id_idx" ON "comments" ("post_id");
CREATE INDEX "reactions_post_id_idx" ON "reactions" ("post_id");
CREATE INDEX "reactions_user_id_idx" ON "reactions" ("user_id");
CREATE INDEX "gigs_artist_id_idx" ON "gigs" ("artist_id");
CREATE INDEX "gigs_date_idx" ON "gigs" ("date");
CREATE INDEX "reports_entity_type_entity_id_idx" ON "reports" ("entity_type", "entity_id");
CREATE INDEX "reports_status_idx" ON "reports" ("status");

-- Insert seed data
INSERT INTO "users" ("id", "handle", "email", "role", "verified", "bio", "genres") VALUES
('550e8400-e29b-41d4-a716-446655440000', 'basslineBangalore', 'bassline@underground.com', 'artist', true, 'Underground techno producer from Bangalore. 128 BPM is life.', '["techno", "acid house"]'),
('550e8400-e29b-41d4-a716-446655440001', 'synthmistress', 'synth@underground.com', 'artist', true, 'Minimal techno artist exploring sonic landscapes.', '["minimal techno", "ambient techno"]'),
('550e8400-e29b-41d4-a716-446655440002', 'admin', 'admin@thecueroom.com', 'admin', true, 'Community moderator', '["all underground genres"]');

INSERT INTO "posts" ("id", "author_id", "body") VALUES
('650e8400-e29b-41d4-a716-446655440000', '550e8400-e29b-41d4-a716-446655440000', 'Just dropped a new 128 BPM beast at High Ultra Lounge last night. The crowd went absolutely mental during the acid breakdown. Bangalore''s underground scene is on fire! 🔥'),
('650e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440001', 'New track "Midnight Resonance" coming out on Underground Records next week. Been working on this minimal techno piece for months. Preview link in bio.'),
('650e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440000', 'The underground needs to stay underground. Keep the mainstream out of our sacred spaces.'),
('650e8400-e29b-41d4-a716-446655440003', '550e8400-e29b-41d4-a716-446655440001', 'Working on some new ambient techno textures. The beauty is in the spaces between the beats.'),
('650e8400-e29b-41d4-a716-446655440004', '550e8400-e29b-41d4-a716-446655440000', 'Shoutout to all the real heads keeping the scene alive. You know who you are.');

INSERT INTO "playlists" ("id", "title", "url", "week_of") VALUES
('750e8400-e29b-41d4-a716-446655440000', 'Underground Bangalore Dec''24', 'https://open.spotify.com/playlist/underground-bangalore-dec24', '2024-12-09 00:00:00'),
('750e8400-e29b-41d4-a716-446655440001', 'Minimal Monday Mix', 'https://open.spotify.com/playlist/minimal-monday-mix', '2024-12-02 00:00:00');

INSERT INTO "gigs" ("id", "artist_id", "title", "venue", "date") VALUES
('850e8400-e29b-41d4-a716-446655440000', '550e8400-e29b-41d4-a716-446655440000', 'Warehouse Sessions Vol. 12', 'High Ultra Lounge', '2024-12-15 22:00:00'),
('850e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440001', 'Minimal Techno Night', 'Underground Club', '2024-12-18 21:00:00'),
('850e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440000', 'Acid House Revival', 'Phoenix Marketcity', '2024-12-22 20:00:00'),
('850e8400-e29b-41d4-a716-446655440003', '550e8400-e29b-41d4-a716-446655440001', 'New Year Underground', 'Secret Location', '2024-12-31 23:00:00'),
('850e8400-e29b-41d4-a716-446655440004', '550e8400-e29b-41d4-a716-446655440000', 'Bassline Breakdown', 'Toit Brewpub', '2025-01-05 21:30:00');

INSERT INTO "news_items" ("id", "source", "url", "title", "summary", "published_at", "tags") VALUES
('950e8400-e29b-41d4-a716-446655440000', 'Underground India', 'https://underground-india.com/bangalore-licensing', 'Bangalore''s Underground Venues Face New Licensing Challenges', 'Local authorities implement stricter sound regulations affecting underground techno venues across the city''s electronic music scene.', '2024-12-10 08:00:00', '["bangalore", "venues", "regulation"]'),
('950e8400-e29b-41d4-a716-446655440001', 'Techno Times', 'https://techno-times.com/minimal-movement', 'The Minimal Techno Movement Gains Momentum in India', 'Exploring the rise of minimal techno in Indian underground circles and its impact on the local scene.', '2024-12-09 12:00:00', '["minimal techno", "india", "underground"]'),
('950e8400-e29b-41d4-a716-446655440002', 'Electronic Underground', 'https://electronic-underground.com/acid-revival', 'Acid House Revival Sweeps Through Bangalore Clubs', 'A new generation discovers the hypnotic sounds of acid house in Bangalore''s underground venues.', '2024-12-08 15:30:00', '["acid house", "bangalore", "revival"]'),
('950e8400-e29b-41d4-a716-446655440003', 'Bass Culture', 'https://bass-culture.com/dj-equipment', 'Essential DJ Equipment for Underground Venues', 'A comprehensive guide to setting up professional DJ equipment in underground and alternative venues.', '2024-12-07 10:00:00', '["dj equipment", "venues", "technical"]'),
('950e8400-e29b-41d4-a716-446655440004', 'Scene Report', 'https://scene-report.com/community-growth', 'Underground Communities: Building Authentic Music Scenes', 'How grassroots electronic music communities are fostering authentic underground culture.', '2024-12-06 14:00:00', '["community", "underground", "culture"]'),
('950e8400-e29b-41d4-a716-446655440005', 'Techno News', 'https://techno-news.com/artist-spotlight', 'Rising Artists in Bangalore''s Electronic Scene', 'Spotlight on emerging talent shaping the future of electronic music in Bangalore.', '2024-12-05 11:00:00', '["artists", "bangalore", "emerging"]');
