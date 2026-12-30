// Mimamoru: "watching over". Short daily reminders for parents, one per day.

export const TIPS = [
  'Count to ten before you step in. A little struggle is how they learn.',
  'Name what you saw: "You lined up every shoe." It means more than "good job".',
  'If the job is done their way and it works, let it stand. Redoing it in front of them teaches them to stop trying.',
  'Same jobs, same time, every day. The habit matters more than the size of the job.',
  'Ask "What comes next?" instead of telling them the next step.',
  'Do a new job together the first few times, then hand it over.',
  'Give each kid a role at meals, like table helper. Kids rise to a real job.',
  'Let the big one show the little one how. Both of them grow from it.',
  'A "not yet" is not a failure. Say "Let\'s try again tomorrow" and move on.',
  'Notice kindness out loud, even small kindness to a brother or sister.',
  'Keep the jobs small and real. Real work feels important to a child.',
  'When they ask for help, ask "What have you tried?" first.',
  'Praise the effort and the care, not how fast it was done.',
  'Thank them the way you would thank a grown-up who helped you.',
];

export function tipFor(dayKey) {
  let h = 0;
  for (const c of dayKey) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return TIPS[h % TIPS.length];
}
