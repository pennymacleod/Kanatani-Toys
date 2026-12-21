// Artist buttons for the Square till (made from the private Add Stock page).
// Each becomes a variable-price item named "NN Name" in the "Artists"
// category, with its square's colour, so whoever's on the till taps the
// artist and types the price. Penny's numbered squares, Nov 2026
// (alphabetical; new artists get the next number at the end so nobody's
// number changes). Inori and Techin are independent sellers in the shop.
// null = number retired (button removed); numbers are never reused or shifted.
export const TILL_ARTISTS = [
  'AstroToys', 'AvaBanana', null, 'Caroline Carter', 'Celine Lau',
  null, 'Cyber Neko', 'Daedaloom', 'El Titi', 'Gloopy Goblin',
  'Goatee', 'Inori', 'KAMAKIRI', 'Kinky Lola', 'Lucy spacecrvfts',
  'Max Exotic', 'MIJI WORLD', 'Modoki Pro', 'Munchikinamo', 'NOVORENO',
  'Ofuton Heaven', 'Paul Superpower Vision', 'Pepperjerry', 'Pepperminty', 'Sana Jpeg',
  'SINTOY', 'Son of a Creatureman & Christina', 'Techin', 'The Grumblets', 'twobeansago',
  'Wandering Planet',
  // Added 4 Nov 2026 (at the end, so nobody's number changes)
  'LRH Bootlegs', 'PICOCO', 'Phoebe Phillips', 'NO.517 Toy', 'Cosmo Toys',
  // Added 12 Nov 2026
  'NOSTALXIETY',
  // Added 15 Nov 2026
  'My Green Cow',
  // Added 17 Nov 2026
  'For the Love of Old Toys',
  // Added 19 Nov 2026 (David G. Taylor, prints; Penny: use the name on his artwork)
  'Phew, What a Relief',
  // Added 20 Nov 2026 (Penny: 41 is Die Darling, separate from 40)
  'Die Darling',
  // Added 23 Nov 2026 (Japanese brand run by friends; t-shirts and merch)
  'Shogun Tapes',
  // Added 24 Nov 2026 (Penny: teal button)
  'Coco Studios',
  // Added 2 Dec 2026 (Jim Howells, 30% consignment)
  'OK!BOT',
  // Added 3 Dec 2026 (Penny; met at Brighton Illustration Fair)
  'Ben Rider',
  // Added 4 Dec 2026 (Penny)
  'Nuku Nuku',
  // Added 4 Dec 2026 (bikkuriman stickers; paid in person in Tokyo)
  'PTARO',
  // Added 9 Dec 2026 (Penny; prints)
  'Ellis Parrinder',
  // Added 9 Dec 2026 (Penny; Chile, 3D printed resin fish)
  'DSG-BLITZ',
  // Added 12 Dec 2026 (Penny; clothing, Kick Nazi t-shirts)
  'Bozo Robo',
  // Added 12 Dec 2026 (Penny; Jessica Craddock, Toronto, hand-cast resin)
  'The Creeping Hand',
  // Added 12 Dec 2026 (Penny; Darumo / DRMO, Japan)
  'DARUMO',
  // Added 13 Dec 2026 (Penny)
  'Doppel Toys',
  // Added 15 Dec 2026 (Penny; LJ O'Hagan, @ljohagan_, prints)
  "LJ O'Hagan",
  // Added 18 Dec 2026 (Penny; Fako, @welovefako, Hate Balls)
  'Fako',
  // Added 19 Dec 2026 (Penny; REONA, t-shirts. Pieces/sizes after her stock check)
  'REONA',
  // Added 21 Dec 2026 (Penny; Jayne Ong, Singapore, Little Lion figures)
  'Hello Jayne',
  // Added 21 Dec 2026 (Penny; Charlie Mcfarley, hand-painted sushi sets)
  'Super Sushi',
  // Added 21 Dec 2026 (Penny; Andy Tonge / Mister Yuck, USA, Ultra Yetis)
  'Yuck Trading Co.',
];

// Same colours as the squares picture.
export const TILL_COLOURS = ['FF1F8F', '3FB7F0', 'F2B705', '5BD34A', 'FF7417', '9B5DE5', '1A3FA6', 'D8352A', '00C2A8', 'FFD6E8'];

// Buttons Penny asked for in a set colour (otherwise the colour cycles).
export const TILL_COLOUR_FOR = { 'Coco Studios': '00C2A8' };

export const tillName = (i, name) => `${String(i + 1).padStart(2, '0')} ${name}`;
export const TILL_CATEGORY = 'Artists';

// Buttons to take off the till, and buttons to rename (Penny, 4 Nov 2026:
// Box Tape gone; Christina Queen of Cats and Son of a Creatureman are a
// husband-and-wife team paid together, so they share number 27).
export const TILL_REMOVE = ['03 Box Tape', '06 Christina Queen of Cats'];
export const TILL_RENAME = {
  '27 Son of a Creatureman': '27 Son of a Creatureman & Christina',
  // 19 Nov 2026: briefly made as "Die Darling"; Penny wants his artwork name.
  '40 Die Darling': '40 Phew, What a Relief',
  // 8 Dec 2026: Kim asked for her brand name as one lowercase word.
  '30 Two Beans': '30 twobeansago',
};

// [{ number: '01', name: 'AstroToys', label: '01 AstroToys', colour }] without retired numbers.
export const TILL_BUTTONS = TILL_ARTISTS
  .map((n, i) => n && { number: String(i + 1).padStart(2, '0'), name: n, label: tillName(i, n), colour: TILL_COLOUR_FOR[n] || TILL_COLOURS[i % TILL_COLOURS.length] })
  .filter(Boolean);
