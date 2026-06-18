// Default high-quality products
const DEFAULT_PRODUCTS = [
  {
    _id: "p-1",
    name: "Apple iPhone 15 Pro Max",
    category: "Electronics",
    price: 1199,
    rating: 4.8,
    numReviews: 124,
    stock: 12,
    image: "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=600&auto=format&fit=crop&q=80",
    description: "The ultimate Titanium design iPhone featuring the revolutionary A17 Pro chip, an action button, and the most powerful 5x optical zoom telephoto camera system ever on an iPhone."
  },
  {
    _id: "p-2",
    name: "Sony WH-1000XM5 Wireless Headphones",
    category: "Electronics",
    price: 349,
    rating: 4.7,
    numReviews: 89,
    stock: 25,
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80",
    description: "Premium wireless high-resolution audio over-ear headphones. Features twin-mic multi-feed noise cancelling, smart touch controls, Speak-to-Chat, and up to 30 hours of battery life."
  },
  {
    _id: "p-3",
    name: "Nike Air Max Pulse 270",
    category: "Footwear",
    price: 160,
    rating: 4.6,
    numReviews: 54,
    stock: 18,
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&auto=format&fit=crop&q=80",
    description: "The Nike Air Max Pulse combines street culture with sport performance. Engineered mesh upper and wrapped heel counter offer absolute responsiveness during daily training or city walks."
  },
  {
    _id: "p-4",
    name: "Classy Leather Chronograph Smartwatch",
    category: "Accessories",
    price: 249,
    rating: 4.4,
    numReviews: 42,
    stock: 10,
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80",
    description: "Elegant hybrid timepiece fusing vintage aesthetics with modern activity-tracking, health monitoring, dynamic custom watchfaces, and up to 14 days of rechargeable battery life."
  },
  {
    _id: "p-5",
    name: "The North Face Urban Nomad Backpack",
    category: "Fashion",
    price: 95,
    rating: 4.5,
    numReviews: 31,
    stock: 45,
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&auto=format&fit=crop&q=80",
    description: "Designed for modern daily life. Fully waterproof military-grade materials, modular multi-pocket organization, 16-inch fleece laptop sleeve, and high-impact orthopedic support straps."
  },
  {
    _id: "p-6",
    name: "Elite Velvet Ergonomic Mesh Chair",
    category: "Furniture",
    price: 289,
    rating: 4.3,
    numReviews: 19,
    stock: 8,
    image: "https://images.unsplash.com/photo-1592078615290-033ee584e267?w=600&auto=format&fit=crop&q=80",
    description: "Maximize your focus with our orthopedic approved office task chair. Adjustable built-in 3D lumbar spine relief, dynamic reclining synchro-tilt, and double breathable mesh weaving."
  }
];

// Initialize local database if empty
export const initializeDemoData = () => {
  if (!localStorage.getItem('shopez_demo_products')) {
    localStorage.setItem('shopez_demo_products', JSON.stringify(DEFAULT_PRODUCTS));
  }
  if (!localStorage.getItem('shopez_demo_orders')) {
    localStorage.setItem('shopez_demo_orders', JSON.stringify([]));
  }
  if (!localStorage.getItem('shopez_demo_cart')) {
    localStorage.setItem('shopez_demo_cart', JSON.stringify([]));
  }
};

// Retrieve values with safety backstops
export const getDemoProducts = () => {
  initializeDemoData();
  return JSON.parse(localStorage.getItem('shopez_demo_products'));
};

export const saveDemoProducts = (products) => {
  localStorage.setItem('shopez_demo_products', JSON.stringify(products));
};

export const getDemoOrders = () => {
  initializeDemoData();
  return JSON.parse(localStorage.getItem('shopez_demo_orders'));
};

export const saveDemoOrders = (orders) => {
  localStorage.setItem('shopez_demo_orders', JSON.stringify(orders));
};

export const getDemoCart = () => {
  initializeDemoData();
  return JSON.parse(localStorage.getItem('shopez_demo_cart'));
};

export const saveDemoCart = (cart) => {
  localStorage.setItem('shopez_demo_cart', JSON.stringify(cart));
};
