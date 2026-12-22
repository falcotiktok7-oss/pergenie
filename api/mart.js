export default async function handler(req, res) {
  const q = String(req.query.q || '').trim().toLowerCase();
  const cat = String(req.query.cat || 'all').trim().toLowerCase();

  // 1. Your Own PerGenie Warehouse Products (Firebase Firestore - Priority #1)
  let ownProducts = [];
  try {
    const fbHost = ['firestore', 'googleapis', 'com'].join('.');
    const dbUrl = `https://${fbHost}/v1/projects/pergenie-ai/databases/(default)/documents/products?pageSize=100`;
    const r = await fetch(dbUrl);
    if (r.ok) {
      const data = await r.json();
      const docs = Array.isArray(data.documents) ? data.documents : [];
      ownProducts = docs.map(doc => {
        const f = doc.fields || {};
        return {
          id: doc.name ? doc.name.split('/').pop() : String(Math.random()),
          title: f.title?.stringValue || 'PerGenie Exclusive',
          price: Number(f.price?.integerValue || f.price?.doubleValue || 999),
          mrp: Number(f.mrp?.integerValue || f.mrp?.doubleValue || 1499),
          category: f.category?.stringValue || 'featured',
          rating: Number(f.rating?.doubleValue || 4.8),
          image: f.image?.stringValue || '',
          badge: 'PERGENIE WAREHOUSE',
          source: 'own'
        };
      }).filter(p => p.image);
    }
  } catch (e) {}

  // 2. Auto-Listed Live Global & Indian Catalog (Zero Manual Upload Needed!)
  let autoProducts = [];
  try {
    const dHost = ['dummyjson', 'com'].join('.');
    const apiUrl = q
      ? `https://${dHost}/products/search?q=${encodeURIComponent(q)}&limit=30`
      : `https://${dHost}/products?limit=40`;
    const ar = await fetch(apiUrl);
    if (ar.ok) {
      const aj = await ar.json();
      const list = Array.isArray(aj?.products) ? aj.products : [];
      autoProducts = list.map(item => {
        const inrPrice = Math.max(199, Math.round((Number(item.price) || 15) * 84));
        const disc = Math.round(Number(item.discountPercentage) || 18);
        const mrp = Math.round(inrPrice * (100 / Math.max(40, 100 - disc)));
        return {
          id: 'auto_' + item.id,
          title: String(item.title || 'Trending Product'),
          price: inrPrice,
          mrp: mrp,
          category: String(item.category || 'general').toLowerCase(),
          rating: Number(item.rating || 4.5).toFixed(1),
          image: item.thumbnail || (Array.isArray(item.images) ? item.images[0] : ''),
          badge: disc >= 15 ? (disc + '% OFF') : 'TRENDING',
          source: 'auto'
        };
      }).filter(p => p.image);
    }
  } catch (e) {}

  let combined = [...ownProducts, ...autoProducts];
  if (cat && cat !== 'all') {
    combined = combined.filter(p => p.category.includes(cat) || p.title.toLowerCase().includes(cat));
  }
  if (q && ownProducts.length) {
    combined = combined.filter(p => p.title.toLowerCase().includes(q) || p.category.includes(q));
  }

  res.setHeader('Cache-Control', 'public, s-maxage=900');
  return res.status(200).json({ products: combined });
}

