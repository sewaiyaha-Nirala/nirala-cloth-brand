import express from 'express';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK with telemetry User-Agent
let ai: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY) {
  ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// In-Memory Database
let products = [
  {
    id: "prod-1",
    name: "Nirala Onyx Velvet Shirt",
    category: "men",
    subCategory: "Shirt",
    tagline: "Unparalleled drape and deep-space velvet finish.",
    price: 1299,
    originalPrice: 2499,
    discount: 48,
    images: [
      "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1534030347209-467a5b0ad3e6?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1620012253295-c05518e993bd?auto=format&fit=crop&q=80&w=800"
    ],
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-man-showing-off-his-stylish-black-shirt-41907-large.mp4",
    threeSixtyImages: [
      "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1534030347209-467a5b0ad3e6?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1620012253295-c05518e993bd?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&q=80&w=800"
    ],
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: [
      { name: "Onyx Black", hex: "#0a0a0a" },
      { name: "Satin Gray", hex: "#555555" },
      { name: "Classic Navy", hex: "#0f172a" }
    ],
    stock: 45,
    fabric: "100% Egyptian Giza Cotton with satin-weave finish",
    washing: "Machine wash cold inside-out, tumble dry low, warm iron.",
    description: "Designed for the ultimate night-out luxury. The Onyx Velvet Cotton shirt provides deep luxury dark aesthetics, absolute breathability, and custom fit curves. Features mother-of-pearl buttons and double reinforced cuffs.",
    rating: 4.8,
    reviews: [
      { id: "rev-1", name: "Suraj Nirala", rating: 5, comment: "The quality is simply unbelievable. Feels like a 10k Designer shirt. Highly recommended!", date: "2026-06-25", avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150" },
      { id: "rev-2", name: "Aarav Sharma", rating: 4.5, comment: "Excellent fit around the shoulders, very breathable cotton.", date: "2026-06-28", avatar: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&q=80&w=150" }
    ],
    isTrending: true,
    isBestSeller: true,
    isNewArrival: false
  },
  {
    id: "prod-2",
    name: "Crimson Royal Silk Saree",
    category: "festival",
    subCategory: "Saree",
    tagline: "Authentic banarasi weaves with fine gold Zari.",
    price: 4999,
    originalPrice: 9999,
    discount: 50,
    images: [
      "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&q=80&w=800"
    ],
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-young-woman-with-red-dress-spinning-14022-large.mp4",
    threeSixtyImages: [
      "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&q=80&w=800"
    ],
    sizes: ["Free Size"],
    colors: [
      { name: "Ruby Red", hex: "#b91c1c" },
      { name: "Emerald Green", hex: "#065f46" },
      { name: "Royal Blue", hex: "#1e3a8a" }
    ],
    stock: 15,
    fabric: "100% pure mulberry silk and premium golden metallic embroidery",
    washing: "Dry clean only. Store wrapped in pure cotton cloth.",
    description: "A cultural masterpiece from the heritage looms of Banaras. Infused with pure silk and premium golden weave patterns, this saree delivers a striking royal appearance for major traditional events and luxury galas.",
    rating: 4.9,
    reviews: [
      { id: "rev-3", name: "Priya Patel", rating: 5, comment: "Unbelievably royal. Wore it for festival celebrations and got a hundred compliments!", date: "2026-06-20", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150" }
    ],
    isTrending: true,
    isBestSeller: true,
    isNewArrival: true
  },
  {
    id: "prod-3",
    name: "AeroSport Onyx Training Hoodie",
    category: "men",
    subCategory: "Activewear",
    tagline: "Water-repellent active fit with thermal control.",
    price: 1899,
    originalPrice: 3499,
    discount: 45,
    images: [
      "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=800"
    ],
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-young-man-exercising-in-the-city-40280-large.mp4",
    threeSixtyImages: [
      "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=800"
    ],
    sizes: ["M", "L", "XL"],
    colors: [
      { name: "Coal Gray", hex: "#1f2937" },
      { name: "Deep Red", hex: "#991b1b" }
    ],
    stock: 22,
    fabric: "85% Recycled Polyester, 15% Elastane Tech Knit",
    washing: "Cold machine wash with similar colors, do not iron on print.",
    description: "Designed for high-performance training and modern urban transit. Engineered with sweat-wicking properties, an adjustable ergonomic hood, and hidden zippered pocketing.",
    rating: 4.7,
    reviews: [
      { id: "rev-4", name: "Rishabh Malhotra", rating: 4, comment: "Super soft interior and water repelling exterior is absolutely great.", date: "2026-06-22" }
    ],
    isTrending: true,
    isBestSeller: false,
    isNewArrival: true
  },
  {
    id: "prod-4",
    name: "Elysian Red Silk Cocktail Dress",
    category: "women",
    subCategory: "Dress",
    tagline: "High-contrast silk-satin with geometric drapes.",
    price: 2999,
    originalPrice: 5999,
    discount: 50,
    images: [
      "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&q=80&w=800"
    ],
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-beautiful-woman-posing-with-red-dress-14021-large.mp4",
    threeSixtyImages: [
      "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&q=80&w=800"
    ],
    sizes: ["XS", "S", "M", "L"],
    colors: [
      { name: "Royal Red", hex: "#dc2626" },
      { name: "Deep Obsidian", hex: "#111827" }
    ],
    stock: 12,
    fabric: "95% Pure Silk, 5% Lycra-Satin Blend",
    washing: "Dry clean recommended, low hand steam iron inside out.",
    description: "The epitome of high luxury. Boasting a striking wrap-around silhouette, open corset back detailing, and soft silk lining. Turn heads at every banquet or evening gala.",
    rating: 4.9,
    reviews: [
      { id: "rev-5", name: "Meera Nair", rating: 5, comment: "Exactly what you need for a red-carpet feeling. The satin quality is flawless.", date: "2026-06-26", avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150" }
    ],
    isTrending: true,
    isBestSeller: true,
    isNewArrival: true
  },
  {
    id: "prod-5",
    name: "Classic Indigo Denim Jacket",
    category: "men",
    subCategory: "Jacket",
    tagline: "Rugged organic ring-spun denim with copper snaps.",
    price: 2199,
    originalPrice: 3999,
    discount: 45,
    images: [
      "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1611312449412-6cefac5dc3e4?auto=format&fit=crop&q=80&w=800"
    ],
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-man-with-a-denim-jacket-and-headphones-posing-41727-large.mp4",
    threeSixtyImages: [
      "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1611312449412-6cefac5dc3e4?auto=format&fit=crop&q=80&w=800"
    ],
    sizes: ["S", "M", "L", "XL"],
    colors: [
      { name: "Indigo Blue", hex: "#1d4ed8" },
      { name: "Smoked Grey", hex: "#4b5563" }
    ],
    stock: 25,
    fabric: "100% Organic Ring-spun cotton Denim",
    washing: "Wash inside out with cold water. Avoid bleach to preserve fading.",
    description: "Expertly hand-washed and distressed to give each piece a custom, pre-loved appeal. Designed with functional chest pockets, side slash welt pockets, and adjustable waist buckles.",
    rating: 4.6,
    reviews: [
      { id: "rev-6", name: "Vikram Sen", rating: 4.5, comment: "Authentic heavy denim. Fits perfectly and looks great layered over hoodies.", date: "2026-06-15" }
    ],
    isTrending: false,
    isBestSeller: false,
    isNewArrival: true
  },
  {
    id: "prod-6",
    name: "Nirala Royal Velvet Kurta Set",
    category: "festival",
    subCategory: "Kurta",
    tagline: "Silver hand-embroidered mandarin collar luxury.",
    price: 2499,
    originalPrice: 4499,
    discount: 44,
    images: [
      "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&q=80&w=800"
    ],
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-close-up-of-a-golden-watch-on-a-mans-wrist-34371-large.mp4",
    threeSixtyImages: [
      "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&q=80&w=800"
    ],
    sizes: ["M", "L", "XL", "XXL"],
    colors: [
      { name: "Royal Teal", hex: "#0f766e" },
      { name: "Deep Maroon", hex: "#7f1d1d" },
      { name: "Majestic Purple", hex: "#581c87" }
    ],
    stock: 18,
    fabric: "Premium Micro-Velvet Silk with Satin Lining",
    washing: "Dry clean only to maintain embroidery shine.",
    description: "Celebrate luxury in cultural comfort. Woven in silk velvet for a gorgeous heavy fall and lustrous sheen. Detailed with handmade thread loops and premium glass bead trims.",
    rating: 4.9,
    reviews: [
      { id: "rev-7", name: "Rohan Varma", rating: 5, comment: "Purchased this for Diwali. The velvet fabric is premium and comfortable even in warm weather.", date: "2026-06-21" }
    ],
    isTrending: true,
    isBestSeller: true,
    isNewArrival: true
  },
  {
    id: "prod-7",
    name: "Blush Rose Tailored Suit Blazer",
    category: "women",
    subCategory: "Blazer",
    tagline: "Double-breasted Italian linen classic structure.",
    price: 3499,
    originalPrice: 5999,
    discount: 41,
    images: [
      "https://images.unsplash.com/photo-1548624149-f9b1859aa7d0?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&q=80&w=800"
    ],
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-woman-smiling-at-camera-in-elegant-pink-suit-42353-large.mp4",
    threeSixtyImages: [
      "https://images.unsplash.com/photo-1548624149-f9b1859aa7d0?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&q=80&w=800"
    ],
    sizes: ["S", "M", "L"],
    colors: [
      { name: "Blush Pink", hex: "#fbcfe8" },
      { name: "Crisp Ivory", hex: "#f9fafb" }
    ],
    stock: 10,
    fabric: "70% Italian Linen, 30% Cotton Silk Blend",
    washing: "Dry clean only, cool iron using press cloth.",
    description: "Strike a perfect balance between power dressing and fluid grace. Tailored double-breasted fit with structured padded shoulders and contrast custom tortoiseshell buttons.",
    rating: 4.8,
    reviews: [
      { id: "rev-8", name: "Ananya Roy", rating: 5, comment: "Stunning tailoring. The linen is heavy, meaning it doesn't crease easily like cheap linen.", date: "2026-06-18", avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=150" }
    ],
    isTrending: true,
    isBestSeller: false,
    isNewArrival: true
  },
  {
    id: "prod-8",
    name: "Golden Hour Lehenga Choli",
    category: "festival",
    subCategory: "Lehenga",
    tagline: "Metallic foil prints and sequin georgette flairs.",
    price: 5999,
    originalPrice: 11999,
    discount: 50,
    images: [
      "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&q=80&w=800"
    ],
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-young-woman-with-red-dress-spinning-14022-large.mp4",
    threeSixtyImages: [
      "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&q=80&w=800"
    ],
    sizes: ["S", "M", "L"],
    colors: [
      { name: "Sun Yellow", hex: "#eab308" },
      { name: "Coral Peach", hex: "#fdba74" }
    ],
    stock: 8,
    fabric: "High-grade georgette with sequins embroidery and soft net dupatta",
    washing: "Dry clean only. Hang on plastic hanger in garment bag.",
    description: "Breathtaking festival glamour. Woven with metallic sequin highlights on heavy georgette, complete with multi-layered skirt flare and a customized embroidered choli blouse.",
    rating: 5.0,
    reviews: [
      { id: "rev-9", name: "Jaspreet Kaur", rating: 5, comment: "Incredibly glamorous. Fits like a dream and spins beautifully!", date: "2026-06-24" }
    ],
    isTrending: true,
    isBestSeller: true,
    isNewArrival: false
  },
  {
    id: "prod-9",
    name: "Young Explorer Denim Overall Set",
    category: "kids",
    subCategory: "Jumpsuit",
    tagline: "Super soft organic denim with stretch waist.",
    price: 1199,
    originalPrice: 1999,
    discount: 40,
    images: [
      "https://images.unsplash.com/photo-1519457431-44ccd64a579b?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1607990283143-e81e7a2c93ab?auto=format&fit=crop&q=80&w=800"
    ],
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-kids-playing-in-the-garden-42401-large.mp4",
    threeSixtyImages: [
      "https://images.unsplash.com/photo-1519457431-44ccd64a579b?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1607990283143-e81e7a2c93ab?auto=format&fit=crop&q=80&w=800"
    ],
    sizes: ["2-3Y", "4-5Y", "6-7Y"],
    colors: [
      { name: "Denim Blue", hex: "#3b82f6" },
      { name: "Olive Green", hex: "#65a30d" }
    ],
    stock: 20,
    fabric: "90% Cotton Denim, 8% Polyester, 2% Elastane",
    washing: "Machine wash warm inside out with like colors.",
    description: "Ultra-comfy denim set tailored for play-filled adventures. High elastic ratios allow full stretching, lined with cotton wool patterns to prevent scratchy feels.",
    rating: 4.5,
    reviews: [
      { id: "rev-10", name: "Sneha Gupta", rating: 4, comment: "Very cute and super soft denim material. My 4 year old loves it.", date: "2026-06-12" }
    ],
    isTrending: false,
    isBestSeller: true,
    isNewArrival: false
  },
  {
    id: "prod-10",
    name: "Summer Meadow Floral Voile Dress",
    category: "kids",
    subCategory: "Dress",
    tagline: "Breathable organic cotton with hand-smocking.",
    price: 999,
    originalPrice: 1799,
    discount: 44,
    images: [
      "https://images.unsplash.com/photo-1503919545889-aef636e10ad4?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1607990283143-e81e7a2c93ab?auto=format&fit=crop&q=80&w=800"
    ],
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-children-playing-with-autumn-leaves-40890-large.mp4",
    threeSixtyImages: [
      "https://images.unsplash.com/photo-1503919545889-aef636e10ad4?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1607990283143-e81e7a2c93ab?auto=format&fit=crop&q=80&w=800"
    ],
    sizes: ["2-3Y", "4-5Y", "6-7Y", "8-9Y"],
    colors: [
      { name: "Buttercup Yellow", hex: "#fef08a" },
      { name: "Sky Blue", hex: "#bae6fd" }
    ],
    stock: 35,
    fabric: "100% Organic Cotton Voile",
    washing: "Machine wash cool, tumble dry medium, iron low.",
    description: "Vibrant and super airy floral voile dress. Beautiful smocking around the chest, soft puffed sleeves with elastic bands, and pure cotton cambric inner lining for ultimate comfort.",
    rating: 4.8,
    reviews: [
      { id: "rev-11", name: "Kiran Bedi", rating: 5, comment: "Very elegant, classic dress. Reminds me of traditional hand-smocked frocks.", date: "2026-06-27" }
    ],
    isTrending: true,
    isBestSeller: false,
    isNewArrival: true
  }
];

let orders: any[] = [];
let customers = [
  { id: "cust-1", name: "Suraj Nirala", email: "surajnirala19@gmail.com", phone: "+91 98765 43210", ordersCount: 0, totalSpent: 0, joinDate: "2026-06-01" },
  { id: "cust-2", name: "Aarav Sharma", email: "aarav@gmail.com", phone: "+91 91234 56789", ordersCount: 1, totalSpent: 1299, joinDate: "2026-06-15" }
];
let offers = [
  { id: "off-1", code: "NIRALALUXE", discountPercent: 15, title: "Luxe Welcome Offer", description: "Get flat 15% off on your first order of NIRALA clothing line.", expiryDate: "2026-12-31", isActive: true },
  { id: "off-2", code: "FESTIVAL50", discountPercent: 50, title: "Festival Bonanza", description: "Flat 50% discount on special Banarasi silks and velvet kurtas.", expiryDate: "2026-08-31", isActive: true }
];

// Helper to calculate analytics for dashboard
function calculateSalesReport() {
  const totalSales = orders.reduce((acc, order) => {
    if (order.paymentStatus === 'Paid' || order.paymentMethod === 'COD') {
      return acc + order.totalAmount;
    }
    return acc;
  }, 0);

  const pendingSales = orders.reduce((acc, order) => {
    if (order.paymentStatus === 'Pending' && order.paymentMethod !== 'COD') {
      return acc + order.totalAmount;
    }
    return acc;
  }, 0);

  const ordersCount = orders.length;
  const averageOrderValue = ordersCount > 0 ? Math.round(totalSales / ordersCount) : 0;

  // Category wise sales
  const categorySales: Record<string, number> = { men: 0, women: 0, kids: 0, festival: 0 };
  orders.forEach(order => {
    if (order.paymentStatus === 'Paid' || order.paymentMethod === 'COD') {
      order.items.forEach((item: any) => {
        const prod = products.find(p => p.id === item.productId);
        if (prod) {
          categorySales[prod.category] = (categorySales[prod.category] || 0) + (item.price * item.quantity);
        }
      });
    }
  });

  return {
    totalSales,
    pendingSales,
    ordersCount,
    averageOrderValue,
    categorySales
  };
}

// API Endpoints
app.get('/api/products', (req, res) => {
  res.json(products);
});

app.post('/api/products', (req, res) => {
  const newProduct = {
    ...req.body,
    id: `prod-${Date.now()}`,
    rating: 5.0,
    reviews: []
  };
  products.push(newProduct);
  res.status(201).json(newProduct);
});

app.put('/api/products/:id', (req, res) => {
  const { id } = req.params;
  const index = products.findIndex(p => p.id === id);
  if (index !== -1) {
    products[index] = { ...products[index], ...req.body };
    res.json(products[index]);
  } else {
    res.status(404).json({ error: "Product not found" });
  }
});

app.delete('/api/products/:id', (req, res) => {
  const { id } = req.params;
  const initialLength = products.length;
  products = products.filter(p => p.id !== id);
  if (products.length < initialLength) {
    res.json({ success: true });
  } else {
    res.status(404).json({ error: "Product not found" });
  }
});

app.get('/api/orders', (req, res) => {
  res.json(orders);
});

app.post('/api/orders', (req, res) => {
  const { customerName, email, phone, address, city, postalCode, items, totalAmount, paymentMethod } = req.body;
  
  const newOrder = {
    id: `OD-${Date.now().toString().slice(-8).toUpperCase()}`,
    customerName,
    email,
    phone,
    address,
    city,
    postalCode,
    items,
    totalAmount,
    paymentMethod,
    paymentStatus: paymentMethod === 'COD' ? 'Pending' : 'Paid',
    orderStatus: 'Placed',
    createdAt: new Date().toISOString().split('T')[0],
    trackingNumber: `TRK-${Math.floor(10000000 + Math.random() * 90000000)}`
  };

  orders.push(newOrder);

  // Update customer analytics or add new customer
  const existingCust = customers.find(c => c.email === email);
  if (existingCust) {
    existingCust.ordersCount += 1;
    existingCust.totalSpent += totalAmount;
  } else {
    customers.push({
      id: `cust-${Date.now()}`,
      name: customerName,
      email,
      phone,
      ordersCount: 1,
      totalSpent: totalAmount,
      joinDate: new Date().toISOString().split('T')[0]
    });
  }

  // Reduce stock
  items.forEach((item: any) => {
    const prod = products.find(p => p.id === item.productId);
    if (prod) {
      prod.stock = Math.max(0, prod.stock - item.quantity);
    }
  });

  res.status(201).json(newOrder);
});

app.put('/api/orders/:id/status', (req, res) => {
  const { id } = req.params;
  const { status, paymentStatus } = req.body;
  const index = orders.findIndex(o => o.id === id);
  if (index !== -1) {
    if (status) orders[index].orderStatus = status;
    if (paymentStatus) orders[index].paymentStatus = paymentStatus;
    res.json(orders[index]);
  } else {
    res.status(404).json({ error: "Order not found" });
  }
});

// Returns & Exchange requests are just order status updates in our system for high operational ease
app.post('/api/orders/:id/action', (req, res) => {
  const { id } = req.params;
  const { action, reason } = req.body; // action: 'return' or 'exchange'
  const index = orders.findIndex(o => o.id === id);
  if (index !== -1) {
    orders[index].orderStatus = action === 'return' ? 'Returned' : 'Exchanged';
    orders[index].actionReason = reason;
    res.json(orders[index]);
  } else {
    res.status(404).json({ error: "Order not found" });
  }
});

app.get('/api/customers', (req, res) => {
  res.json(customers);
});

app.get('/api/offers', (req, res) => {
  res.json(offers);
});

app.post('/api/offers', (req, res) => {
  const newOffer = {
    ...req.body,
    id: `off-${Date.now()}`,
    isActive: true
  };
  offers.push(newOffer);
  res.status(201).json(newOffer);
});

app.delete('/api/offers/:id', (req, res) => {
  const { id } = req.params;
  offers = offers.filter(o => o.id !== id);
  res.json({ success: true });
});

app.get('/api/sales-report', (req, res) => {
  res.json(calculateSalesReport());
});

app.post('/api/reviews/:productId', (req, res) => {
  const { productId } = req.params;
  const { name, rating, comment } = req.body;
  const prod = products.find(p => p.id === productId);
  if (prod) {
    const newReview = {
      id: `rev-${Date.now()}`,
      name,
      rating: Number(rating),
      comment,
      date: new Date().toISOString().split('T')[0],
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150"
    };
    prod.reviews.push(newReview);
    // recalculate rating
    let totalRating = 0;
    for (let i = 0; i < prod.reviews.length; i++) {
      totalRating += (prod.reviews[i] as any).rating;
    }
    prod.rating = Number((totalRating / prod.reviews.length).toFixed(1));
    res.status(201).json(prod);
  } else {
    res.status(404).json({ error: "Product not found" });
  }
});

// Gemini AI Stylist Assistant with Structured JSON Outputs!
app.post('/api/ai/chat', async (req, res) => {
  const { message, history } = req.body;

  if (!ai) {
    // Fallback if API key is missing
    const recommended = products.filter(p => 
      p.name.toLowerCase().includes(message.toLowerCase()) ||
      p.category.toLowerCase().includes(message.toLowerCase()) ||
      p.subCategory.toLowerCase().includes(message.toLowerCase())
    ).slice(0, 3);

    return res.json({
      reply: "Our AI engine is currently in luxury preview mode. I've scanned our inventory manually and found these exquisite pieces for you. Connect your Gemini API Key in Settings to unlock deep cognitive styling recommendations!",
      recommendedProductIds: recommended.map(p => p.id)
    });
  }

  try {
    // Build a tiny catalog reference to keep the context size efficient
    const catalogMinimal = products.map(p => ({
      id: p.id,
      name: p.name,
      category: p.category,
      subCategory: p.subCategory,
      tagline: p.tagline,
      price: p.price,
      originalPrice: p.originalPrice,
      discount: p.discount,
      colors: p.colors.map(c => c.name),
      sizes: p.sizes,
      fabric: p.fabric,
      description: p.description,
      stock: p.stock
    }));

    const systemInstruction = `You are "Nirala AI Stylist", the highly elite, professional fashion assistant and concierge for the luxurious "NIRALA CLOTH BRAND".
Your goal is to guide clients to perfect fashion choices. Answer styling questions, assist in color pairings, and recommend clothes from our inventory.

Complete Catalogue of NIRALA CLOTH BRAND in JSON:
${JSON.stringify(catalogMinimal)}

INSTRUCTIONS:
1. Always recommend matching clothing products by their actual "id" from the catalogue.
2. Ground your styling reasoning in haute couture principles.
3. Be incredibly polite, elegant, warm, and professional.
4. Support multi-language requests (Hindi + English). If they talk in Hindi, write in Hindi or elegant Hinglish.
5. You MUST return your response STRICTLY as a single structured JSON object conforming to this schema. DO NOT include markdown ticks or triple quotes (like \`\`\`json) unless absolutely necessary, prefer sending raw stringified JSON directly:
{
  "reply": "Your stylish answer explaining why these products are recommended and addressing any fashion tips.",
  "recommendedProductIds": ["prod-1", "prod-2"]
}`;

    const prompt = `Client's request: "${message}"`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
      }
    });

    const resultText = response.text || "{}";
    try {
      const parsed = JSON.parse(resultText.trim());
      res.json(parsed);
    } catch (parseErr) {
      console.error("JSON parse error from Gemini text:", resultText, parseErr);
      res.json({
        reply: "I am absolutely mesmerized by your fashion query. Let me showcase our standard luxury lineup for you while I polish our recommendations.",
        recommendedProductIds: products.slice(0, 3).map(p => p.id)
      });
    }
  } catch (err: any) {
    console.error("Gemini API Error:", err);
    res.status(500).json({ error: err.message || "Cognitive error in AI Stylist" });
  }
});

// Vite Middleware & Static Fallback Setup
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[NIRALA SERVER] Haute couture backend running on http://localhost:${PORT}`);
  });
}

startServer();
