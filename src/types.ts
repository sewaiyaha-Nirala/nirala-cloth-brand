export interface Review {
  id: string;
  name: string;
  rating: number;
  comment: string;
  date: string;
  avatar?: string;
}

export interface Color {
  name: string;
  hex: string;
}

export interface Product {
  id: string;
  name: string;
  category: 'men' | 'women' | 'kids' | 'festival';
  subCategory: string;
  tagline: string;
  price: number;
  originalPrice: number;
  discount: number;
  images: string[];
  videoUrl: string;
  threeSixtyImages: string[];
  sizes: string[];
  colors: Color[];
  stock: number;
  fabric: string;
  washing: string;
  description: string;
  rating: number;
  reviews: Review[];
  isTrending: boolean;
  isBestSeller: boolean;
  isNewArrival: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedSize: string;
  selectedColor: Color;
}

export interface Order {
  id: string;
  customerName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  items: {
    productId: string;
    name: string;
    price: number;
    quantity: number;
    size: string;
    color: string;
  }[];
  totalAmount: number;
  paymentMethod: 'UPI' | 'Card' | 'NetBanking' | 'COD';
  paymentStatus: 'Pending' | 'Paid' | 'Failed';
  orderStatus: 'Placed' | 'Processing' | 'Shipped' | 'Delivered' | 'Returned' | 'Exchanged';
  createdAt: string;
  trackingNumber: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  ordersCount: number;
  totalSpent: number;
  joinDate: string;
}

export interface Offer {
  id: string;
  code: string;
  discountPercent: number;
  title: string;
  description: string;
  expiryDate: string;
  isActive: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: string;
  recommendedProducts?: Product[];
}
