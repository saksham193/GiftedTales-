update public.templates
set
  description = 'A premium dark birthday theme with gold glow, warm memories and interactive surprises.',
  default_config = '{
    "name": "Magical Night",
    "background": "#050309",
    "primary": "#ff4f91",
    "secondary": "#ffd85a",
    "text": "#fff3bf"
  }'::jsonb
where slug = 'magical-night';

update public.gifts
set
  recipient_name = 'Riya',
  recipient_nickname = 'Sunshine',
  sender_name = 'Your Best Friend',
  status = 'published',
  theme_config = '{
    "name": "Magical Night",
    "background": "#050309",
    "primary": "#ff4f91",
    "secondary": "#ffd85a",
    "text": "#fff3bf"
  }'::jsonb,
  activation_at = null,
  expires_at = null,
  published_at = coalesce(published_at, now()),
  updated_at = now()
where slug = 'demo-birthday';

with demo_gift as (
  select id
  from public.gifts
  where slug = 'demo-birthday'
)
insert into public.gift_sections (
  id,
  gift_id,
  section_type,
  title,
  section_order,
  is_enabled,
  content
)
select
  section_seed.id,
  demo_gift.id,
  section_seed.section_type,
  section_seed.title,
  section_seed.section_order,
  true,
  section_seed.content
from demo_gift
cross join (
  values
    (
      '44444444-4444-4336-8336-444444444401'::uuid,
      'opening',
      'A Quiet Beginning',
      1,
      $json$
      {
        "eyebrow": "A tiny secret from someone who cares",
        "title": "There is something special I want to tell you...",
        "message": "That is why I made something small, warm and a little magical for you.",
        "buttonLabel": "Continue",
        "avatarLabel": "Soft rose friendship icon"
      }
      $json$::jsonb
    ),
    (
      '44444444-4444-4336-8336-444444444402'::uuid,
      'curtain',
      'Curtain Reveal',
      2,
      $json$
      {
        "title": "Open the birthday curtain",
        "buttonLabel": "Open"
      }
      $json$::jsonb
    ),
    (
      '44444444-4444-4336-8336-444444444403'::uuid,
      'pin',
      'Birthday Surprise',
      3,
      $json$
      {
        "title": "Enter the secret code",
        "subtitle": "A demo-only PIN unlocks the next moment.",
        "demoPin": "1234",
        "showDemoPin": true,
        "successMessage": "Unlocked. Here we go."
      }
      $json$::jsonb
    ),
    (
      '44444444-4444-4336-8336-444444444404'::uuid,
      'gift-box',
      'Open Your Gift',
      4,
      $json$
      {
        "title": "A surprise awaits you...",
        "instruction": "Tap the gift to open it.",
        "revealTitle": "Just for Sunshine",
        "revealMessage": "Every good birthday deserves a little glow, a few laughs and one secret smile.",
        "buttonLabel": "Pop the wishes"
      }
      $json$::jsonb
    ),
    (
      '44444444-4444-4336-8336-444444444405'::uuid,
      'balloons',
      'Pop the Wishes',
      5,
      $json$
      {
        "title": "Pop the Wishes",
        "subtitle": "Tap each balloon to reveal a little wish.",
        "progressLabel": "Popped",
        "buttonLabel": "Light the cake",
        "wishes": [
          {
            "id": "wish-laugh",
            "label": "Pink wish",
            "message": "May this year give you more reasons to laugh until your cheeks hurt.",
            "color": "#ff5ca2"
          },
          {
            "id": "wish-peace",
            "label": "Gold wish",
            "message": "May peaceful days find you exactly when you need them.",
            "color": "#f4b942"
          },
          {
            "id": "wish-bright",
            "label": "Blue wish",
            "message": "May every difficult moment end with a brighter little turn.",
            "color": "#6dc5ff"
          },
          {
            "id": "wish-courage",
            "label": "Violet wish",
            "message": "May you trust yourself more than ever this year.",
            "color": "#a879ff"
          },
          {
            "id": "wish-kind",
            "label": "Green wish",
            "message": "May kindness return to you in the sweetest ways.",
            "color": "#7ee18b"
          },
          {
            "id": "wish-memory",
            "label": "Rose wish",
            "message": "May today become one of those memories you replay with a smile.",
            "color": "#ff8585"
          }
        ]
      }
      $json$::jsonb
    ),
    (
      '44444444-4444-4336-8336-444444444406'::uuid,
      'cake',
      'Birthday Cake',
      6,
      $json$
      {
        "title": "Happy Birthday {name}",
        "subtitle": "The world has been better since you arrived.",
        "recipientDisplayName": "Cutiepie",
        "birthDate": "2006-07-22",
        "candleNumbers": "20",
        "tapInstruction": "Tap the cake to blow out the candles.",
        "blownMessage": "Make a wish.",
        "buttonLabel": "See our memories"
      }
      $json$::jsonb
    ),
    (
      '44444444-4444-4336-8336-444444444407'::uuid,
      'gallery',
      'Cute Memories',
      7,
      $json$
      {
        "title": "Cute Memories",
        "description": "A few tiny snapshots from a friendship worth keeping.",
        "hint": "Swipe, tap, or use the arrows.",
        "buttonLabel": "Next surprise",
        "items": [
          {
            "id": "memory-one",
            "imageUrl": "/images/placeholders/memory-1.svg",
            "alt": "Original illustrated night sky memory placeholder",
            "caption": "Stargazing until midnight",
            "dateLabel": "Memory 01"
          },
          {
            "id": "memory-two",
            "imageUrl": "/images/placeholders/memory-2.svg",
            "alt": "Original illustrated warm light memory placeholder",
            "caption": "The calls that made ordinary days glow",
            "dateLabel": "Memory 02"
          },
          {
            "id": "memory-three",
            "imageUrl": "/images/placeholders/memory-3.svg",
            "alt": "Original illustrated long-distance friendship memory placeholder",
            "caption": "Always close, even from far away",
            "dateLabel": "Memory 03"
          }
        ]
      }
      $json$::jsonb
    ),
    (
      '44444444-4444-4336-8336-444444444408'::uuid,
      'puzzle',
      'Birthday Puzzle',
      8,
      $json$
      {
        "title": "Birthday Puzzle",
        "subtitle": "Solve to unlock a special message.",
        "imageUrl": "/images/placeholders/puzzle-birthday.svg",
        "alt": "Original illustrated birthday puzzle image",
        "shuffleLabel": "Shuffle again",
        "solveLabel": "Solve it for me",
        "buttonLabel": "Open the golden card"
      }
      $json$::jsonb
    ),
    (
      '44444444-4444-4336-8336-444444444409'::uuid,
      'scratch-card',
      'One Last Surprise',
      9,
      $json$
      {
        "title": "One Last Surprise",
        "subtitle": "Scratch the golden card to reveal it.",
        "coverTitle": "Scratch here",
        "coverHint": "Drag across the card.",
        "hiddenTitle": "You found the hidden surprise",
        "hiddenMessage": "The real gift is the reminder that you are deeply valued, today and always.",
        "revealLabel": "Reveal it",
        "buttonLabel": "Show the surprise"
      }
      $json$::jsonb
    ),
    (
      '44444444-4444-4336-8336-444444444410'::uuid,
      'surprise-reveal',
      'One Last Surprise',
      10,
      $json$
      {
        "eyebrow": "You uncovered it",
        "title": "One Last Surprise",
        "message": "The hidden card is open, and there is one note left for you.",
        "cardTitle": "Happy Birthday!",
        "cardSubtitle": "You found the secret moment",
        "buttonLabel": "Read my letter"
      }
      $json$::jsonb
    ),
    (
      '44444444-4444-4336-8336-444444444411'::uuid,
      'letter',
      'A Letter Just For You',
      11,
      $json$
      {
        "title": "A Letter Just For You",
        "envelopeLabel": "Open the letter",
        "salutation": "Dear Sunshine,",
        "paragraphs": [
          "Some friendships become special quietly. They do not need a grand announcement. They just start making ordinary days feel lighter.",
          "Thank you for being someone who can turn a simple message into a better mood. Thank you for the laughs, the patience and the tiny moments that stay.",
          "On your birthday, I hope you feel celebrated in the exact way your heart needed. I hope this year brings gentle confidence, steady joy and surprises that feel made for you.",
          "No matter the distance, I am cheering for you. Always."
        ],
        "signature": "Your Best Friend",
        "showFullLetterLabel": "Show the full letter"
      }
      $json$::jsonb
    ),
    (
      '44444444-4444-4336-8336-444444444412'::uuid,
      'finale',
      'Forever a Little Magic',
      12,
      $json$
      {
        "eyebrow": "One final wish",
        "title": "Happy Birthday, Riya",
        "message": "May your next year be soft where you need rest, bright where you need courage and full of memories worth saving.",
        "replayLabel": "Watch it again"
      }
      $json$::jsonb
    )
) as section_seed(id, section_type, title, section_order, content)
on conflict (gift_id, section_order) do update
set
  id = excluded.id,
  section_type = excluded.section_type,
  title = excluded.title,
  is_enabled = excluded.is_enabled,
  content = excluded.content;
