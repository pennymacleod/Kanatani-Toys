// Artists' pieces sold on the website AND the till as their own Square items
// (not under the artist's till button, which stays off the website).
// The Add Stock page's "Put artist pieces on the website & till" button finds
// or makes each item by name in Square, sets the price, turns on stock
// tracking, shows it online and adds the photo if it has none. `stock` is the
// starting count, only used when tracking is first switched on.
// Prices and counts are from the artist's packing list.
export const ONLINE_ITEMS = [
  // Penny, 12 Nov 2026: Ultraman kaiju figures, website stock (not on the
  // shop shelves), £20 each, one of each, all under 10cm. Penny asked for
  // them to be called just "Ultraman Kaiju" (numbered so Square can tell them
  // apart). `aka` = earlier names, so pressing the button renames, not duplicates.
  { name: "Ultraman Kaiju 1", aka: ["Ultraman Kaiju \u2013 Brown Alien"], price: 20, stock: 1,
    description: "Ultraman kaiju soft vinyl figure, under 10cm tall. Secondhand, handpicked by us in Japan, so it may show some signs of wear.",
    img: '/nl/work/ultraman-kaiju-brown-alien.jpg' },
  { name: "Ultraman Kaiju 2", aka: ["Ultraman Kaiju \u2013 Stripy Alien"], price: 20, stock: 1,
    description: "Ultraman kaiju soft vinyl figure, under 10cm tall. Secondhand, handpicked by us in Japan, so it may show some signs of wear.",
    img: '/nl/work/ultraman-kaiju-stripy-alien.jpg' },
  { name: "Ultraman Kaiju 3", aka: ["Ultraman Kaiju \u2013 Zetton"], price: 20, stock: 1,
    description: "Ultraman kaiju soft vinyl figure, under 10cm tall. Secondhand, handpicked by us in Japan, so it may show some signs of wear.",
    img: '/nl/work/ultraman-kaiju-zetton.jpg' },
  { name: "Ultraman Kaiju 4", aka: ["Ultraman Kaiju \u2013 Spiky Crawler"], price: 20, stock: 1,
    description: "Ultraman kaiju soft vinyl figure, under 10cm tall. Secondhand, handpicked by us in Japan, so it may show some signs of wear.",
    img: '/nl/work/ultraman-kaiju-spiky-crawler.jpg' },
  { name: "Ultraman Kaiju 5", aka: ["Ultraman Kaiju \u2013 Claw-Head Alien"], price: 20, stock: 1,
    description: "Ultraman kaiju soft vinyl figure, under 10cm tall. Secondhand, handpicked by us in Japan, so it may show some signs of wear.",
    img: '/nl/work/ultraman-kaiju-claw-head-alien.jpg' },
  { name: "Ultraman Kaiju 6", aka: ["Ultraman Kaiju \u2013 Orange Bumpy Alien"], price: 20, stock: 1,
    description: "Ultraman kaiju soft vinyl figure, under 10cm tall. Secondhand, handpicked by us in Japan, so it may show some signs of wear.",
    img: '/nl/work/ultraman-kaiju-orange-bumpy-alien.jpg' },
  { name: "Ultraman Kaiju 7", aka: ["Ultraman Kaiju \u2013 Horned Tusk Kaiju"], price: 20, stock: 1,
    description: "Ultraman kaiju soft vinyl figure, under 10cm tall. Secondhand, handpicked by us in Japan, so it may show some signs of wear.",
    img: '/nl/work/ultraman-kaiju-horned-tusk-kaiju.jpg' },
  { name: "Ultraman Kaiju 8", aka: ["Ultraman Kaiju \u2013 Twin Star Kaiju"], price: 20, stock: 1,
    description: "Ultraman kaiju soft vinyl figure, under 10cm tall. Secondhand, handpicked by us in Japan, so it may show some signs of wear.",
    img: '/nl/work/ultraman-kaiju-twin-star-kaiju.jpg' },
  { name: "Ultraman Kaiju 9", aka: ["Ultraman Kaiju \u2013 Jirass"], price: 20, stock: 1,
    description: "Ultraman kaiju soft vinyl figure, under 10cm tall. Secondhand, handpicked by us in Japan, so it may show some signs of wear.",
    img: '/nl/work/ultraman-kaiju-jirass.jpg' },
  // (Celine Lau's scarf moved under her till button, see TILL_PIECES below.)
];

// Artists' pieces as choices on their own numbered till button (Penny, 6 Nov
// 2026: tapping "05 Celine Lau" should list her scarf and keychains with their
// prices and stock, so every sale is registered under her for month-end).
// The Add Stock page's "Put artist pieces on the website & till" button adds
// each piece as a variation of that artist's button. `online: true` pieces are
// ALSO sold on the website as their own product (`title`), even though the
// till button itself stays off the website; a sale online is still a sale of
// that variation of the artist's button. `match` = words (any one) that find a piece
// already on the button; `from` = older separate Square items for the same
// piece: their stock is carried over, then they are deleted.
// `sold: true` = sold or put aside for a customer: the website shows it as
// SOLD OUT straight away, and the "Put artist pieces on the website & till"
// button sets its Square count to 0 so it can't be sold on the till either.
// When PICOCO's pre-orders will be ready to post (shown on the website).
const ASTRO_SOON = 'Coming soon: on its way from Germany. Pre-order now and we\u2019ll post it as soon as it lands.';
const PICOCO_READY = 'Pre-order: ready to post from about 14 November';

// Shogun Tapes tees (Penny, 25 Nov 2026). £ each; null = not on sale yet.
export const SHOGUN_TEE_PRICE = 38; // Penny, 25 Nov 2026: all Shogun Tapes £38
export const SIZE_ORDER = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'];
function shogunTees(rows) {
  const out = [];
  for (const [design, colour, sizes, img] of rows) {
    const group = `Shogun Tapes – ${design} tee · ${colour}`;
    for (const size of sizes) {
      const name = `${design} tee ${colour} – ${size}`;
      out.push({
        // Penny, 25 Nov 2026: tees with no photo stay till only (off the website).
        name, match: [name], price: SHOGUN_TEE_PRICE, stock: 1, online: !!img,
        group, size, category: 'T-shirts', ...(img ? { img } : {}),
        description: `Shogun Tapes ${design} t-shirt in ${colour}, size ${size}. From our friends' brand in Japan, a small limited run.`,
      });
    }
  }
  return out;
}

export const TILL_PIECES = [
  {
    artist: 'Celine Lau',
    pieces: [
      // Packing list 22 Oct 2026: 5 scarves £30, 10 embroidery keychains £6.
      { name: 'In Another World scarf', match: ['scarf'], price: 30, stock: 5, online: true,
        title: 'Celine Lau – In Another World scarf',
        description: 'In Another World scarf by Celine Lau, London-based illustrator.',
        img: '/nl/work/celine-in-another-world-scarf.jpg',
        from: ['Scarves', 'Celine Lau – In Another World scarf'] },
      // Penny, 6 Nov 2026 (later): keychains on the website too.
      { name: 'Riders keychain', match: ['riders', 'keychain', 'key ring', 'keyring'], price: 6, stock: 10, online: true,
        title: 'Celine Lau – Riders keychain',
        description: 'Riders embroidered keychain by Celine Lau, London-based illustrator.',
        img: '/nl/work/celine-riders-keychain.jpg',
        from: ['Celine Lau – Riders embroidered keychain'] },
    ],
  },
  {
    artist: 'LRH Bootlegs',
    pieces: [
      // Leon's packing list, 30 Oct 2026 (Penny, 7 Nov: on the till under 32 LRH Bootlegs AND online).
      { name: "Garamon Leg Day – orange, red & blue", match: ["Garamon Leg Day – orange, red & blue"], price: 25, stock: 1, online: true,
        title: "LRH Bootlegs – Garamon Leg Day (orange, red & blue, glow in the dark)",
        description: "Art toy by LRH Bootlegs (Leon Hart), UK. Glow-in-the-dark legs.",
        img: '/nl/work/lrh-garamon-orange-red-blue.jpg' },
      { name: "Garamon Leg Day – blue & coffee", match: ["Garamon Leg Day – blue & coffee"], price: 25, stock: 1, online: true,
        title: "LRH Bootlegs – Garamon Leg Day (blue & coffee, glow in the dark)",
        description: "Art toy by LRH Bootlegs (Leon Hart), UK. Glow-in-the-dark head.",
        img: '/nl/work/lrh-garamon-blue-coffee.jpg' },
      { name: "Garamon Leg Day – green & red", match: ["Garamon Leg Day – green & red"], price: 25, stock: 1, online: true,
        title: "LRH Bootlegs – Garamon Leg Day (green & red)",
        description: "Art toy by LRH Bootlegs (Leon Hart), UK.",
        img: '/nl/work/lrh-garamon-green-red.jpg' },
      { name: "Garamon Leg Day – green, black & red", match: ["Garamon Leg Day – green, black & red"], price: 25, stock: 1, online: true,
        title: "LRH Bootlegs – Garamon Leg Day (green, black & red)",
        description: "Art toy by LRH Bootlegs (Leon Hart), UK.",
        img: '/nl/work/lrh-garamon-green-black-red.jpg' },
      { name: "Garamon Leg Day – orange & purple", match: ["Garamon Leg Day – orange & purple"], price: 25, stock: 1, online: true,
        title: "LRH Bootlegs – Garamon Leg Day (orange & purple)",
        description: "Art toy by LRH Bootlegs (Leon Hart), UK.",
        img: '/nl/work/lrh-garamon-orange-purple.jpg' },
      { name: "Neronga – original", match: ["Neronga – original"], price: 50, stock: 1, online: true,
        title: "LRH Bootlegs – Neronga",
        description: "Art toy by LRH Bootlegs (Leon Hart), UK.",
        img: '/nl/work/lrh-neronga.jpg' },
      { name: "Neronga – fully painted", match: ["Neronga – fully painted"], price: 50, stock: 1, online: true,
        title: "LRH Bootlegs – Neronga (fully painted)",
        description: "Art toy by LRH Bootlegs (Leon Hart), UK.",
        img: '/nl/work/lrh-neronga-painted.jpg' },
      { name: "The Cat Returns – Bodyguard, plain", match: ["The Cat Returns – Bodyguard, plain"], price: 35, stock: 1, online: true,
        title: "LRH Bootlegs – The Cat Returns – Bodyguard",
        description: "Art toy by LRH Bootlegs (Leon Hart), UK.",
        img: '/nl/work/lrh-the-cat-returns-bodyguard.jpg' },
      { name: "The Cat Returns – Bodyguard, glitter", match: ["The Cat Returns – Bodyguard, glitter"], price: 35, stock: 1, online: true,
        title: "LRH Bootlegs – The Cat Returns – Bodyguard (glitter)",
        description: "Art toy by LRH Bootlegs (Leon Hart), UK.",
        img: '/nl/work/lrh-the-cat-returns-bodyguard-glitter.jpg' },
      { name: "Lost In Translation – red", match: ["Lost In Translation – red"], price: 35, stock: 1, online: true,
        title: "LRH Bootlegs – Lost In Translation (red)",
        description: "Art toy by LRH Bootlegs (Leon Hart), UK.",
        img: '/nl/work/lrh-lost-in-translation-red.jpg' },
      { name: "Mescaline Toe Bean", match: ["Mescaline Toe Bean"], price: 35, stock: 1, online: true, sold: true, // sold to Stef (France), 11 Nov 2026
        title: "LRH Bootlegs – Mescaline Toe Bean",
        description: "Art toy by LRH Bootlegs (Leon Hart), UK. Hand-painted.",
        img: '/nl/work/lrh-mescaline-toe-bean.jpg' },
      { name: "Dream Eater", match: ["Dream Eater"], price: 30, stock: 1, online: true, sold: true, // sold to Stef (France), 11 Nov 2026
        title: "LRH Bootlegs – Dream Eater",
        description: "Art toy by LRH Bootlegs (Leon Hart), UK. Hand-painted.",
        img: '/nl/work/lrh-dream-eater.jpg' },
      { name: "Videodrome", match: ["Videodrome"], price: 10, stock: 3, online: true,
        title: "LRH Bootlegs – Videodrome",
        description: "Art toy by LRH Bootlegs (Leon Hart), UK. The blue one glows in the dark.",
        img: '/nl/work/lrh-videodrome.jpg' },
      { name: "Shadow People", match: ["Shadow People"], price: 10, stock: 5, online: true,
        title: "LRH Bootlegs – Shadow People",
        description: "Art toy by LRH Bootlegs (Leon Hart), UK.",
        img: '/nl/work/lrh-shadow-people.jpg' },
      { name: "Princess Mononoke – Kodama", match: ["Princess Mononoke – Kodama"], price: 10, stock: 5, online: true,
        title: "LRH Bootlegs – Princess Mononoke – Kodama",
        description: "Art toy by LRH Bootlegs (Leon Hart), UK. The blue one glows in the dark.",
        img: '/nl/work/lrh-princess-monoke-kodama.jpg' },
    ],
  },
  {
    artist: 'PICOCO',
    pieces: [
      // PICOCO's own prices (email 4 Nov 2026). Penny, 7 Nov: on the website as
      // PRE-ORDERS, ready in about a week. Delete `preorder` once they're in the shop.
      // 16 Nov 2026: arrived, pre-order tags taken off.
      { name: "SYNESTHESIA (1/1)", match: ["synesthesia"], price: 160, stock: 1, online: true,
        title: "PICOCO \u2013 SYNESTHESIA (one of a kind, 1/1)",
        description: "One-of-a-kind art toy by PICOCO.",
        img: '/nl/work/picoco-synesthesia.jpg' },
      { name: "PICOCO AFTERGLOW", match: ["afterglow"], price: 140, stock: 1, online: true,
        title: "PICOCO \u2013 AFTERGLOW (glow in the dark)",
        description: "Glow-in-the-dark art toy by PICOCO.",
        img: '/nl/work/picoco-afterglow.jpg' },
      { name: "PICOCO 1st", match: ["1st"], price: 115, stock: 2, online: true,
        title: "PICOCO \u2013 PICOCO 1st",
        description: "Art toy by PICOCO.",
        img: '/nl/work/picoco-1st-blue.jpg' },
    ],
  },
  {
    artist: 'Max Exotic',
    pieces: [
      // Penny's shelf prices, 9 Nov 2026. `imgs` = our own photos, always shown on the website (Penny, 9 Nov 2026).
      { name: "Pokémon fanzine (book)", match: ["fanzine"], price: 15, stock: 2, online: true,
        title: "Max Exotic \u2013 Pokémon fanzine (book)",
        description: "Pokémon fanzine by Max Exotic, Paris-based artist.",
        img: '/nl/work/maxexotic-pokemon-fanzine.jpg',
        imgs: ['/nl/work/maxexotic-pokemon-fanzine.jpg', '/nl/work/maxexotic-pokemon-fanzine-inside.jpg'] },
      { name: "Rug \u2013 plante verte", match: ["plante"], price: 139, stock: 1, online: true,
        title: "Max Exotic \u2013 Plante verte tufted rug",
        description: "Hand-tufted rug by Max Exotic, Paris-based artist.",
        img: '/nl/work/maxexotic-rug-plante-verte.jpg',
        imgs: ['/nl/work/maxexotic-rug-plante-verte.jpg'] },
      { name: "Rug \u2013 Bulbasaur", match: ["bulbasaur"], price: 104, stock: 1, online: true,
        title: "Max Exotic \u2013 Bulbasaur tufted rug",
        description: "Hand-tufted rug by Max Exotic, Paris-based artist.",
        img: '/nl/work/maxexotic-rug-bulbasaur.jpg',
        imgs: ['/nl/work/maxexotic-rug-bulbasaur.jpg'] },
    ],
  },
  {
    artist: 'KAMAKIRI',
    pieces: [
      // Penny, 10 Nov 2026: what's left in the shop, on the till under 13 KAMAKIRI
      // AND online. Shelf prices from the Add Stock list (Gabulien £35, akaoni £37).
      // Full names in `match` so "yellow" never picks up the yellow Magic Horse.
      { name: "Gabulien \u2013 yellow", match: ["Gabulien \u2013 yellow"], price: 35, stock: 1, sold: true, online: true, // sold 13 Dec 2026
        title: "KAMAKIRI \u2013 Gabulien (yellow)",
        description: "Sofubi by KAMAKIRI, Japan.",
        img: '/nl/work/kamakiri-gabulien-yellow.jpg' },
      { name: "Gabulien \u2013 blue", match: ["Gabulien \u2013 blue"], price: 35, stock: 2, online: true,
        title: "KAMAKIRI \u2013 Gabulien (blue)",
        description: "Sofubi by KAMAKIRI, Japan.",
        img: '/nl/work/kamakiri-gabulien-blue.jpg' },
      { name: "Gabulien \u2013 red", match: ["Gabulien \u2013 red"], price: 35, stock: 2, online: true,
        title: "KAMAKIRI \u2013 Gabulien (red)",
        description: "Sofubi by KAMAKIRI, Japan.",
        img: '/nl/work/kamakiri-gabulien-red.jpg' },
      { name: "Magic Horse \u2013 akaoni", match: ["akaoni"], price: 37, stock: 1, online: true,
        title: "KAMAKIRI \u2013 Magic Horse (akaoni, red oni)",
        description: "Sofubi by KAMAKIRI, Japan.",
        img: '/nl/work/kamakiri-magic-horse-akaoni.jpg' },
    ],
  },
  {
    artist: 'NO.517 Toy',
    pieces: [
      // Penny, 27 Nov 2026: 3 of each in the shop, on the till under 35 NO.517 Toy
      // AND online (KK gave permission 7 Nov). Penny's shop prices: bigger ones £42, small ones £32. Photos from KK's Drive folder.
      { name: "NAKED-Z (L)", match: ["NAKED-Z (L)"], price: 42, stock: 3, online: true,
        title: "NO.517 Toy \u2013 NAKED-Z (large)",
        description: "Sofubi by NO.517 Toy (KK Wang), Taiwan. Large NAKED-Z. Eyes and mouth turn, and the mosaic piece is held on with a magnet.",
        img: '/nl/work/no517-naked-z-l.jpg' },
      { name: "NAKED-Z (M)", match: ["NAKED-Z (M)"], price: 42, stock: 3, online: true,
        title: "NO.517 Toy \u2013 NAKED-Z (medium)",
        description: "Sofubi by NO.517 Toy (KK Wang), Taiwan. Medium NAKED-Z with arms up. Eyes and mouth turn, and the mosaic piece is held on with a magnet.",
        img: '/nl/work/no517-naked-z-m.jpg' },
      { name: "NAKED-Z (S)", match: ["NAKED-Z (S)"], price: 32, stock: 3, online: true,
        title: "NO.517 Toy \u2013 NAKED-Z (small)",
        description: "Sofubi by NO.517 Toy (KK Wang), Taiwan. Small NAKED-Z. Eyes and mouth turn, and the mosaic piece is held on with a magnet.",
        img: '/nl/work/no517-naked-z-s.jpg' },
      { name: "ZZ (M) blue", match: ["ZZ (M) blue"], price: 42, stock: 3, online: true,
        title: "NO.517 Toy \u2013 ZZ (medium, blue)",
        description: "Sofubi by NO.517 Toy (KK Wang), Taiwan. Medium blue ZZ: glows in the dark, eyes roll and the mouth moves.",
        img: '/nl/work/no517-zz-m-blue.jpg' },
      { name: "ZZ (S) blue", match: ["ZZ (S) blue"], price: 32, stock: 2, recount: 2, sold: true, online: true, // Penny bought one herself (27 Nov 2026); all sold 13 Dec 2026
        title: "NO.517 Toy \u2013 ZZ (small, blue)",
        description: "Sofubi by NO.517 Toy (KK Wang), Taiwan. Small blue ZZ: glows in the dark, eyes roll and the mouth moves.",
        img: '/nl/work/no517-zz-s-blue.jpg' },
      { name: "ET-Z green", match: ["ET-Z green"], price: 42, stock: 3, online: true,
        title: "NO.517 Toy \u2013 ET-Z (green)",
        description: "Sofubi by NO.517 Toy (KK Wang), Taiwan. Green ET-Z: glows in the dark, eyes roll and the mouth moves.",
        img: '/nl/work/no517-et-z-green.jpg' },
    ],
  },
  {
    artist: 'AstroToys',
    pieces: [
      // Andre's email, 3 Dec 2026: 2 NitroHainers on the way (with header cards
      // + stickers), artist price €100 (~£86) each. Penny: add 25% → £115 shelf
      // price (so Andre still gets ~£86 after the 25% commission). Penny: online
      // too (she's sure Andre won't mind).
      { name: "NitroHainer – Acid Edition", match: ["NitroHainer – Acid"], price: 115, stock: 1, online: true,
        title: "AstroToys – NitroHainer sofubi, Acid Edition (yellow & green)",
        img: '/nl/work/astrotoys-nitrohainer-acid.jpg' },
      { name: "NitroHainer – Rogue Edition", match: ["NitroHainer – Rogue"], price: 115, stock: 1, online: true,
        title: "AstroToys – NitroHainer sofubi, Rogue Edition (purple & green metallic)",
        img: '/nl/work/astrotoys-nitrohainer-rogue.jpg' },
    ],
  },
  {
    artist: 'Munchikinamo',
    pieces: [
      // Penny, 10 Nov 2026: one Namo Baby left (£30); Yurei sold out. Can badges
      // £2.99, 5 of each. Stickers waiting for a recount. On the till under
      // 19 Munchikinamo AND online.
      { name: "Namo Baby sofubi", match: ["namo baby sofubi", "namo baby sofbi"], price: 30, stock: 1, online: true, sold: true, // sold on the till 22 Nov 2026 (Penny), but it stayed on the website
        title: "Munchikinamo \u2013 Namo Baby sofubi",
        description: "Sofubi of Namo Baby, the heart monster, by Munchikinamo, Japan.",
        img: '/nl/work/munchikinamo-namo-baby-sofbi.jpg' },
      { name: "Silver Kojiki can badge", match: ["silver kojiki"], price: 2.99, stock: 5, online: true,
        title: "Munchikinamo \u2013 Silver Kojiki can badge",
        description: "Can badge by Munchikinamo, Japan.",
        img: '/nl/work/munchikinamo-silver-kojiki-badge.jpg' },
      { name: "Namo Baby can badge", match: ["namo baby can badge", "namo baby badge"], price: 2.99, stock: 5, online: true,
        title: "Munchikinamo \u2013 Namo Baby can badge",
        description: "Can badge of Namo Baby by Munchikinamo, Japan.",
        img: '/nl/work/munchikinamo-namo-baby-badge.jpg' },
    ],
  },
  {
    artist: 'Ofuton Heaven',
    pieces: [
      // Penny's stock check, 10 Nov 2026 (what's left in the shop). On the till
      // under 21 Ofuton Heaven AND online. Prices from the Add Stock list.
      // Korofi is "Corophy" on Ofuton's packing list.
      // Penny, 12 Nov 2026: the three without photos are off the website
      // (till only) until they're photographed; set online: true to bring back.
      { name: "Korofi \u2013 blue", match: ["korofi \u2013 blue", "corophy \u2013 blue"], price: 12, stock: 3, online: false,
        title: "Ofuton Heaven \u2013 Korofi (blue)",
        description: "Sofubi by Ofuton Heaven, Japan." },
      { name: "Korofi \u2013 red", match: ["korofi \u2013 red", "corophy \u2013 red"], price: 12, stock: 1, online: false,
        title: "Ofuton Heaven \u2013 Korofi (red)",
        description: "Sofubi by Ofuton Heaven, Japan." },
      { name: "Corochan melon cream soda", match: ["corochan"], price: 55, stock: 1, online: true,
        title: "Ofuton Heaven \u2013 Corochan (melon cream soda, green glitter)",
        description: "Sofubi by Ofuton Heaven, Japan.",
        img: '/nl/work/ofuton-corochan-green-glitter.jpg' },
      { name: "Tenshi Fukadume \u2013 green", match: ["tenshi"], price: 35, stock: 1, online: true,
        title: "Ofuton Heaven \u2013 Tenshi Fukadume (green)",
        description: "Sofubi by Ofuton Heaven, Japan.",
        img: '/nl/work/ofuton-tenshi-fukadume-green.jpg' },
      { name: "Slime being stepped on \u2013 purple", match: ["slime being stepped on \u2013 purple", "fumareru slime \u2013 purple"], price: 21, stock: 1, online: true,
        title: "Ofuton Heaven \u2013 Fumareru Slime (purple glitter)",
        description: "Sofubi by Ofuton Heaven, Japan: a slime being stepped on.",
        img: '/nl/work/ofuton-fumareru-slime-purple.jpg' },
      { name: "Slime being stepped on \u2013 orange", match: ["slime being stepped on \u2013 orange", "fumareru slime \u2013 orange"], price: 21, stock: 1, online: false,
        title: "Ofuton Heaven \u2013 Fumareru Slime (orange glitter)",
        description: "Sofubi by Ofuton Heaven, Japan: a slime being stepped on." },
    ],
  },
  {
    artist: 'NOSTALXIETY',
    pieces: [
      // Penny, 12 Nov 2026: £105 each. Packing list had 2 of each; the others
      // are going to be painted. Purple Bat Eater stays off the website until
      // it's photographed.
      // 18 Nov 2026: one sold for cash off the till, 1 left (Penny).
      { name: "Skeledog \u2013 purple", match: ["skeledog"], price: 105, stock: 2, recount: 1, online: true,
        title: "NOSTALXIETY \u2013 Skeledog (purple)",
        description: "Skeledog by RAULBAYO x NOSTALXIETY, Barcelona. Limited-edition sofubi, hand-poured in Japanese soft vinyl. 22cm tall.",
        img: '/nl/work/nostalxiety-skeledog-purple.jpg' },
      { name: "The Bat Eater \u2013 pink", match: ["bat eater \u2013 pink"], price: 105, stock: 1, online: true,
        title: "NOSTALXIETY \u2013 The Bat Eater, Prince of Darkness (pink)",
        description: "The Bat Eater \u2013 Prince of Darkness by RAULBAYO x NOSTALXIETY, Barcelona. Part icon, part bat, part kaiju. Limited to 20 per colour, hand-poured in Japanese soft vinyl. About 16 \u00d7 18cm.",
        img: '/nl/work/nostalxiety-bat-eater-pink.jpg' },
      { name: "The Bat Eater \u2013 purple", match: ["bat eater \u2013 purple"], price: 105, stock: 1, online: false,
        title: "NOSTALXIETY \u2013 The Bat Eater, Prince of Darkness (purple)",
        description: "The Bat Eater \u2013 Prince of Darkness by RAULBAYO x NOSTALXIETY, Barcelona. Part icon, part bat, part kaiju. Limited to 20 per colour, hand-poured in Japanese soft vinyl. About 16 \u00d7 18cm." },
    ],
  },
  {
    artist: 'For the Love of Old Toys',
    pieces: [
      // John Norwood, 17 Nov 2026: one of each; Cantina Crew is a set of 4 figures.
      // On the till under 39 For the Love of Old Toys AND online.
      { name: "Ugly Zilla", match: ["ugly zilla"], price: 40, stock: 1, online: true,
        title: "For the Love of Old Toys \u2013 Ugly Zilla",
        description: "Custom toy art by For the Love of Old Toys: pop-culture mashups rooted in nostalgia, gross-out humour and vintage horror. One of a kind.",
        img: '/nl/work/ftloot-ugly-zilla.jpg' },
      { name: "Cantina Crew \u2013 set of 4", match: ["cantina crew"], price: 100, stock: 1, online: true,
        title: "For the Love of Old Toys \u2013 Cantina Crew (set of 4 figures)",
        description: "A set of four alien figures by For the Love of Old Toys, sold together. Custom toy art rooted in nostalgia and Saturday morning cartoons.",
        img: '/nl/work/ftloot-cantina-crew.jpg' },
      { name: "Big Gill", match: ["big gill"], price: 50, stock: 1, online: true,
        title: "For the Love of Old Toys \u2013 Big Gill",
        description: "Big Gill, a neon green gill-monster by For the Love of Old Toys. Custom toy art rooted in vintage horror. One of a kind.",
        img: '/nl/work/ftloot-big-gill.jpg' },
      { name: "Bellowing Bob", match: ["bellowing bob"], price: 40, stock: 1, online: true, sold: true, // sold 22 Nov 2026 (Penny)
        title: "For the Love of Old Toys \u2013 Bellowing Bob",
        description: "Bellowing Bob by For the Love of Old Toys: gross-out custom toy art. One of a kind.",
        img: '/nl/work/ftloot-bellowing-bob.jpg' },
    ],
  },
  {
    artist: 'Die Darling',
    pieces: [
      // David G. Taylor's 22 Nov 2026 stock list: A3 signed limited-edition
      // giclée prints, £65 each (Penny, 22 Dec 2026; were £85). Till only, NOT online (Penny, 23 Nov 2026:
      // too hard to post). Match words are unique so none finds another print.
      { name: "Destroy the Patriarchy", match: ["patriarchy"], price: 65, stock: 1 },
      { name: "Plaid of Frankenstein", match: ["plaid"], price: 65, stock: 1 },
      { name: "Bride-head Revisited", match: ["bride-head", "bridehead"], price: 65, stock: 1 },
      { name: "You Stole my Heart", match: ["stole"], price: 65, stock: 1 },
      { name: "Night of the Living Dead", match: ["living dead"], price: 65, stock: 1 },
      { name: "Grady Twins – Scene One", match: ["scene one"], price: 65, stock: 1 },
      { name: "Grady Twins – Scene Two (Play with us, Danny)", match: ["scene two"], price: 65, stock: 2 },
      { name: "TV-OD", match: ["tv-od", "tvod"], price: 65, stock: 2 },
      { name: "A Clockwork Orange", match: ["clockwork"], price: 65, stock: 2 },
      { name: "Sardines", match: ["sardines"], price: 65, stock: 2 },
      { name: "Jordan: Destroy", match: ["jordan"], price: 65, stock: 2 },
    ],
  },
  {
    artist: 'Coco Studios',
    pieces: [
      // Penny, 24 Nov 2026. Till only (not online).
      { name: "Tanazine", match: ["tanazine"], price: 12, stock: 10 },
      { name: "Goblin Volume 1 card pack", match: ["goblin volume 1"], price: 15, stock: 5 },
      { name: "Goblin Volume 2 card pack", match: ["goblin volume 2"], price: 15, stock: 5 },
      { name: "Predator card pack", match: ["predator"], price: 15, stock: 5 },
      { name: "Classic Volume 1 card pack", match: ["classic volume 1"], price: 15, stock: 5 },
      { name: "Classic Volume 2 card pack", match: ["classic volume 2"], price: 15, stock: 5 },
      { name: "Toto Bunny zine", match: ["toto bunny zine"], price: 16, stock: 10 },
      { name: "Toto Bunny plushie", match: ["toto bunny plush"], price: 22, stock: 5 },
    ],
  },
  {
    artist: 'OK!BOT',
    pieces: [
      // Penny, 2 Dec 2026. Jim's price. Till only (no photo yet).
      { name: "Baby Cheesus hanging ornament", match: ["baby cheesus"], price: 11.99, stock: 10 },
    ],
  },
  {
    artist: 'twobeansago',
    pieces: [
      // Penny, 17 Dec 2026. Till only. Names, prices and counts from Kim's
      // "Stock list Nov - Dec 2026" (2 Nov email). Penny is doing a stock
      // check next: use `recount` / `sold` to fix the counts after it.
      // Keyrings and the 11 Dec stickers still to add (no prices/counts yet).
      { name: "Trauma Dumpling sticker", match: ["trauma dumpling sticker"], price: 3, stock: 2, online: true,
        title: "twobeansago – Trauma Dumpling sticker", category: "Art", img: "/nl/work/twobeans-trauma-dumpling.jpg",
        description: "Vinyl sticker, original art by twobeansago." },
      { name: "Survived a Migraine sticker", match: ["survived a migraine sticker"], price: 3, stock: 6 },
      { name: "Revive Me with Pizza sticker", match: ["revive me with pizza sticker"], price: 3, stock: 4 },
      { name: "Mmm Soft Pillows sticker", match: ["mmm soft pillows sticker"], price: 3, stock: 4 },
      { name: "Tea Time Anytime sticker", match: ["tea time anytime sticker"], price: 3, stock: 4 },
      { name: "What Have Udon sticker", match: ["what have udon sticker"], price: 3, stock: 2, online: true,
        title: "twobeansago – What Have Udon sticker", category: "Art", img: "/nl/work/twobeans-what-have-udon.jpg",
        description: "Vinyl sticker, original art by twobeansago." },
      { name: "We Eat at Dawn sticker", match: ["we eat at dawn sticker"], price: 3, stock: 5 },
      { name: "Feed Yourself sticker", match: ["feed yourself sticker"], price: 3, stock: 2, online: true,
        title: "twobeansago – Feed Yourself sticker", category: "Art", img: "/nl/work/twobeans-feed-yourself.jpg",
        description: "Vinyl sticker, original art by twobeansago." },
      { name: "Is That Necessary sticker", match: ["is that necessary sticker"], price: 3, stock: 5 },
      { name: "Cat Sticker Poke sticker", match: ["cat sticker poke sticker"], price: 3, stock: 2, online: true,
        title: "twobeansago – Cat Sticker Poke sticker", category: "Art", img: "/nl/work/twobeans-poking-cat.jpg",
        description: "Vinyl sticker, original art by twobeansago." },
      { name: "Out For Vengeance sticker", match: ["out for vengeance sticker"], price: 3, stock: 5 },
      { name: "I Got This sticker", match: ["i got this sticker"], price: 3, stock: 4 },
      { name: "Minor Inconvenience sticker", match: ["minor inconvenience sticker"], price: 3, stock: 5 },
      { name: "Fight Face On (strawberry) sticker", match: ["fight face on (strawberry) sticker"], price: 3, stock: 4 },
      { name: "No People Pleasing sticker", match: ["no people pleasing sticker"], price: 3, stock: 4 },
      { name: "Working On My Future sticker", match: ["working on my future sticker"], price: 3, stock: 5 },
      { name: "Participation Award sticker", match: ["participation award sticker"], price: 3, stock: 5 },
      // Keyrings: £8, 2 each, online too (Penny, 17 Dec 2026).
      { name: "I'm So Cultured keyring", match: ["i'm so cultured keyring"], price: 8, stock: 2, online: true,
        title: "twobeansago – I'm So Cultured keyring", category: "Art", img: "/nl/work/twobeans-im-so-cultured.jpg",
        description: "Single-sided acrylic keychain, original art by twobeansago." },
      { name: "Feed Yourself keyring", match: ["feed yourself keyring"], price: 8, stock: 2, online: true,
        title: "twobeansago – Feed Yourself keyring", category: "Art", img: "/nl/work/twobeans-feed-yourself-keyring.jpg",
        description: "Single-sided acrylic keychain, original art by twobeansago." },
      { name: "Shower Was Good keyring", match: ["shower was good keyring"], price: 8, stock: 2, online: true,
        title: "twobeansago – Shower Was Good keyring", category: "Art", img: "/nl/work/twobeans-shower-was-good.jpg",
        description: "Single-sided acrylic keychain, original art by twobeansago." },
      { name: "Ding Dong Shut Your Mouth keyring", match: ["ding dong shut your mouth keyring"], price: 8, stock: 2, online: true,
        title: "twobeansago – Ding Dong Shut Your Mouth keyring", category: "Art", img: "/nl/work/twobeans-ding-dong.jpg",
        description: "Single-sided acrylic keychain, original art by twobeansago." },
      { name: "Fight Face On keyring", match: ["fight face on keyring"], price: 8, stock: 2, online: true,
        title: "twobeansago – Fight Face On keyring", category: "Art", img: "/nl/work/twobeans-fight-face-on.jpg",
        description: "Single-sided acrylic keychain, original art by twobeansago." },
      { name: "Working On My Future keyring", match: ["working on my future keyring"], price: 8, stock: 2, online: true,
        title: "twobeansago – Working On My Future keyring", category: "Art", img: "/nl/work/twobeans-working-on-my-future.jpg",
        description: "Single-sided acrylic keychain, original art by twobeansago." },
      { name: "I'm Just a Potato sticker pack", match: ["i'm just a potato sticker pack"], price: 7, stock: 10 },
      { name: "Xmas Chaos Goblin sticker pack", match: ["xmas chaos goblin sticker pack"], price: 7, stock: 10 },
      { name: "Frog Friend sticker pack", match: ["frog friend sticker pack"], price: 7, stock: 10 },
      { name: "Good Goblins sticker pack", match: ["good goblins sticker pack"], price: 7, stock: 10 },
    ],
  },
  {
    artist: 'The Grumblets',
    pieces: [
      // Anil's parcel, 23 Nov 2026 (Penny, 24 Nov 2026: put them on the till).
      // Till only for now. One of the 9 is Penny's own: lower that count with
      // `recount` once she says which.
      // Penny, 25 Nov 2026: sold the orange Grumbe (yellow face, silver ears)
      // and the green Mini Grumbe with orange ears (Pumpkin Seed).
      // Penny, 15 Dec 2026: the blue Grumbe (Electric Blue) and the yellow/black
      // Grumbella (Bumble) now online as their own choices, so the shared
      // "Grumbe 8cm" / "Grumbella 8cm" counts drop by one each.
      { name: "Grumbe 8cm", match: ["grumbe 8cm"], price: 50, stock: 5, recount: 3 },
      { name: "Mini Grumbe 5cm", match: ["mini grumbe"], price: 30, stock: 2, recount: 1 },
      { name: "Grumbella 8cm", match: ["grumbella 8cm"], price: 40, stock: 2, recount: 1 },
      { name: "Electric Blue Grumbe", match: ["electric blue"], price: 50, stock: 1, online: true,
        title: "The Grumblets \u2013 Grumbe Electric Blue",
        description: "Hand-cast resin Grumbe by The Grumblets (Anil), about 8 cm tall.",
        img: '/nl/work/grumblets-grumbe-blue.jpg' },
      { name: "Bumble Grumbella", match: ["bumble"], price: 40, stock: 1, online: true,
        title: "The Grumblets \u2013 Grumbella Bumble",
        description: "Hand-cast resin Grumbella by The Grumblets (Anil), about 8 cm tall.",
        img: '/nl/work/grumblets-grumbella-yellow.jpg' },
    ],
  },
  {
    artist: 'Bozo Robo',
    // Penny, 16 Dec 2026: Kick Nazis tees, £28, on the 50 Bozo Robo till button
    // and online (sizes grouped into one product). M ×2, XXL ×1; 3XL sold.
    pieces: [
      { name: 'Kick Nazis tee black – M', match: ['Kick Nazis tee black – M'], price: 28, stock: 2, online: true,
        group: 'Bozo Robo – Kick Nazis tee · black', size: 'M', category: 'T-shirts',
        img: '/nl/work/bozo-robo-kick-nazis-black.jpg',
        description: 'Kick Nazis t-shirt by Bozo Robo, black, size M.' },
      { name: 'Kick Nazis tee black – XXL', match: ['Kick Nazis tee black – XXL'], price: 28, stock: 1, online: true,
        group: 'Bozo Robo – Kick Nazis tee · black', size: 'XXL', category: 'T-shirts',
        img: '/nl/work/bozo-robo-kick-nazis-black.jpg',
        description: 'Kick Nazis t-shirt by Bozo Robo, black, size XXL.' },
      { name: 'Kick Nazis tee black – 3XL', match: ['Kick Nazis tee black – 3XL'], price: 28, stock: 1, online: true, sold: true,
        group: 'Bozo Robo – Kick Nazis tee · black', size: '3XL', category: 'T-shirts',
        img: '/nl/work/bozo-robo-kick-nazis-black.jpg',
        description: 'Kick Nazis t-shirt by Bozo Robo, black, size 3XL.' },
    ],
  },
  {
    artist: 'Shogun Tapes',
    // Penny's stock check for selling online, 25 Nov 2026. One choice per
    // size on the 42 Shogun Tapes till button; on the website the sizes of
    // each design + colour are grouped into one product (`group`) with a
    // size picker. Price: SHOGUN_TEE_PRICE above (still to come from Penny);
    // until it's set, "Put artist pieces on the website & till" skips them.
    pieces: shogunTees([
      ['Rider', 'yellow', ['M', 'L', 'XL'], '/nl/work/shogun-tapes-rider-yellow.jpg'],
      ['Rider', 'white', ['M', 'L'], '/nl/work/shogun-tapes-rider-white.jpg'],
      ['Boombox', 'purple', ['M', 'L'], '/nl/work/shogun-tapes-boombox-purple.jpg'],
      ['Boombox', 'white', ['M', 'XL'], null],
      ['Nabe hot pot', 'blue', ['M', 'L'], null],
      ['Nabe hot pot', 'white', ['L'], '/nl/work/shogun-tapes-nabe-white.jpg'],
      ['Dancers', 'khaki', ['L', 'XL'], '/nl/work/shogun-tapes-dancers-olive.jpg'],
      ['Dancers', 'grey', ['M', 'L'], null],
      ['Dancers', 'maroon', ['M', 'XL'], '/nl/work/shogun-tapes-dancers-burgundy.jpg'],
      ['TLC', 'white', ['S', 'M'], '/nl/work/shogun-tapes-tlc-white.jpg'],
    ]),
  },
  {
    artist: 'DARUMO',
    pieces: [
      // Darumo / DRMO packing list (her xlsx): 10 pieces, £25 each. Till only
      // at first; Penny, 12 Dec 2026 (later): the 5cm ones online too (the 3cm
      // pairs have no photos yet, so till only). The big (5cm) black one with the pink
      // face sold in the shop (Penny, 12 Dec 2026).
      { name: "5cm red", match: ["5cm red"], price: 25, stock: 2, online: true,
        title: "Darumo \u2013 daruma 5cm (red)",
        description: "Little daruma art toy by Darumo (DRMO), Japan. About 5 cm tall.",
        img: '/nl/work/drmo-red.jpg' },
      { name: "5cm blue", match: ["5cm blue"], price: 25, stock: 2, online: true,
        title: "Darumo \u2013 daruma 5cm (blue)",
        description: "Little daruma art toy by Darumo (DRMO), Japan. About 5 cm tall.",
        img: '/nl/work/drmo-blue.jpg' },
      { name: "5cm white", match: ["5cm white"], price: 25, stock: 1, online: true,
        title: "Darumo \u2013 daruma 5cm (white)",
        description: "Little daruma art toy by Darumo (DRMO), Japan. About 5 cm tall.",
        img: '/nl/work/drmo-white.jpg' },
      { name: "5cm black", match: ["5cm black"], price: 25, stock: 1, sold: true },
      { name: "3cm pair – red & blue", match: ["pair – red"], price: 25, stock: 2 },
      { name: "3cm pair – white & black", match: ["pair – white"], price: 25, stock: 2 },
    ],
  },
  {
    artist: 'Doppel Toys',
    pieces: [
      // Doppel Toy delivery note DN_KT261208 (8 Dec 2026), Penny 13–14 Dec 2026.
      // Online too from 15 Dec 2026 (Penny: put one of each up for sale).
      // Photos are theirs (Drive folder, 14 Dec), ready for when they go online.
      { name: "Slasher Dahlia: Lobby Manager", match: ["Lobby Manager"], price: 38, stock: 1, online: true,
        title: "Doppel Toy \u2013 Slasher Dahlia: Lobby Manager", img: '/nl/work/doppel-lobby-manager.jpg' },
      { name: "Slasher Wendy: Baker", match: ["Baker"], price: 48, stock: 1, online: true,
        title: "Doppel Toy \u2013 Slasher Wendy: Baker", img: '/nl/work/doppel-baker.jpg' },
      { name: "Slasher Dahlia: Cake Shop Mascot", match: ["Cake Shop Mascot"], price: 38, stock: 2, online: true,
        title: "Doppel Toy \u2013 Slasher Dahlia: Cake Shop Mascot", img: '/nl/work/doppel-cake-shop-mascot.jpg' },
      { name: "Slasher Wendy: Prisoner 113", match: ["Prisoner 113"], price: 48, stock: 2, online: true,
        title: "Doppel Toy \u2013 Slasher Wendy: Prisoner 113", img: '/nl/work/doppel-prisoner-113.jpg' },
      { name: "Slasher Dahlia: Prisoner 114", match: ["Prisoner 114"], price: 38, stock: 2, online: true,
        title: "Doppel Toy \u2013 Slasher Dahlia: Prisoner 114", img: '/nl/work/doppel-prisoner-114.jpg' },
      { name: "Clear Dahlia Neko Yuzu Soda", match: ["Yuzu Soda"], price: 38, stock: 2, online: true,
        title: "Doppel Toy \u2013 Clear Dahlia Neko Yuzu Soda", img: '/nl/work/doppel-yuzu-soda.jpg' },
    ],
  },
  {
    artist: 'Fako',
    pieces: [
      // Fako's stock list form (18 Dec 2026): 7 Hate Balls, 1 each, all to sell online too.
      // "Pink" is named "Pink (solid)" on the till so it can't be mixed up with "Purple/pink marbled".
      { name: "Glow in the dark", match: ["glow in the dark"], price: 50, stock: 1, online: true,
        title: "Fako \u2013 Hate Ball (glow in the dark)", description: "Hate Ball by Fako (@welovefako): a snarling monster head with YOU STINK in its teeth.",
        img: '/nl/work/fako-glow.jpg' },
      { name: "Meat", match: ["meat"], price: 60, stock: 1, online: true,
        title: "Fako \u2013 Hate Ball (meat)", description: "Hate Ball by Fako (@welovefako): a snarling monster head with YOU STINK in its teeth.",
        img: '/nl/work/fako-meat.jpg' },
      { name: "Clear green", match: ["clear green"], price: 50, stock: 1, online: true,
        title: "Fako \u2013 Hate Ball (clear green)", description: "Hate Ball by Fako (@welovefako): a snarling monster head with YOU STINK in its teeth.",
        img: '/nl/work/fako-clear-green.jpg' },
      { name: "Green marbled", match: ["green marbled"], price: 50, stock: 1, online: true,
        title: "Fako \u2013 Hate Ball (green marbled)", description: "Hate Ball by Fako (@welovefako): a snarling monster head with YOU STINK in its teeth.",
        img: '/nl/work/fako-green-marbled.jpg' },
      { name: "Purple/pink marbled", match: ["purple/pink"], price: 50, stock: 1, online: true,
        title: "Fako \u2013 Hate Ball (purple/pink marbled)", description: "Hate Ball by Fako (@welovefako): a snarling monster head with YOU STINK in its teeth.",
        img: '/nl/work/fako-purple-pink.jpg' },
      { name: "Pink (solid)", match: ["pink (solid)"], price: 50, stock: 1, online: true,
        title: "Fako \u2013 Hate Ball (pink)", description: "Hate Ball by Fako (@welovefako): a snarling monster head with YOU STINK in its teeth.",
        img: '/nl/work/fako-pink.jpg' },
      { name: "Blue marbled glow", match: ["blue marbled glow"], price: 50, stock: 1, online: true,
        title: "Fako \u2013 Hate Ball (blue marbled glow)", description: "Hate Ball by Fako (@welovefako): a snarling monster head with YOU STINK in its teeth.",
        img: '/nl/work/fako-blue-glow.jpg' },
    ],
  },
  {
    artist: 'DSG-BLITZ',
    pieces: [
      // Pufferfish ("GLOBO") from his 14 Dec 2026 email: file names give the count
      // and price (Globo 1-3 x2, Globo 4-5 x1). Penny, 15 Dec 2026: online and
      // on the till at £16 each; till choices named by colour so they're easy to pick. Corydoras and plecos still to come (his photos are too big).
      { name: "Brown, white spots pufferfish", match: ["Globo 1", "brown, white spots pufferfish"], price: 16, stock: 2, online: true,
        title: "DSG-BLITZ \u2013 pufferfish Globo 1 (brown, white spots)",
        description: "Hand-painted 3D printed resin pufferfish by DSG-BLITZ, Chile. Airbrushed, brush-painted and varnished.",
        img: '/nl/work/dsg-blitz-globo-1.jpg' },
      { name: "Olive, white stripes pufferfish", match: ["Globo 2", "olive, white stripes pufferfish"], price: 16, stock: 2, online: true,
        title: "DSG-BLITZ \u2013 pufferfish Globo 2 (olive, white stripes)",
        description: "Hand-painted 3D printed resin pufferfish by DSG-BLITZ, Chile. Airbrushed, brush-painted and varnished.",
        img: '/nl/work/dsg-blitz-globo-2.jpg' },
      { name: "Yellow, purple spots pufferfish", match: ["Globo 3", "yellow, purple spots pufferfish"], price: 16, stock: 2, online: true,
        title: "DSG-BLITZ \u2013 pufferfish Globo 3 (yellow, purple spots)",
        description: "Hand-painted 3D printed resin pufferfish by DSG-BLITZ, Chile. Airbrushed, brush-painted and varnished.",
        img: '/nl/work/dsg-blitz-globo-3.jpg' },
      { name: "Grey, white dots pufferfish", match: ["Globo 4", "grey, white dots pufferfish"], price: 16, stock: 1, online: true,
        title: "DSG-BLITZ \u2013 pufferfish Globo 4 (grey, white dots)",
        description: "Hand-painted 3D printed resin pufferfish by DSG-BLITZ, Chile. Airbrushed, brush-painted and varnished.",
        img: '/nl/work/dsg-blitz-globo-4.jpg' },
      { name: "Grey, orange spots pufferfish", match: ["Globo 5", "grey, orange spots pufferfish"], price: 16, stock: 1, online: true,
        title: "DSG-BLITZ \u2013 pufferfish Globo 5 (grey, orange spots)",
        description: "Hand-painted 3D printed resin pufferfish by DSG-BLITZ, Chile. Airbrushed, brush-painted and varnished.",
        img: '/nl/work/dsg-blitz-globo-5.jpg' },
    ],
  },
  {
    artist: 'Yuck Trading Co.',
    pieces: [
      // Packing list in Andy's 27 Nov and 6 Dec 2026 emails: 1 of each, £50. Penny, 21 Dec 2026: online and on the till.
      { name: "Ultra Yeti Autumn", match: ["ultra yeti autumn"], price: 50, stock: 1, online: true,
        title: "Yuck Trading Co. \u2013 Ultra Yeti (Autumn)", description: "Ultra Yeti by Yuck Trading Co. (Mister Yuck, USA). Soft vinyl, produced in Japan, sculpted and painted by Mister Yuck himself.",
        img: '/nl/work/yuck-ultra-yeti-autumn.jpg' },
      { name: "Ultra Yeti Winter", match: ["ultra yeti winter"], price: 50, stock: 1, online: true,
        title: "Yuck Trading Co. \u2013 Ultra Yeti (Winter)", description: "Ultra Yeti by Yuck Trading Co. (Mister Yuck, USA). Soft vinyl, produced in Japan, sculpted and painted by Mister Yuck himself.",
        img: '/nl/work/yuck-ultra-yeti-winter.jpg' },
      { name: "Ultra Yeti Ugly Grump", match: ["ultra yeti ugly grump"], price: 50, stock: 1, online: true,
        title: "Yuck Trading Co. \u2013 Ultra Yeti (Ugly Grump)", description: "Ultra Yeti by Yuck Trading Co. (Mister Yuck, USA). Soft vinyl, produced in Japan, sculpted and painted by Mister Yuck himself.",
        img: '/nl/work/yuck-ultra-yeti-grump.jpg' },
    ],
  },
];


// Items once listed above and since taken back off the website (kept off
// online if they were already made in Square).
export const RETIRED_ONLINE_ITEMS = [];
