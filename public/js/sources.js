// The research behind each rule. Every rule in engine.js points at one of these.
// "fact" is a short paraphrase of what the source says.

export const SOURCES = {
  plan: {
    rule: 'Saved looks rank higher',
    fact: 'These are the outfits from your winter plan, checked against the rules below.',
    name: 'Your winter outfit plan',
    url: null,
  },
  leather: {
    rule: 'A leather watch strap follows the shoes',
    fact: 'With a leather strap, use your shoes as the reference for its colour. A metal bracelet works with brown or black shoes.',
    name: 'Art of Manliness',
    url: 'https://www.artofmanliness.com/style/accessories/matching-your-watch-with-your-clothes/',
  },
  leatherRelaxed: {
    rule: 'Matching leathers matters most when dressed up',
    fact: 'Stylists still match leathers for business and formal clothes, but treat it as flexible for casual outfits. So the app blocks it with dress shoes and only lowers the score otherwise.',
    name: 'Real Men Real Style',
    url: 'https://www.realmenrealstyle.com/stupid-style-rules/',
  },
  silver: {
    rule: 'Steel watches go with anything',
    fact: 'Silver watches suit black, grey and blue clothes best, and metal works with either shoe colour.',
    name: 'Art of Manliness',
    url: 'https://www.artofmanliness.com/style/accessories/matching-your-watch-with-your-clothes/',
  },
  sporty: {
    rule: 'Sporty straps stay casual',
    fact: 'A sports watch on a rubber strap looks right with casual clothes but out of place with a suit.',
    name: 'Real Men Real Style',
    url: 'https://www.realmenrealstyle.com/match-watch-to-outfit/',
  },
  blackPants: {
    rule: 'Black pants take black shoes',
    fact: 'The darker the pants, the darker the shoes. With black tailored trousers, brown shoes of any shade are swapped for black.',
    name: 'Ape to Gentleman',
    url: 'https://www.apetogentleman.com/trousers-shoes-matching/',
  },
  tanNavy: {
    rule: 'Tan shoes with navy are the casual option',
    fact: 'Navy with tan shoes is the most casual way to wear navy, suited to smart-casual daytime events. Some stylists avoid it entirely.',
    name: "Men's Wearhouse",
    url: 'https://www.menswearhouse.com/blog/how-tos/navy-suit-with-brown-shoes/',
  },
  dressJeans: {
    rule: 'Dress shoes only with dark jeans',
    fact: 'Dress shoes can work with jeans for smart-casual looks, but only with dark, well-fitting jeans. Black jeans work best.',
    name: 'Shoe Zone',
    url: 'https://www.shoezone.com/Mens/Shoes/What-Shoes-To-Wear-With-Jeans',
  },
  formality: {
    rule: 'Keep pieces at a similar formality',
    fact: 'Work out how casual or dressy each piece is, then wear it with other pieces at a similar level.',
    name: 'Effortless Gent',
    url: 'https://effortlessgent.com/spectrum-style-formality-mix-match-casual-dressy-clothes',
  },
  contrast: {
    rule: 'Keep a dark anchor, avoid all-pale outfits',
    fact: 'The eye should clearly see two colours in balance. On paler skin, lots of very light colours tends to look washed out.',
    name: 'Mr Porter',
    url: 'https://www.mrporter.com/en-it/journal/fashion/how-to-wear-bold-colour-770058',
  },
  camel: {
    rule: 'Camel works with black jeans, light jeans and green',
    fact: 'A camel jacket pairs well with light-blue jeans or washed black jeans, with white, cream or black on top.',
    name: 'Permanent Style',
    url: 'https://www.permanentstyle.com/?p=111552',
  },
  olive: {
    rule: 'Olive and camel go together',
    fact: 'Olive is a warm, near-neutral shade that pairs with neutrals and other earthy colours.',
    name: 'SuitShop',
    url: 'https://suitshop.com/products/mens-olive-green-suit-jacket',
  },
  red: {
    rule: 'Red stands out against black or denim',
    fact: 'Wear red with black, grey or denim so the colour takes centre stage.',
    name: 'Selfridges',
    url: 'https://www.selfridges.com/HK/en/cat/mens/clothing/coats-jackets/mens-red-jackets-f/',
  },
  blackCoat: {
    rule: 'A black overcoat goes with everything',
    fact: 'Black is the safest overcoat colour: it pairs with anything and dresses up or down.',
    name: 'ASOS',
    url: 'https://www.asos.com/men/fashion-feed/2025_12_22-mon/how-to-style-wool-overcoats',
  },
  denim: {
    rule: 'Double denim needs contrast',
    fact: 'All-over denim needs contrast, such as light blue jeans with a darker denim shirt.',
    name: 'FashionBeans',
    url: 'https://www.fashionbeans.com/2017/6-double-denim-combinations-that-work/',
  },
  collar: {
    rule: 'Which shirts go under which sweaters',
    fact: 'The foolproof combination is a white or light blue shirt under a solid crewneck. Pair a patterned shirt with a solid sweater, and keep the collar inside a crewneck.',
    name: "Men's Wearhouse",
    url: 'https://www.menswearhouse.com/blog/guidelines/sweater-over-dress-shirt/',
  },
  suede: {
    rule: 'No suede in snow',
    fact: 'Suede copes with rain if protected, but is not advised in snow. Road salt also stains and dries leather and suede.',
    name: 'Put This On',
    url: 'https://www.putthison.com/?p=18585',
  },
  weather: {
    rule: 'Dress for the weather',
    fact: 'Your own call: no going out without a jacket in winter, the denim jacket is too light for a Fredericton winter, and only waterproof boots and coats go out in slush.',
    name: 'Common sense',
    url: null,
  },
  occasion: {
    rule: 'Dress for the occasion',
    fact: 'Interviews get the most formal pieces you own; everyday leaves dress pants and dress shoes at home.',
    name: 'Your winter outfit plan',
    url: null,
  },
  comfort: {
    rule: 'The Clarks hurt',
    fact: 'You said the tan Clarks are uncomfortable, so they only come out for sit-down events.',
    name: 'You',
    url: null,
  },
};
