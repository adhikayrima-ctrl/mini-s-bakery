/**
 * Mini's Bakery - Configurable Business Details & Store Settings
 * Edit this file to update business contact info, WhatsApp number, delivery fees,
 * discount coupons, and custom cake pricing rules without touching app logic.
 */

window.BAKERY_CONFIG = {
  businessName: "Mini's Bakery",
  tagline: "Little Bites, Big Happiness.",
  founderName: "Mini Sharma",

  // Currency settings
  currencySymbol: "₹",
  currencyCode: "INR",

  // WhatsApp number in international format WITHOUT '+' or spaces (reserved non-existing demo number: 910000000000)
  whatsappNumber: "910000000000",
  displayPhone: "+91 00000 00000",
  email: "hello@minisbakeryworld.com",
  address: "24 Blossom Lane, Rose Garden Enclave, Bengaluru 560001",
  hours: "Tue – Sun: 9:00 AM – 9:00 PM (Mon: Custom Orders Only)",

  social: {
    instagram: "https://instagram.com/minisbakeryworld",
    facebook: "https://facebook.com/minisbakeryworld",
    pinterest: "https://pinterest.com/minisbakeryworld"
  },

  // Delivery & Thresholds
  deliveryFee: 79,
  freeDeliveryThreshold: 999,

  // Active Discount Coupons
  coupons: {
    MINI10: {
      code: "MINI10",
      type: "percent",
      value: 10,
      minOrder: 499,
      description: "10% off on orders above ₹499"
    },
    SWEET15: {
      code: "SWEET15",
      type: "percent",
      value: 15,
      minOrder: 1499,
      description: "15% off on orders above ₹1,499"
    },
    WELCOME100: {
      code: "WELCOME100",
      type: "flat",
      value: 100,
      minOrder: 799,
      description: "Flat ₹100 off on orders above ₹799"
    },
    FREESHIP: {
      code: "FREESHIP",
      type: "freeship",
      value: 0,
      minOrder: 299,
      description: "Free local delivery on orders above ₹299"
    }
  },

  // Custom Cake Calculator Pricing
  customCakePricing: {
    sizes: [
      { id: "0.5kg", label: "0.5 kg (Serves 4–6)", basePrice: 650 },
      { id: "1kg", label: "1.0 kg (Serves 8–12)", basePrice: 1200 },
      { id: "1.5kg", label: "1.5 kg (Serves 14–18)", basePrice: 1750 },
      { id: "2kg", label: "2.0 kg (Serves 20–25)", basePrice: 2250 },
      { id: "3kg", label: "3.0 kg (Serves 30–40)", basePrice: 3300 }
    ],
    tiers: [
      { id: "single-round", label: "Single Tier Round", extra: 0 },
      { id: "heart-shape", label: "Heart Shaped", extra: 150 },
      { id: "square", label: "Classic Square", extra: 100 },
      { id: "two-tier", label: "Two-Tier Celebration (min 1.5kg recommended)", extra: 450 }
    ],
    flavours: [
      { id: "vanilla-bean", label: "Classic Vanilla Bean", extra: 0 },
      { id: "belgian-choco", label: "Belgian Chocolate Truffle", extra: 200 },
      { id: "strawberry-cream", label: "Fresh Strawberry Cream", extra: 150 },
      { id: "red-velvet", label: "Velvety Red Velvet & Cream Cheese", extra: 220 },
      { id: "biscoff-caramel", label: "Lotus Biscoff Salted Caramel", extra: 280 },
      { id: "blueberry-cheese", label: "Blueberry Cheesecake Mousse", extra: 250 }
    ],
    dietary: [
      { id: "regular", label: "Classic (With Egg)", extra: 0 },
      { id: "eggless", label: "100% Eggless", extra: 100 }
    ],
    frostings: [
      { id: "whipped-cream", label: "Light Whipped Cream", extra: 0 },
      { id: "buttercream", label: "Swiss Meringue Buttercream", extra: 200 },
      { id: "chocolate-ganache", label: "Silky Dark Chocolate Ganache", extra: 250 },
      { id: "fondant", label: "Artisan Fondant Finish", extra: 500 }
    ],
    addons: [
      { id: "fresh-berries", label: "Fresh Seasonal Berries", price: 180 },
      { id: "macarons", label: "Pastel Macaron Crown (4 pcs)", price: 240 },
      { id: "gold-leaf", label: "Edible 24K Gold Leaf Accents", price: 220 },
      { id: "acrylic-topper", label: "Custom Acrylic Name/Age Topper", price: 150 },
      { id: "photo-print", label: "Edible Sugar-Sheet Photo Print", price: 200 }
    ]
  }
};
