-- =============================================
-- Tables & Tops - Supabase Database Schema
-- =============================================

-- =============================================
-- 1. PROFILES TABLE
-- Stores user profile information
-- =============================================
CREATE TABLE IF NOT EXISTS profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist (for re-running the script)
DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON profiles;
DROP POLICY IF EXISTS "Users can insert their own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON profiles;
DROP POLICY IF EXISTS "Users can delete their own profile" ON profiles;

-- Policies for profiles table
CREATE POLICY "Public profiles are viewable by everyone" 
  ON profiles FOR SELECT 
  USING (true);

CREATE POLICY "Users can insert their own profile" 
  ON profiles FOR INSERT 
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update their own profile" 
  ON profiles FOR UPDATE 
  USING (auth.uid() = id);

CREATE POLICY "Users can delete their own profile" 
  ON profiles FOR DELETE 
  USING (auth.uid() = id);

-- Index for faster username lookups
CREATE INDEX IF NOT EXISTS profiles_username_idx ON profiles (username);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-update updated_at
DROP TRIGGER IF EXISTS update_profiles_updated_at ON profiles;
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();


-- =============================================
-- 2. STORAGE BUCKET FOR AVATARS
-- Run these in the SQL editor after creating 
-- the 'avatars' bucket in Storage dashboard
-- =============================================

-- Drop existing storage policies if they exist
DROP POLICY IF EXISTS "Users can upload their own avatar" ON storage.objects;
DROP POLICY IF EXISTS "Users can update their own avatar" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their own avatar" ON storage.objects;
DROP POLICY IF EXISTS "Public avatar access" ON storage.objects;

-- Allow authenticated users to upload their own avatar
CREATE POLICY "Users can upload their own avatar"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'avatars' 
    AND auth.role() = 'authenticated'
  );

-- Allow authenticated users to update their own avatar
CREATE POLICY "Users can update their own avatar"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'avatars' 
    AND auth.role() = 'authenticated'
  );

-- Allow authenticated users to delete their own avatar
CREATE POLICY "Users can delete their own avatar"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'avatars' 
    AND auth.role() = 'authenticated'
  );

-- Allow public read access to all avatars
CREATE POLICY "Public avatar access"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'avatars');


-- =============================================
-- 3. OPTIONAL: Function to handle new user signup
-- Automatically creates a profile entry
-- =============================================
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, username, first_name, last_name)
  VALUES (
    NEW.id,
    '', -- Empty username, user must complete profile
    '',
    ''
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create profile on signup (optional - remove if you want manual profile creation)
-- CREATE TRIGGER on_auth_user_created
--   AFTER INSERT ON auth.users
--   FOR EACH ROW EXECUTE FUNCTION handle_new_user();


-- =============================================
-- 4. CAMPAIGNS TABLE
-- Stores campaign information (created by GM/DM only)
-- =============================================
CREATE TABLE IF NOT EXISTS campaigns (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  game_system TEXT NOT NULL DEFAULT 'Tables & Tops', -- 'Tables & Tops', 'Dungeons & Dragons 5e', 'Pathfinder', 'Daggerheart'
  owner_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL, -- The GM/DM who created it
  invite_code TEXT UNIQUE, -- Unique code for players to join
  is_public BOOLEAN DEFAULT false, -- Whether campaign can be searched by name
  max_players INTEGER DEFAULT 6,
  ruleset JSONB DEFAULT '{
    "dnd5eVersion": "both",
    "advancementType": "milestone",
    "multiclassEnabled": true,
    "featsEnabled": true,
    "leveledSpellsScale": true,
    "encumbranceEnabled": false,
    "digitalDiceRoll": true,
    "hpType": "average",
    "ignoreCoinWeight": true
  }'::jsonb, -- Campaign ruleset settings
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE campaigns ENABLE ROW LEVEL SECURITY;

-- Index for faster lookups
CREATE INDEX IF NOT EXISTS campaigns_owner_idx ON campaigns (owner_id);
CREATE INDEX IF NOT EXISTS campaigns_name_idx ON campaigns (name);
CREATE INDEX IF NOT EXISTS campaigns_invite_code_idx ON campaigns (invite_code);

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Public campaigns are searchable" ON campaigns;
DROP POLICY IF EXISTS "Owners can view their own campaigns" ON campaigns;
DROP POLICY IF EXISTS "Authenticated users can create campaigns" ON campaigns;
DROP POLICY IF EXISTS "Owners can update their own campaigns" ON campaigns;
DROP POLICY IF EXISTS "Owners can delete their own campaigns" ON campaigns;

-- Policies for campaigns table
-- Anyone can view public campaigns (for search)
CREATE POLICY "Public campaigns are searchable" 
  ON campaigns FOR SELECT 
  USING (is_public = true);

-- Owners can view their own campaigns
CREATE POLICY "Owners can view their own campaigns" 
  ON campaigns FOR SELECT 
  USING (auth.uid() = owner_id);

-- Authenticated users can create campaigns (they become GM)
CREATE POLICY "Authenticated users can create campaigns" 
  ON campaigns FOR INSERT 
  WITH CHECK (auth.uid() = owner_id);

-- Only owners can update their campaigns
CREATE POLICY "Owners can update their own campaigns" 
  ON campaigns FOR UPDATE 
  USING (auth.uid() = owner_id);

-- Only owners can delete their campaigns
CREATE POLICY "Owners can delete their own campaigns" 
  ON campaigns FOR DELETE 
  USING (auth.uid() = owner_id);

-- Trigger to auto-update updated_at
DROP TRIGGER IF EXISTS update_campaigns_updated_at ON campaigns;
CREATE TRIGGER update_campaigns_updated_at
  BEFORE UPDATE ON campaigns
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Function to generate unique invite code
CREATE OR REPLACE FUNCTION generate_invite_code()
RETURNS TRIGGER AS $$
DECLARE
  new_code TEXT;
  code_exists BOOLEAN;
BEGIN
  LOOP
    -- Generate a random 8-character alphanumeric code
    new_code := upper(substring(md5(random()::text) from 1 for 8));
    -- Check if code already exists
    SELECT EXISTS(SELECT 1 FROM campaigns WHERE invite_code = new_code) INTO code_exists;
    EXIT WHEN NOT code_exists;
  END LOOP;
  NEW.invite_code := new_code;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-generate invite code on insert
DROP TRIGGER IF EXISTS generate_campaign_invite_code ON campaigns;
CREATE TRIGGER generate_campaign_invite_code
  BEFORE INSERT ON campaigns
  FOR EACH ROW
  WHEN (NEW.invite_code IS NULL)
  EXECUTE FUNCTION generate_invite_code();


-- =============================================
-- 5. CAMPAIGN PLAYERS TABLE (Junction table)
-- Links players to campaigns they've joined
-- =============================================
CREATE TABLE IF NOT EXISTS campaign_players (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  campaign_id UUID REFERENCES campaigns(id) ON DELETE CASCADE NOT NULL,
  player_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  character_id UUID, -- Will reference characters table when created
  role TEXT DEFAULT 'player', -- 'player', 'co-gm'
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(campaign_id, player_id) -- A player can only join a campaign once
);

-- Enable Row Level Security
ALTER TABLE campaign_players ENABLE ROW LEVEL SECURITY;

-- Index for faster lookups
CREATE INDEX IF NOT EXISTS campaign_players_campaign_idx ON campaign_players (campaign_id);
CREATE INDEX IF NOT EXISTS campaign_players_player_idx ON campaign_players (player_id);

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Players can view members of their campaigns" ON campaign_players;
DROP POLICY IF EXISTS "Players can join campaigns" ON campaign_players;
DROP POLICY IF EXISTS "Players can leave or GMs can remove" ON campaign_players;
DROP POLICY IF EXISTS "GMs can update player roles" ON campaign_players;

-- Players can view campaign memberships for campaigns they're in
CREATE POLICY "Players can view members of their campaigns" 
  ON campaign_players FOR SELECT 
  USING (
    player_id = auth.uid() 
    OR campaign_id IN (SELECT id FROM campaigns WHERE owner_id = auth.uid())
    OR campaign_id IN (SELECT campaign_id FROM campaign_players WHERE player_id = auth.uid())
  );

-- Players can join campaigns (insert themselves)
CREATE POLICY "Players can join campaigns" 
  ON campaign_players FOR INSERT 
  WITH CHECK (auth.uid() = player_id);

-- Players can leave campaigns (delete themselves) or GMs can remove players
CREATE POLICY "Players can leave or GMs can remove" 
  ON campaign_players FOR DELETE 
  USING (
    player_id = auth.uid() 
    OR campaign_id IN (SELECT id FROM campaigns WHERE owner_id = auth.uid())
  );

-- GMs can update player roles
CREATE POLICY "GMs can update player roles" 
  ON campaign_players FOR UPDATE 
  USING (campaign_id IN (SELECT id FROM campaigns WHERE owner_id = auth.uid()));


-- =============================================
-- 6. CAMPAIGN SESSIONS TABLE
-- Stores session information with maps linked
-- =============================================
CREATE TABLE IF NOT EXISTS campaign_sessions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  campaign_id UUID REFERENCES campaigns(id) ON DELETE CASCADE NOT NULL,
  session_number INTEGER NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  scheduled_date TIMESTAMP WITH TIME ZONE,
  status TEXT DEFAULT 'planned', -- 'planned', 'in-progress', 'completed', 'cancelled'
  notes TEXT, -- GM notes for the session
  player_notes TEXT, -- Notes visible to players
  maps JSONB DEFAULT '[]'::jsonb, -- Array of map objects: [{id, name, url, is_active, grid_size, tokens: [...]}]
  encounters JSONB DEFAULT '[]'::jsonb, -- Array of encounter data
  loot JSONB DEFAULT '[]'::jsonb, -- Items/rewards from the session
  recap TEXT, -- Session recap/summary
  duration_minutes INTEGER, -- How long the session lasted
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE campaign_sessions ENABLE ROW LEVEL SECURITY;

-- Index for faster lookups
CREATE INDEX IF NOT EXISTS campaign_sessions_campaign_idx ON campaign_sessions (campaign_id);
CREATE INDEX IF NOT EXISTS campaign_sessions_scheduled_idx ON campaign_sessions (scheduled_date);

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Campaign members can view sessions" ON campaign_sessions;
DROP POLICY IF EXISTS "GMs can create sessions" ON campaign_sessions;
DROP POLICY IF EXISTS "GMs can update sessions" ON campaign_sessions;
DROP POLICY IF EXISTS "GMs can delete sessions" ON campaign_sessions;

-- Campaign members can view sessions
CREATE POLICY "Campaign members can view sessions" 
  ON campaign_sessions FOR SELECT 
  USING (
    campaign_id IN (SELECT id FROM campaigns WHERE owner_id = auth.uid())
    OR campaign_id IN (SELECT campaign_id FROM campaign_players WHERE player_id = auth.uid())
  );

-- Only GMs can create sessions
CREATE POLICY "GMs can create sessions" 
  ON campaign_sessions FOR INSERT 
  WITH CHECK (campaign_id IN (SELECT id FROM campaigns WHERE owner_id = auth.uid()));

-- Only GMs can update sessions
CREATE POLICY "GMs can update sessions" 
  ON campaign_sessions FOR UPDATE 
  USING (campaign_id IN (SELECT id FROM campaigns WHERE owner_id = auth.uid()));

-- Only GMs can delete sessions
CREATE POLICY "GMs can delete sessions" 
  ON campaign_sessions FOR DELETE 
  USING (campaign_id IN (SELECT id FROM campaigns WHERE owner_id = auth.uid()));

-- Trigger to auto-update updated_at
DROP TRIGGER IF EXISTS update_campaign_sessions_updated_at ON campaign_sessions;
CREATE TRIGGER update_campaign_sessions_updated_at
  BEFORE UPDATE ON campaign_sessions
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();


-- =============================================
-- 7. CAMPAIGN MAPS TABLE (Optional standalone)
-- For reusable maps across sessions
-- =============================================
CREATE TABLE IF NOT EXISTS campaign_maps (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  campaign_id UUID REFERENCES campaigns(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  image_url TEXT NOT NULL,
  grid_enabled BOOLEAN DEFAULT true,
  grid_size INTEGER DEFAULT 50, -- pixels per grid square
  width INTEGER, -- map width in pixels
  height INTEGER, -- map height in pixels
  tags TEXT[], -- ['dungeon', 'forest', 'tavern', etc.]
  metadata JSONB DEFAULT '{}'::jsonb, -- Additional map settings
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE campaign_maps ENABLE ROW LEVEL SECURITY;

-- Index for faster lookups
CREATE INDEX IF NOT EXISTS campaign_maps_campaign_idx ON campaign_maps (campaign_id);

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Campaign members can view maps" ON campaign_maps;
DROP POLICY IF EXISTS "GMs can create maps" ON campaign_maps;
DROP POLICY IF EXISTS "GMs can update maps" ON campaign_maps;
DROP POLICY IF EXISTS "GMs can delete maps" ON campaign_maps;

-- Campaign members can view maps
CREATE POLICY "Campaign members can view maps" 
  ON campaign_maps FOR SELECT 
  USING (
    campaign_id IN (SELECT id FROM campaigns WHERE owner_id = auth.uid())
    OR campaign_id IN (SELECT campaign_id FROM campaign_players WHERE player_id = auth.uid())
  );

-- Only GMs can create/update/delete maps
CREATE POLICY "GMs can create maps" 
  ON campaign_maps FOR INSERT 
  WITH CHECK (campaign_id IN (SELECT id FROM campaigns WHERE owner_id = auth.uid()));

CREATE POLICY "GMs can update maps" 
  ON campaign_maps FOR UPDATE 
  USING (campaign_id IN (SELECT id FROM campaigns WHERE owner_id = auth.uid()));

CREATE POLICY "GMs can delete maps" 
  ON campaign_maps FOR DELETE 
  USING (campaign_id IN (SELECT id FROM campaigns WHERE owner_id = auth.uid()));

-- Trigger to auto-update updated_at
DROP TRIGGER IF EXISTS update_campaign_maps_updated_at ON campaign_maps;
CREATE TRIGGER update_campaign_maps_updated_at
  BEFORE UPDATE ON campaign_maps
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();


-- =============================================
-- HELPER FUNCTIONS
-- =============================================

-- Function to search public campaigns by name
CREATE OR REPLACE FUNCTION search_campaigns(search_term TEXT)
RETURNS TABLE (
  id UUID,
  name TEXT,
  description TEXT,
  image_url TEXT,
  game_system TEXT,
  owner_id UUID,
  owner_username TEXT,
  player_count BIGINT,
  max_players INTEGER
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    c.id,
    c.name,
    c.description,
    c.image_url,
    c.game_system,
    c.owner_id,
    p.username as owner_username,
    (SELECT COUNT(*) FROM campaign_players cp WHERE cp.campaign_id = c.id) as player_count,
    c.max_players
  FROM campaigns c
  LEFT JOIN profiles p ON c.owner_id = p.id
  WHERE c.is_public = true 
    AND c.name ILIKE '%' || search_term || '%'
  ORDER BY c.name;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to join a campaign by invite code
CREATE OR REPLACE FUNCTION join_campaign_by_code(code TEXT)
RETURNS JSON AS $$
DECLARE
  campaign_record RECORD;
  player_count INTEGER;
  result JSON;
BEGIN
  -- Find the campaign
  SELECT * INTO campaign_record FROM campaigns WHERE invite_code = upper(code);
  
  IF NOT FOUND THEN
    RETURN json_build_object('success', false, 'error', 'Invalid invite code');
  END IF;
  
  -- Check if already a member
  IF EXISTS (SELECT 1 FROM campaign_players WHERE campaign_id = campaign_record.id AND player_id = auth.uid()) THEN
    RETURN json_build_object('success', false, 'error', 'You are already a member of this campaign');
  END IF;
  
  -- Check if campaign is full
  SELECT COUNT(*) INTO player_count FROM campaign_players WHERE campaign_id = campaign_record.id;
  IF player_count >= campaign_record.max_players THEN
    RETURN json_build_object('success', false, 'error', 'Campaign is full');
  END IF;
  
  -- Check if user is the owner (GMs don't need to join their own campaign)
  IF campaign_record.owner_id = auth.uid() THEN
    RETURN json_build_object('success', false, 'error', 'You are the Game Master of this campaign');
  END IF;
  
  -- Join the campaign
  INSERT INTO campaign_players (campaign_id, player_id) VALUES (campaign_record.id, auth.uid());
  
  RETURN json_build_object(
    'success', true, 
    'campaign_id', campaign_record.id,
    'campaign_name', campaign_record.name
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- =============================================
-- STORAGE POLICIES FOR CAMPAIGN IMAGES
-- Run after creating 'campaigns' folder in 'images' bucket
-- =============================================

-- Drop existing storage policies for campaign images if they exist
DROP POLICY IF EXISTS "Users can upload campaign images" ON storage.objects;
DROP POLICY IF EXISTS "Users can update campaign images" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete campaign images" ON storage.objects;
DROP POLICY IF EXISTS "Public images access" ON storage.objects;

-- Allow authenticated users to upload campaign images
CREATE POLICY "Users can upload campaign images"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'images' 
    AND (storage.foldername(name))[1] = 'campaigns'
    AND auth.role() = 'authenticated'
  );

-- Allow authenticated users to update campaign images
CREATE POLICY "Users can update campaign images"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'images' 
    AND (storage.foldername(name))[1] = 'campaigns'
    AND auth.role() = 'authenticated'
  );

-- Allow authenticated users to delete campaign images
CREATE POLICY "Users can delete campaign images"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'images' 
    AND (storage.foldername(name))[1] = 'campaigns'
    AND auth.role() = 'authenticated'
  );

-- Allow PUBLIC read access to all images (campaigns, maps, etc.)
CREATE POLICY "Public images access"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'images');


-- =============================================
-- SETUP INSTRUCTIONS:
-- =============================================
-- 1. Go to Supabase Dashboard > SQL Editor
-- 2. Copy and paste this entire file
-- 3. Click "Run" to execute
-- 4. Go to Storage > Create new bucket named "avatars"
-- 5. Make the "avatars" bucket PUBLIC
-- 6. Go to Storage > Create new bucket named "images" (if not exists)
-- 7. Make the "images" bucket PUBLIC  
-- 8. In Storage 'images' bucket, create folders:
--    - campaigns/
--    - maps/
-- =============================================

-- =============================================
-- MIGRATION: Add ruleset column if it doesn't exist
-- This migration MUST be run if you have an existing
-- campaigns table without the ruleset column!
-- =============================================
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'campaigns' AND column_name = 'ruleset'
  ) THEN
    ALTER TABLE campaigns ADD COLUMN ruleset JSONB DEFAULT '{
      "dnd5eVersion": "both",
      "advancementType": "milestone",
      "multiclassEnabled": true,
      "featsEnabled": true,
      "leveledSpellsScale": true,
      "encumbranceEnabled": false,
      "digitalDiceRoll": true,
      "hpType": "average",
      "ignoreCoinWeight": true
    }'::jsonb;
    RAISE NOTICE 'Added ruleset column to campaigns table';
  ELSE
    RAISE NOTICE 'ruleset column already exists';
  END IF;
END $$;


-- =============================================
-- STANDALONE MAPS TABLE
-- Maps not tied to a specific campaign
-- =============================================
CREATE TABLE IF NOT EXISTS maps (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  owner_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('city', 'town', 'wilderness', 'cave', 'dungeon', 'building')),
  description TEXT,
  image_url TEXT, -- Preview/thumbnail image
  map_data JSONB DEFAULT '{}'::jsonb, -- Stores grid, terrain, lights, tokens, etc.
  grid_type TEXT DEFAULT 'hexagons' CHECK (grid_type IN ('none', 'squares', 'hexagons')),
  grid_scale INTEGER DEFAULT 50,
  feet_per_cell INTEGER DEFAULT 5,
  width INTEGER,
  height INTEGER,
  is_public BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE maps ENABLE ROW LEVEL SECURITY;

-- Index for faster lookups
CREATE INDEX IF NOT EXISTS maps_owner_idx ON maps (owner_id);
CREATE INDEX IF NOT EXISTS maps_type_idx ON maps (type);

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view their own maps" ON maps;
DROP POLICY IF EXISTS "Users can view public maps" ON maps;
DROP POLICY IF EXISTS "Users can create their own maps" ON maps;
DROP POLICY IF EXISTS "Users can update their own maps" ON maps;
DROP POLICY IF EXISTS "Users can delete their own maps" ON maps;

-- Users can view their own maps
CREATE POLICY "Users can view their own maps" 
  ON maps FOR SELECT 
  USING (owner_id = auth.uid());

-- Users can view public maps
CREATE POLICY "Users can view public maps" 
  ON maps FOR SELECT 
  USING (is_public = true);

-- Users can create their own maps
CREATE POLICY "Users can create their own maps" 
  ON maps FOR INSERT 
  WITH CHECK (owner_id = auth.uid());

-- Users can update their own maps
CREATE POLICY "Users can update their own maps" 
  ON maps FOR UPDATE 
  USING (owner_id = auth.uid());

-- Users can delete their own maps
CREATE POLICY "Users can delete their own maps" 
  ON maps FOR DELETE 
  USING (owner_id = auth.uid());

-- Trigger to auto-update updated_at
DROP TRIGGER IF EXISTS update_maps_updated_at ON maps;
CREATE TRIGGER update_maps_updated_at
  BEFORE UPDATE ON maps
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
