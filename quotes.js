// One quote per day. Add or change lines freely; the order repeats after the last one.
export const QUOTES = [
  "Every great brand started with one piece and one believer.",
  "Consistency beats intensity. Show up today.",
  "One more listing today is one more chance to sell.",
  "Thrift proves that good things deserve a second life.",
  "Your taste is your edge. Trust it.",
  "Slow growth is still growth. Keep stitching.",
  "Customers remember how you made them feel, not what you sold.",
  "Done is better than perfect. Post the drop.",
  "Build the brand you wish you could find.",
  "Hard days build strong brands.",
  "Good photos sell clothes. Take one more shot.",
  "Be the reason someone loves their outfit today.",
  "Dream big, list small, ship daily.",
  "Every sale starts with a message answered fast.",
  "Your story is your best marketing. Tell it.",
  "Discipline today, freedom tomorrow.",
  "Don't compare your chapter one to someone's chapter ten.",
  "The best time to start was yesterday. The next best is now.",
  "Treat every customer like your first customer.",
  "Style isn't bought, it's found. You find it daily.",
  "Turn pre-loved into must-have.",
  "Progress over perfection, always.",
  "Your hustle is stitching your future.",
  "Stay patient. The right buyer is on the way.",
  "Great things are built from small daily habits.",
  "Make today's drop better than yesterday's.",
  "Bet on yourself. The brand will follow.",
  "Hustle quietly, let the fits speak.",
  "Every no brings you closer to a yes.",
  "Keep going. Future you is watching."
];

export const quoteOfTheDay = () => {
  const day = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 864e5);
  return QUOTES[day % QUOTES.length];
};
