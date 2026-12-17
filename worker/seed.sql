-- ArtHive Seed Data (Safe idempotent inserts)
INSERT OR IGNORE INTO users (id, handle, name, email, password_hash, salt, discipline, location, bio, avatar_url, signature_note, created_at) VALUES
(
  'usr-clara',
  'clara-vance',
  'Clara Vance',
  'demo@arthive.art',
  '82e3951cba709828165bb60d4a185b923eb69eb0847d815ac4f767229dc2e6f9',
  '29e99f74160064600a7a6fa580da3aa8',
  'Poet & Visual Diarist',
  'Marseille, France',
  'Writing salt-worn lyric poetry and studio essays along limestone coves. Obsessed with memory, morning light, and the pause before a sentence turns.',
  '/art/author-clara.jpg',
  'Words connect us',
  '2026-10-12T09:00:00.000Z'
),
(
  'usr-mateo',
  'mateo-solis',
  'Mateo Solis',
  'mateo@arthive.art',
  'cf56713b42724754390edd4c7006b6b0c5d9ba196f39f6ca141a25e7780e89bc',
  'e21b867a0441959f58f0f743e12fe8c6',
  'Playwright & Dramaturg',
  'Lisbon, Portugal',
  'Former stage carpenter turned intimate two-hander playwright. Interested in what people leave unsaid while standing under ghost lights after curtain call.',
  '/art/author-mateo.svg',
  'Listen to the pause',
  '2026-10-15T11:30:00.000Z'
),
(
  'usr-amara',
  'amara-okafor',
  'Amara Okafor',
  'amara@arthive.art',
  'f04539bee9a5a7d2073adb81310f67555981988e8f714b5b4e8d9478f5e9efe1',
  '83ee68461f6b92d428e22c8fa66e091d',
  'Short Fiction & Epistolary Prose',
  'Edinburgh, Scotland',
  'Collector of unsent letters, winter tram rides, and slow domestic mysteries where small objects carry the weight of a whole decade.',
  '/art/author-amara.jpg',
  'Kept between ink and paper',
  '2026-10-18T14:20:00.000Z'
),
(
  'usr-sora',
  'sora-takahashi',
  'Sora Takahashi',
  'sora@arthive.art',
  '66247c870e762045d62d616f2118cb552be208c290f937d2f70423865d888974',,
  'b1eedc66a79b0d9f5a9d9152e3e58431',
  'Visual Essayist & Painter',
  'Kyoto, Japan',
  'Exploring the quiet grammar of clay, wet plaster, botanical ink, and rooms that hold afternoon light long after guests have gone home.',
  '/art/author-sora.jpg',
  'Stillness is a verb',
  '2026-10-21T08:15:00.000Z'
);

-- Works (8 original complete literary & visual works)
INSERT OR IGNORE INTO works (id, slug, author_id, title, subtitle, genre, medium, excerpt, content, cover_url, tags_json, read_minutes, status, featured, applause_count, views_count, created_at, updated_at) VALUES
(
  'wrk-coastal',
  'coastal-memory',
  'usr-clara',
  'Coastal Memory',
  'Lyric sequence in four tides',
  'Poetry',
  'Verse & Oil Study',
  'White chalk holds the heat of noon long after the fishing boats tuck behind the headland.',
  'I. Low Tide at Cassis

White chalk holds the heat of noon
long after the wooden skiffs tuck behind the cape.
You left your linen coat folded on the seawall
as if weight alone could anchor an afternoon.

The water does not hurry back;
it measures every barnacle, every salt-bleached rung
descending into green translucence
where our ankles forgot the chill of April.

II. What the Sandstone Remembers

Even stillness has a grain.
Press your palm to the cliff face before dusk:
a thousand summers of wind and rosemary
sleeping inside a single amber ridge.

We spoke in half-finished gestures,
letting the harbor bells finish what we started,
until only the gulls remained to witness
two shadows lengthening across the pier.

III. Turning North

Carry nothing heavier than an unsealed letter
and a sprig of silver thyme in your pocket.
Tomorrow the ferry crosses at seven;
tonight the cove belongs to quiet ink.',
  '/art/cover-coastal-memory.jpg',
  '["poetry","coast","memory","lyric"]',
  3,
  'published',
  1,
  48,
  312,
  '2026-11-04T09:15:00.000Z',
  '2026-11-04T09:15:00.000Z'
),
(
  'wrk-presence',
  'quiet-presence',
  'usr-amara',
  'Quiet Presence',
  'Notes on the rooms where we wait',
  'Short Fiction',
  'Chamber Fiction',
  'She stood at the tall casement watching dust turn gold above the sewing table before opening the telegram.',
  'The studio always smelled faintly of linseed and dried chamomile between three and four in the afternoon. Nadia knew the hour without consulting the brass clock on the mantel; the rectangle of sunlight crept across the pine floorboards until it touched the hem of her linen skirt.

On the drafting table lay three envelopes from Lisbon, all opened with the careful paper knife her grandfather had carved from olive wood, and one smaller cream card that had arrived by hand that morning.

> "Some departures do not ask for farewells; they simply leave a window cracked so the light can change."

She did not sit down to read it twice. Instead she lifted the earthenware kettle, waited for the gentle murmur before the boil, and poured hot water over silver-needle tea. Outside, a tram bell chimed two streets below, softened by wet chestnut leaves.

By the time she returned to the window, the harbor mist had lifted enough to show the pale hulls of visiting schooners. For the first time in six winters, the quiet inside the room felt less like an absence and more like an open page waiting for a steadier hand.',
  '/art/cover-quiet-presence.jpg',
  '["fiction","interiority","sunlight","letters"]',
  4,
  'published',
  1,
  61,
  428,
  '2026-11-09T14:00:00.000Z',
  '2026-11-09T14:00:00.000Z'
),
(
  'wrk-shifting',
  'shifting-light',
  'usr-sora',
  'Shifting Light',
  'Field notes from the autumn terraces',
  'Essay',
  'Visual Essay',
  'In late October the hills lose their sharp borders; ochre, sage, and limewash meet like watercolor bleeding into damp cotton.',
  'At four thousand feet above the river bend, weather arrives before you hear it. First the wind flattens the tall sedge grass along the stone terraces; twenty seconds later a band of pale cloud slips across the valley floor and rewrites every color in sight.

When painters speak of tonal patience, they rarely mean waiting for spectacle. More often they mean noticing how five minutes of cloud cover turns wet slate from cool indigo to muted pewter, or how a dry walnut leaf against raw plaster suddenly carries the warmth of a lantern.

> "To pay attention is to refuse the tyranny of the first glance."

In my notebook I keep two columns: one for pigments mixed on the wooden palette, and another for the fleeting sentences people murmur when they think nobody is writing them down. Strangely, they belong to the same grammar—both depend on knowing when to stop adding strokes and let the paper breathe.',
  '/art/cover-shifting-light.jpg',
  '["essay","landscape","light","craft"]',
  4,
  'published',
  1,
  54,
  389,
  '2026-11-12T16:40:00.000Z',
  '2026-11-12T16:40:00.000Z'
),
(
  'wrk-amber-stage',
  'the-amber-ghost-light',
  'usr-mateo',
  'The Amber Ghost Light',
  'One-act play for two voices after closing night',
  'Play',
  'Chamber Drama',
  'An empty proscenium stage after midnight. Only the single brass lamp downstage center remains lit.',
  '[Setting: A historic wooden stage long after the audience has left. Stacked flats lean in the wings. Downstage center stands a single bare bulb on a weighted brass stand, casting a wide pool of amber across the scuffed oak boards.]

[ELENA sits on the edge of a painted wooden trunk, rubbing rosin dust from her wrists. TOMAS enters from stage left carrying two paper cups of espresso and a folded prompt script.]

TOMAS: The house manager locked the street doors. Told me we had fifteen minutes before the night alarm arms.

ELENA: Fifteen minutes is generous. Most ghosts only ask for three.

TOMAS: [setting one cup beside her] You stayed through the curtain notes without saying a word. That usually means you hated the third scene.

ELENA: I did not hate it. I finally heard it. There is a difference between watching your own lines succeed and hearing someone breathe inside them.

TOMAS: Wait—the pause before the harbor confession?

ELENA: [smiling faintly] You cut two sentences during preview and left five seconds of oak floorboards creaking. That silence carried the whole second half of the play.

[He sits beside her on the trunk. For a beat, neither speaks. Far up in the fly gallery, a pulley rope ticks softly against timber.]

TOMAS: Will you keep the cut for the print edition?

ELENA: Only if we print the silence wide enough for a reader to hear the boards creak too.',
  '/art/cover-amber-stage.jpg',
  '["play","theatre","dialogue","one-act"]',
  4,
  'published',
  0,
  43,
  275,
  '2026-11-16T21:10:00.000Z',
  '2026-11-16T21:10:00.000Z'
),
(
  'wrk-rain-letters',
  'letters-written-in-rain',
  'usr-amara',
  'Letters Written in Rain',
  'Three unsent dispatches from the north train',
  'Short Fiction',
  'Epistolary Fiction',
  'We tie our parcels with butcher twine not to hide what is inside, only to give the hands a small ceremony before reading.',
  'First Envelope — 14th November

Dear Henri, by the time the sleeper train crosses the viaduct you will already be in Lyon unpacking crates of porcelain cups. I meant to tuck this note beneath your leather sketchbook, then thought better of turning an ordinary departure into theater. Keep the brass fountain pen; it writes more cleanly in damp weather than mine ever did.

Second Envelope — 19th November

Rain has been leaning against the conservatory glass since Tuesday. Mrs. Alvarez brought upstairs a bundle of eucalyptus leaves tied with kitchen string, and for an hour the whole landing smelled like an apothecary. I finished revising the third chapter—not by adding a dramatic scene, merely by removing every adjective I used out of fear.

> "Every honest letter begins in the margin after you stop trying to sound brave."

Third Envelope — Undated

Yesterday I found a dry stone from the sea wall in my coat pocket. Funny how small things outlast our grand resolutions. Come spring, when the terrace shutters open again, we will hang the clean linen on the balcony and drink burnt tea while the ferries wake the bay.',
  '/art/cover-rain-letters.jpg',
  '["epistolary","rain","fiction","autumn"]',
  3,
  'published',
  0,
  39,
  244,
  '2026-11-19T10:05:00.000Z',
  '2026-11-19T10:05:00.000Z'
),
(
  'wrk-ceramic-dusk',
  'vessels-for-late-afternoon',
  'usr-sora',
  'Vessels for Late Afternoon',
  'A visual meditation on stoneware and shadow',
  'Visual Art',
  'Oil & Ceramic Study',
  'Clay remembers the thumb that centered it, even after the kiln turns soft riverbank mud into resonant stone.',
  'Stand beside a potter’s drying rack at dusk and you begin to distrust symmetry. The vessels that draw the eye back across the room are never the flawless cylinders turned by habit; they are the ones whose shoulders lean three millimeters toward the kiln flame, catching a sliver of oblique light like an intake of breath.

In this study of three unglazed clay forms against wet lime plaster, every choice was subtractive: warm umber ground, matte bone white, raw sienna shadow stretched across travertine.

> "What the brush leaves untouched becomes the air the object breathes."

Whether shaping a stanza or throwing a stoneware pitcher, the discipline is identical—know the exact moment to lift your hands from the wheel before the walls lose their memory.',
  '/art/cover-ceramic-dusk.jpg',
  '["ceramics","visual-art","minimalism","studio"]',
  3,
  'published',
  0,
  35,
  218,
  '2026-11-23T17:20:00.000Z',
  '2026-11-23T17:20:00.000Z'
),
(
  'wrk-midnight-tram',
  'last-tram-through-alfama',
  'usr-mateo',
  'Last Tram Through Alfama',
  'Poems for wet cobblestones and shuttered windows',
  'Poetry',
  'Urban Lyric',
  'At eleven-forty the yellow streetcar climbs the hill like a lantern carried patiently up narrow stairs.',
  'At eleven-forty the yellow streetcar
climbs the granite incline
like a paper lantern carried
up narrow stone stairs.

Rain braids the overhead wires
with copper sparks and baker’s yeast,
and every shuttered doorway
holds a different conversation cooling in a porcelain dish.

Two violinists share a dry awning
beside the shuttered bookbinder’s shop,
counting measures under their breath
until the steel bell rounds the corner.

No one runs at this hour;
even the river below keeps its tide
close to the seawall, waiting for the city
to finish folding away the day.',
  '/art/cover-midnight-tram.jpg',
  '["poetry","lisbon","night","city"]',
  2,
  'published',
  0,
  52,
  298,
  '2026-11-27T22:45:00.000Z',
  '2026-11-27T22:45:00.000Z'
),
(
  'wrk-botanical-study',
  'olive-and-fig-marginalia',
  'usr-clara',
  'Olive and Fig Marginalia',
  'Watercolour notes from the orchard wall',
  'Essay',
  'Botanical Sketchbook',
  'To draw a winter branch accurately, begin with the empty air trapped between two leaves.',
  'Botanical drawing teaches a gentler honesty than photography. A camera records every bruise indiscriminately; a sable brush on cold-press rag forces you to decide what gives the branch its posture—the silver underside of an olive leaf catching northwest wind, or the knobby winter elbow where last summer’s fig once hung.

I keep three pigments in a pocket tin: burnt umber, yellow ochre, and a muted mineral sage mixed from green earth and ivory black. Everything else lives in the paper itself.

> "Half of every watercolor is clean water pretending to be light."

When a poem refuses to settle on the desk, I close the manuscript and spend twenty minutes painting a single twig. By the time the wash dries around the deckle edge, the missing verb usually walks back into the room on its own.',
  '/art/cover-botanical-study.jpg',
  '["watercolor","botanical","essay","craft"]',
  3,
  'published',
  0,
  41,
  267,
  '2026-12-02T11:30:00.000Z',
  '2026-12-02T11:30:00.000Z'
);

-- Curated Anthologies
INSERT OR IGNORE INTO collections (id, slug, title, subtitle, curator_id, cover_url, created_at) VALUES
(
  'col-quiet-hours',
  'quiet-hours',
  'Quiet Hours & Sunlit Rooms',
  'Intimate prose, verse, and studio meditations bathed in late-afternoon stillness.',
  'usr-clara',
  '/art/cover-quiet-presence.jpg',
  '2026-11-28T10:00:00.000Z'
),
(
  'col-stages',
  'stages-and-voices',
  'Stages, Streets & Spoken Cadence',
  'Plays and urban lyrics written to be read aloud beneath warm lamps.',
  'usr-mateo',
  '/art/cover-amber-stage.jpg',
  '2026-11-29T18:00:00.000Z'
),
(
  'col-pigment',
  'ink-and-ochre',
  'Between Ink & Ochre',
  'Visual essays and botanical studies pairing painterly craft with literary form.',
  'usr-sora',
  '/art/cover-botanical-study.jpg',
  '2026-12-03T09:30:00.000Z'
);

INSERT OR IGNORE INTO collection_works (collection_id, work_id, position) VALUES
('col-quiet-hours', 'wrk-coastal', 1),
('col-quiet-hours', 'wrk-presence', 2),
('col-quiet-hours', 'wrk-rain-letters', 3),
('col-stages', 'wrk-amber-stage', 1),
('col-stages', 'wrk-midnight-tram', 2),
('col-pigment', 'wrk-shifting', 1),
('col-pigment', 'wrk-ceramic-dusk', 2),
('col-pigment', 'wrk-botanical-study', 3);

-- Initial thoughtful reader marginalia
INSERT OR IGNORE INTO comments (id, work_id, user_id, quote_excerpt, body, created_at) VALUES
('cmt-1', 'wrk-coastal', 'usr-mateo', 'You left your linen coat folded on the seawall as if weight alone could anchor an afternoon.', 'The tactile weight of that linen coat makes the whole tide sequence feel lived-in rather than nostalgic.', '2026-11-06T18:20:00.000Z'),
('cmt-2', 'wrk-coastal', 'usr-sora', 'Even stillness has a grain.', 'Read this twice with morning coffee—the pacing between Stanza II and III breathes like a watercolor wash.', '2026-11-07T07:45:00.000Z'),
('cmt-3', 'wrk-presence', 'usr-clara', 'She stood at the tall casement watching dust turn gold above the sewing table before opening the telegram.', 'I love how you withhold the contents of the card and let the tea kettle carry the emotional turn.', '2026-11-11T15:10:00.000Z'),
('cmt-4', 'wrk-amber-stage', 'usr-amara', 'Only if we print the silence wide enough for a reader to hear the boards creak too.', 'As someone who reads plays on trains, that closing line felt like a love letter to stage directions.', '2026-11-18T20:05:00.000Z'),
('cmt-5', 'wrk-shifting', 'usr-clara', 'To pay attention is to refuse the tyranny of the first glance.', 'Keeping two columns—one for pigments and one for overheard sentences—is a practice I am stealing immediately.', '2026-11-14T12:15:00.000Z'),
('cmt-6', 'wrk-midnight-tram', 'usr-amara', 'waiting for the city to finish folding away the day.', 'The cadence of this final stanza slows the pulse cleanly down to walking speed.', '2026-11-30T21:40:00.000Z');

INSERT OR IGNORE INTO follows (follower_id, author_id, created_at) VALUES
('usr-clara', 'usr-mateo', '2026-11-15T10:00:00.000Z'),
('usr-clara', 'usr-amara', '2026-11-15T10:02:00.000Z'),
('usr-mateo', 'usr-clara', '2026-11-16T09:00:00.000Z'),
('usr-sora', 'usr-clara', '2026-11-20T08:00:00.000Z');

INSERT OR IGNORE INTO bookmarks (user_id, work_id, created_at) VALUES
('usr-clara', 'wrk-presence', '2026-11-12T10:00:00.000Z'),
('usr-clara', 'wrk-amber-stage', '2026-11-18T11:00:00.000Z');
