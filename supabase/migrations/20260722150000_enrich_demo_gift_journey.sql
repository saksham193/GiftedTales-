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
      '33333333-3333-4333-8333-333333333331'::uuid,
      'opening',
      'The Beginning',
      1,
      '{
        "eyebrow": "Someone made this for you",
        "title": "A little surprise for Sunshine",
        "message": "A small corner of the internet was created especially for you.",
        "buttonLabel": "Begin the surprise"
      }'::jsonb
    ),
    (
      '33333333-3333-4333-8333-333333333332'::uuid,
      'gift-box',
      'Open Your Gift',
      2,
      '{
        "title": "Your first surprise is waiting",
        "instruction": "Tap the gift box to open it.",
        "revealTitle": "For someone truly special",
        "revealMessage": "Distance may keep people apart, but meaningful friendships always find a way to feel close.",
        "buttonLabel": "Continue the journey"
      }'::jsonb
    ),
    (
      '33333333-3333-4333-8333-333333333333'::uuid,
      'gallery',
      'Our Memories',
      3,
      '{
        "title": "A few favourite memories",
        "description": "Every picture holds a story worth keeping.",
        "items": [
          {
            "id": "memory-one",
            "imageUrl": "/images/placeholders/memory-1.svg",
            "alt": "Decorative placeholder for the first friendship memory",
            "caption": "The beginning of a beautiful friendship",
            "dateLabel": "Memory 01"
          },
          {
            "id": "memory-two",
            "imageUrl": "/images/placeholders/memory-2.svg",
            "alt": "Decorative placeholder for the second friendship memory",
            "caption": "The conversations that made ordinary days special",
            "dateLabel": "Memory 02"
          },
          {
            "id": "memory-three",
            "imageUrl": "/images/placeholders/memory-3.svg",
            "alt": "Decorative placeholder for the third friendship memory",
            "caption": "Miles apart but always connected",
            "dateLabel": "Memory 03"
          }
        ]
      }'::jsonb
    ),
    (
      '33333333-3333-4333-8333-333333333334'::uuid,
      'letter',
      'A Letter for You',
      4,
      '{
        "title": "A letter written just for you",
        "envelopeLabel": "Open the letter",
        "salutation": "Dear Sunshine,",
        "paragraphs": [
          "Some friendships become special without us ever planning them.",
          "Thank you for being someone who makes distance feel smaller and difficult days feel lighter.",
          "I hope this new year of your life brings you peace, happiness and memories that make you smile for a long time."
        ],
        "signature": "Your Best Friend",
        "showFullLetterLabel": "Show the full letter"
      }'::jsonb
    ),
    (
      '33333333-3333-4333-8333-333333333335'::uuid,
      'finale',
      'One Final Surprise',
      5,
      '{
        "eyebrow": "One final wish",
        "title": "Happy Birthday, Riya",
        "message": "No matter how many miles separate us, I hope you always remember how valued and special you are.",
        "replayLabel": "Replay the journey"
      }'::jsonb
    )
) as section_seed(id, section_type, title, section_order, content)
on conflict (gift_id, section_order) do update
set
  id = excluded.id,
  section_type = excluded.section_type,
  title = excluded.title,
  is_enabled = excluded.is_enabled,
  content = excluded.content;
