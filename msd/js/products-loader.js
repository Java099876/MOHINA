/**
 * Mahsulotlarni yuklash - API yoki statik data.
 * products global o'zgaruvchisini yangilaydi (addToCart ishlashi uchun).
 */
async function loadProducts() {
  const arr = typeof products !== 'undefined' ? products : (window._staticProducts || []);
  try {
    const { products: apiProducts } = await fetch('/api/products', { credentials: 'include' }).then(r => r.json());
    if (apiProducts && apiProducts.length > 0) {
      arr.length = 0;
      arr.push(...apiProducts);
      return arr;
    }
  } catch (e) {}
  return arr;
}
