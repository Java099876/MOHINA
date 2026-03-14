// Product data for the e-commerce site
// Add image URL to each product (leave empty "" to show emoji fallback)
// Category: Electronics, Accessories, Office, Lifestyle
const products = [
  {
    id: 1,
    name: "Minimalist Watch",
    category: "Accessories",
    description: "A sleek, timeless timepiece with leather strap. Perfect for everyday wear.",
    price: 149.99,
    image: "https://images.pexels.com/photos/16955637/pexels-photo-16955637/free-photo-of-red-helicopter-in-flight.jpeg",  // Put your image URL here, e.g. "https://example.com/watch.jpg"
    emoji: "⌚"
  },
  {
    id: 2,
    name: "Wireless Headphones",
    category: "Electronics",
    description: "Premium sound quality with 30-hour battery life. Comfortable over-ear design.",
    price: 199.99,
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRSiO9Y5lecsFJ1aw79-bUIvvP9YEIbpq1kPQ&s",
    emoji: "🎧"
  },
  {
    id: 3,
    name: "Laptop Stand",
    category: "Office",
    description: "Ergonomic aluminum stand that raises your screen to eye level.",
    price: 79.99,
    image: "",
    emoji: "💻"
  },
  {
    id: 4,
    name: "Desk Lamp",
    category: "Office",
    description: "Adjustable LED lamp with warm and cool light settings.",
    price: 59.99,
    image: "",
    emoji: "🪔"
  },
  {
    id: 5,
    name: "Notebook Set",
    category: "Office",
    description: "Set of 3 premium notebooks with dotted pages. Perfect for notes and sketches.",
    price: 24.99,
    image: "",
    emoji: "📓"
  },
  {
    id: 6,
    name: "Travel Backpack",
    category: "Accessories",
    description: "Water-resistant backpack with laptop compartment. Ideal for daily commute.",
    price: 89.99,
    image: "",
    emoji: "🎒"
  },
  {
    id: 7,
    name: "Water Bottle",
    category: "Lifestyle",
    description: "Insulated 32oz bottle keeps drinks cold for 24 hours.",
    price: 34.99,
    image: "",
    emoji: "🥤"
  },
  {
    id: 8,
    name: "Bluetooth Speaker",
    category: "Electronics",
    description: "Portable speaker with rich bass and 12-hour battery.",
    price: 69.99,
    image: "",
    emoji: "🔊"
  }
];

// Server ishlaganda API dan mahsulotlar olinadi
if (typeof window !== 'undefined') window._staticProducts = [...products];
