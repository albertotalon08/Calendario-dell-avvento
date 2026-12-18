const TEST = /[?&]test/.test(location.search);
const ADMIN_MAGIC_WORD = 'bejbisek-admin';
const YEAR = 2026;

const DAYS = [
  ['Where it all began', 'Erasmus', 'Erasmus'],
  ['Whiplash night', '22 April', 'Whiplash'],
  ['Twoje piękne oczy', 'Your bright blue eyes', 'Twoje oczy'],
  ['5-minutes-lake', 'A walk together', '5-min lake'],
  ['Sardinia says hi', 'Villaputzu', 'Sardinia'],
  ['Mikołajki', 'Look in your shoe', 'Mikołajki'],
  ['Two lives, one line', 'Timeline', 'Timeline'],
  ['Italian Christmas', 'Panettone vs pandoro', 'Natale'],
  ['Ride with me', 'Motorbike', 'Moto'],
  ['Welcome to Pobiedziska', 'Your home', 'Pobi'],
  ['Us', 'The best ones', 'Us'],
  ['Brawl Stars mall', 'Poznań', 'Mall'],
  ['Santa Lucia', 'Lights out', 'Lucia'],
  ['The puzzle day', 'Piece by piece', 'Puzzle'],
  ['Map of our future', 'Where next', 'Future'],
  ['Music day', 'Our songs', 'Music'],
  ["Let's back in Warsaw", 'Day trip', 'Warsaw'],
  ['Driving with my grandpa', 'Nonno Antonio', 'Nonno'],
  ['Wigilia games', 'Polish traditions', 'Wigilia'],
  ['Our Wordle', 'Italian words', 'Wordle'],
  ['Tennis togheter','Playing the entire life', 'Tennis'],
  ["I'm on my way", 'Almost there', 'Arrival'],
  ['Now it is your time', 'The night before', 'Eve'],
  ['Wigilia', 'First star', 'Wigilia']
];

const COL = 'PRGCLRGCPGPRCLRPGLCRGPLR'.split('');
const ICO = [
  'crown', 'drum', 'blue-eyes', 'lake', 'tower', 'boot',
  'route', 'panettone', 'moto', 'house', 'quiz', 'bag',
  'candle', 'puzzle', 'map', 'note', 'castle', 'car',
  'santa', 'grid', 'tennis', 'plane', 'gift', 'star'
];
const SPAN = [
  [2, 2], [1, 1], [1, 2], [1, 1], [3, 1], [1, 2],
  [1, 1], [1, 1], [1, 1], [1, 2], [2, 1], [1, 2],
  [1, 1], [1, 1], [2, 1], [1, 2], [1, 2], [1, 1],
  [1, 1], [2, 1], [1, 1], [1, 1], [1, 2], [3, 2]
];
const FIND = [
  '1.jpg', '2.jpg', '3.jpg', '4.jpg', '5.jpg', '6.jpg', 
  '7.jpg', '8.jpg', '9.jpg', '10.jpg', '11.jpg', '12.jpg', 
  '13.jpg', '14.jpg', '15.jpg', '16.jpg', '17.jpg', '18.jpg', 
  '19.jpg', '20.jpg', '21.jpg', '22.jpg', '23.jpg', '24.jpg'
];
const PS = {
  21: 'I wanted to send you flowers that last.'
};