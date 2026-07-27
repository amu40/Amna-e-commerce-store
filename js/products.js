/* ============================================================
   products.js — product catalogue
   Products are generated at runtime from a manifest of real
   product photography shipped in /Images. Nothing is hardcoded
   into the HTML — the grids are rendered entirely by JS.
   ============================================================ */
const Products = (() => {

  const CATEGORIES = [
    { slug: 'necklace', name: 'Necklaces', folder: 'Necklace' },
    { slug: 'ring',     name: 'Rings',     folder: 'Rings' },
    { slug: 'earring',  name: 'Earrings',  folder: 'Earings' },
    { slug: 'bracelet', name: 'Bracelets', folder: 'Bracelets' },
    { slug: 'pendant',  name: 'Pendants',  folder: 'Pendants' },
    { slug: 'set',      name: 'Bridal Sets', folder: 'Sets' },
    { slug: 'crown',    name: 'Crowns',    folder: 'Head Crown' },
    { slug: 'brooch',   name: 'Brooches',  folder: 'Broach' },
  ];

  const COLOR_HEX = {
    black: '#232323', blue: '#3B5A8A', green: '#4C6B4F', red: '#8C3A3A', white: '#EDEAE1'
  };

  // real files on disk — [material, categorySlug, color, filename]
  const MANIFEST = [
    ['Diamond','bracelet','green','Diamond-green-bracelet.jpg'],
    ['Diamond','bracelet','black','diamond-black-bracelet.jpg'],
    ['Diamond','bracelet','blue','diamond-blue-bracelet.JPG'],
    ['Diamond','bracelet','red','diamond-red-bracelet.jpg'],
    ['Diamond','bracelet','white','diamond-white-bracelet.jpg'],
    ['Diamond','brooch','black','diamond-black-brooch.jpg'],
    ['Diamond','brooch','blue','diamond-blue-brooch.jpg'],
    ['Diamond','brooch','green','diamond-green-brooch.jpg'],
    ['Diamond','brooch','red','diamond-red-brooch.jpg'],
    ['Diamond','brooch','white','diamond-white-brooch.webp'],
    ['Diamond','earring','black','diamond-black-earings.jpg'],
    ['Diamond','earring','blue','diamond-blue-earings.jpg'],
    ['Diamond','earring','green','diamond-green-earings.jpg'],
    ['Diamond','earring','red','diamond-red-earings.webp'],
    ['Diamond','earring','white','diamond-white-earings.webp'],
    ['Diamond','crown','black','diamond-black-crown.jpg'],
    ['Diamond','crown','blue','diamond-blue-crown.jpg'],
    ['Diamond','crown','green','diamond-green-crown.webp'],
    ['Diamond','crown','red','diamond-red-crown.webp'],
    ['Diamond','crown','white','diamond-white-crown.jpg'],
    ['Diamond','necklace','black','diamond-black-necklace.jpg'],
    ['Diamond','necklace','blue','diamond-blue-necklace.jpg'],
    ['Diamond','necklace','green','diamond-green-necklace.jpg'],
    ['Diamond','necklace','red','diamond-red-necklace.jpg'],
    ['Diamond','necklace','white','diamond-white-necklace.webp'],
    ['Diamond','pendant','black','diamond-black-pendant.jpg'],
    ['Diamond','pendant','blue','diamond-blue-pendant.webp'],
    ['Diamond','pendant','green','diamond-green-pendant.webp'],
    ['Diamond','pendant','red','diamond-red-necklace.jpg'],
    ['Diamond','pendant','white','diamond-white-pendant.jpg'],
    ['Diamond','ring','black','diamond-black-ring.jpg'],
    ['Diamond','ring','blue','diamond-blue-earing.webp'],
    ['Diamond','ring','green','diamond-green-ring.jpg'],
    ['Diamond','ring','red','diamond-red-ring.webp'],
    ['Diamond','ring','white','diamond-white-ring.jpg'],
    ['Diamond','set','black','diamond-black-set.jpg'],
    ['Diamond','set','blue','diamond-blue-set.jpg'],
    ['Diamond','set','green','diamond-green-set.webp'],
    ['Diamond','set','red','diamond-red-set.jpg'],
    ['Diamond','set','white','diamond-white-set.jpg'],
    ['Gold','bracelet','black','gold-black-bracelet.webp'],
    ['Gold','bracelet','blue','gold-blue-bracelet.webp'],
    ['Gold','bracelet','green','gold-green-bracelet.webp'],
    ['Gold','bracelet','red','gold-red-bracelet.png'],
    ['Gold','bracelet','white','gold-white-bracelet.jpg'],
    ['Gold','brooch','black','gold-black-brooch.jpg'],
    ['Gold','brooch','blue','gold-blue-brooch.webp'],
    ['Gold','brooch','green','gold-green-brooch.webp'],
    ['Gold','brooch','red','gold-red-brooch.webp'],
    ['Gold','brooch','white','gold-white-brooch.webp'],
    ['Gold','earring','green','gold-green-earings.jpg'],
    ['Gold','earring','red','gold-red-earings.webp'],
    ['Gold','earring','white','gold-white-earings.webp'],
    ['Gold','crown','black','gold-black-crown.webp'],
    ['Gold','crown','blue','gold-blue-crown.webp'],
    ['Gold','crown','green','gold-green-crown.webp'],
    ['Gold','crown','red','gold-red-crown.webp'],
    ['Gold','crown','white','gold-white-crown.jpg'],
    ['Gold','necklace','black','gold-black-necklace.jpg'],
    ['Gold','necklace','blue','gold-blue-necklace.jpg'],
    ['Gold','necklace','green','gold-green-necklace.jpg'],
    ['Gold','necklace','red','gold-red-necklace.jpg'],
    ['Gold','necklace','white','gold-white-necklace.jpg'],
    ['Gold','pendant','red','gold-red-pendant.webp'],
    ['Gold','pendant','white','gold-white-pendant.jpg'],
    ['Gold','pendant','black','gold-black-pendant.jpg'],
    ['Gold','pendant','green','gold-green-pendant.jpg'],
    ['Gold','pendant','blue','gold-blue-pendant.webp'],
    ['Gold','ring','green','gold-green-ring.webp'],
    ['Gold','ring','blue','gold-blue-ring.jpg'],
    ['Gold','ring','red','gold-red-ring.jpg'],
    ['Gold','ring','black','gold-black-ring.jpg'],
    ['Gold','ring','white','gold-white-ring.webp'],
    ['Gold','set','black','gold-black-set.webp'],
    ['Gold','set','blue','gold-blue-set.jpg'],
    ['Gold','set','green','gold-green-set.jpg'],
    ['Gold','set','red','gold-red-set.webp'],
    ['Gold','set','white','gold-white-set.webp'],
  ];

  const FOLDER_LOOKUP = CATEGORIES.reduce((m, c) => (m[c.slug] = c.folder, m), {});

  const COLLECTIONS = ['Heritage','Aurora','Vintage Royale','Modern Muse','Signature','Zeenat Bridal','Noor Edition','Timeless'];
  const BRAND = 'Zeenat Fine Jewellery';

  const BASE_PRICE = {
    necklace: 18500, ring: 9800, earring: 8600, bracelet: 11200,
    pendant: 7400, set: 34500, crown: 42000, brooch: 6900
  };

  let CATALOGUE = null;

  function buildName(material, catName, color, collection) {
    const colorLabel = Utils.capitalize(color);
    return `${collection} ${material} ${catName.replace(/s$/,'')} — ${colorLabel}`;
  }

  function generate() {
    if (CATALOGUE) return CATALOGUE;
    const list = [];
    let id = 1000;
    const VARIANTS_PER_IMAGE = 2;

    MANIFEST.forEach((row, idx) => {
      const [material, catSlug, color, file] = row;
      const cat = CATEGORIES.find(c => c.slug === catSlug);
      const folder = FOLDER_LOOKUP[catSlug];
      const imgPath = `Images/${material}/${folder}/${file}`;

      for (let v = 0; v < VARIANTS_PER_IMAGE; v++) {
        id++;
        const seed = id * 7.13;
        const collection = Utils.pick(COLLECTIONS, seed);
        const base = BASE_PRICE[catSlug] || 9000;
        const priceJitter = 0.75 + Utils.seededRandom(seed + 1) * 0.9;
        const original = Math.round((base * priceJitter) / 50) * 50 + (material === 'Diamond' ? 6000 : 0);
        const onSale = Utils.seededRandom(seed + 2) < 0.4;
        const discountPct = onSale ? (10 + Math.floor(Utils.seededRandom(seed + 3) * 30)) : 0;
        const price = onSale ? Math.round(original * (1 - discountPct / 100) / 10) * 10 : original;
        const stock = Math.floor(Utils.seededRandom(seed + 4) * 26);
        const rating = Math.round((3.4 + Utils.seededRandom(seed + 5) * 1.6) * 10) / 10;
        const reviews = Math.floor(Utils.seededRandom(seed + 6) * 240) + 3;
        const isNew = Utils.seededRandom(seed + 7) > 0.72;
        const sku = `ZN-${material.slice(0,2).toUpperCase()}-${catSlug.slice(0,3).toUpperCase()}-${id}`;
        const sizes = ['ring','bracelet'].includes(catSlug)
          ? ['S','M','L']
          : (catSlug === 'necklace' || catSlug === 'set' ? ['16in','18in','20in'] : ['One Size']);
        const popularity = reviews * rating + (isNew ? 40 : 0);

        list.push({
          id,
          sku,
          name: buildName(material, cat.name, color, collection),
          brand: BRAND,
          category: catSlug,
          categoryName: cat.name,
          material,
          fabric: material === 'Gold' ? '18K Gold-Plated Alloy' : 'Rhodium-Plated Cubic Zirconia',
          color,
          colorHex: COLOR_HEX[color] || '#999',
          sizes,
          stock,
          rating,
          reviews,
          discount: discountPct,
          originalPrice: original,
          price,
          onSale,
          isNew,
          popularity,
          image: imgPath,
          images: [imgPath, imgPath, imgPath],
          description: `The ${collection} piece reinterprets traditional ${material.toLowerCase()} craftsmanship for the modern bride. Hand-finished in a ${color} tone, this ${cat.name.toLowerCase().replace(/s$/,'')} pairs heirloom detailing with a lightweight, comfortable setting — designed to move seamlessly from the mehndi to the reception.`,
        });
      }
    });

    CATALOGUE = list;
    return list;
  }

  function all() { return generate(); }
  function byId(id) { return generate().find(p => p.id === Number(id)); }
  function byCategory(slug) { return generate().filter(p => p.category === slug); }
  function categories() { return CATEGORIES; }

  function related(product, limit = 4) {
    return generate()
      .filter(p => p.id !== product.id && p.category === product.category)
      .sort((a,b) => Math.abs(a.price-product.price) - Math.abs(b.price-product.price))
      .slice(0, limit);
  }

  function newArrivals(limit = 8) {
    return generate().filter(p => p.isNew).sort((a,b)=>b.id-a.id).slice(0, limit);
  }
  function bestSellers(limit = 8) {
    return [...generate()].sort((a,b)=>b.popularity-a.popularity).slice(0, limit);
  }
  function trending(limit = 8) {
    return [...generate()].sort((a,b)=>b.reviews-a.reviews).slice(0, limit);
  }
  function onSaleItems(limit = 12) {
    return generate().filter(p=>p.onSale).sort((a,b)=>b.discount-a.discount).slice(0, limit);
  }
  function featured(limit = 8) {
    return [...generate()].sort((a,b)=>b.rating-a.rating).slice(0, limit);
  }

  return {
    all, byId, byCategory, categories, related,
    newArrivals, bestSellers, trending, onSaleItems, featured,
    MATERIALS: ['Gold','Diamond'], COLORS: Object.keys(COLOR_HEX), COLOR_HEX
  };
})();
