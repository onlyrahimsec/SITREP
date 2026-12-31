// One line a day, shown only to me on the signed-in page.
export const LINES = [
  ["I will never let the work of any worker among you be lost.", "Quran, Ali 'Imran 3:195"],
  ["O man, you are working hard towards your Lord, and you will meet Him.", "Quran, Al-Inshiqaq 84:6"],
  ["What comes after will be better for you than what came before.", "Quran, Ad-Duha 93:4"],
  ["Whoever does an atom's weight of good will see it.", "Quran, Az-Zalzalah 99:7"],
  ["A person has only what he strives for.", "Quran, An-Najm 53:39"],
  ["No one has ever eaten better food than what he earned with his own hands.", "Hadith, Sahih al-Bukhari 2072"],
  ["Keep to the middle, keep to the middle, and you will arrive.", "Hadith, Sahih al-Bukhari 6463"],
  ["Do it right, or come as close as you can.", "Hadith, Sahih al-Bukhari 6463"],
  ["Your body has a right over you.", "Hadith, Sahih al-Bukhari 1975"],
  ["Plans are worthless, but planning is everything.", "General Dwight D. Eisenhower, Speech, 14 November 1957"],
  ["He wins his battles by making no mistakes.", "Sun Tzu, The Art of War, 4.13"],
  ["Slow is smooth, and smooth is fast.", "US military, Saying"],
  ["The best way to predict the future is to invent it.", "Alan Kay, 1971"],
  ["Give me a place to stand, and I will move the earth.", "Archimedes, as told by Pappus"],
  ["He that riseth late, must trot all day.", "Benjamin Franklin, The Way to Wealth, 1758"],
  ["How can a man come to know himself? Never by thinking, but by doing.", "Goethe, Maxims and Reflections, 2"],
  [
    "If I have seen further, it is by standing on the shoulders of giants.",
    "Isaac Newton, Letter to Robert Hooke, 1675"
  ],
  ["The strength of the effort is the measure of the result.", "James Allen, As a Man Thinketh, 1903"],
  ["The mind converts and changes every hindrance to its activity into an aid.", "Marcus Aurelius, Meditations, 5.20"],
  ["Always do what you are afraid to do.", "Ralph Waldo Emerson, Heroism, 1841"],
  ["Knowledge and productivity are like compound interest.", "Richard Hamming, You and Your Research, 1986"],
  ["All things are ready, if our minds be so.", "William Shakespeare, Henry V"],
  ["Things won are done; joy's soul lies in the doing.", "William Shakespeare, Troilus and Cressida"],
  ["Premature optimization is the root of all evil.", "Donald Knuth, 1974"],
  ["Anyone can run a tool. Know why it worked.", "Note to self"],
  ["Do today's small task. The big goal is made of them.", "Note to self"],
  ["Write the report so that a tired developer can fix it.", "Note to self"],
  ["Perspective is worth 80 IQ points.", "Alan Kay, 1982"],
  ["Drive thy business, let not that drive thee.", "Benjamin Franklin, The Way to Wealth, 1758"],
  [
    "Take nothing on its looks; take everything on evidence. There's no better rule.",
    "Charles Dickens, Great Expectations, 1861"
  ],
  ["To see what is right and not to do it is want of courage.", "Confucius, Analects, 2.24"],
  ["The beginning is the most important part of any work.", "Plato, The Republic, 2"],
  ["The shortest way to do many things is to do only one thing at once.", "Samuel Smiles, Self-Help, 1859"],
  ["Every noble work is at first impossible.", "Thomas Carlyle, Past and Present, 1843"],
  ["To act, that each to-morrow Find us farther than to-day.", "Henry Wadsworth Longfellow, A Psalm of Life, 1838"],
  ["Not by fitful efforts, but by constancy, is an end secured.", "Arabic saying, Arabian Wisdom, 1907"],
  ["Where did you learn? Where I got stuck.", "Bangla proverb"],
  ["As the work, so the fruit.", "Bangla proverb"],
  ["Errors should never pass silently.", "Tim Peters, The Zen of Python"],
  ["The road of a thousand miles is also walked one step at a time.", "Miyamoto Musashi, The Book of Five Rings, 1645"],
  ["The difficult we do immediately. The impossible takes a little longer.", "US Army Service Forces, Slogan, 1940s"],
  ["The things we have to learn before we can do them, we learn by doing them.", "Aristotle, Nicomachean Ethics, 2.1"],
  ["Nothing great is produced suddenly, since not even the grape or the fig is.", "Epictetus, Discourses, 1.15"],
  [
    "Remember that now is the contest, now are the Olympic games, and they cannot be deferred.",
    "Epictetus, Enchiridion, 51"
  ],
  ["Obstacles cannot crush me. Every obstacle yields to stern resolve.", "Leonardo da Vinci, Notebooks, 682"],
  ["The mind is not a jar to be filled, but wood that needs a spark.", "Plutarch, On Listening"],
  ["To know and not to act is not yet to know.", "Wang Yangming, Instructions for Practical Living, 16th century"],
  ["To strive, to seek, to find, and not to yield.", "Alfred Tennyson, Ulysses, 1842"],
  [
    "Note down in writing what you learn. All knowledge which is not committed to writing is lost.",
    "Arabic saying, Arabian Wisdom, 1907"
  ],
  ["Write programs that do one thing and do it well.", "Doug McIlroy, on the Unix philosophy"],
  ["In the face of ambiguity, refuse the temptation to guess.", "Tim Peters, The Zen of Python"]
];
export const lineOf = (n) => LINES[((n % LINES.length) + LINES.length) % LINES.length];
