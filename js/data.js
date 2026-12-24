/**
 * Mini's Bakery - Sample Products, Gift Hampers, Testimonials & FAQs
 * All image paths are relative for seamless GitHub Pages deployment.
 */

window.BAKERY_DATA = {
  categories: [
    { id: "all", label: "All Treats" },
    { id: "cakes", label: "Signature Cakes" },
    { id: "cupcakes", label: "Cupcakes" },
    { id: "pastries", label: "Pastries & Macarons" },
    { id: "cookies", label: "Cookies & Brownies" },
    { id: "breads", label: "Artisan Breads" },
    { id: "hampers", label: "Gift Hampers" }
  ],

  products: [
    {
      id: "cake-belgian-truffle",
      name: "Belgian Dark Chocolate Truffle",
      category: "cakes",
      price: 1299,
      originalPrice: 1450,
      weight: "1 kg",
      badge: "Bestseller",
      egglessAvailable: true,
      rating: 4.9,
      reviews: 142,
      image: "assets/images/cake-chocolate-truffle.jpg",
      description: "Three moist layers of 70% Belgian dark cocoa sponge enrobed in silky chocolate ganache and hand-shaved curls.",
      tags: ["chocolate", "truffle", "celebration", "birthday", "rich"]
    },
    {
      id: "cake-strawberry-velvet",
      name: "Blush Strawberry Velvet Cream",
      category: "cakes",
      price: 1199,
      originalPrice: null,
      weight: "1 kg",
      badge: "Chef's Pick",
      egglessAvailable: true,
      rating: 4.8,
      reviews: 98,
      image: "assets/images/cake-strawberry-velvet.jpg",
      description: "Feather-light vanilla & strawberry compote sponge layered with pastel rose Chantilly cream and fresh berries.",
      tags: ["strawberry", "pink", "pastel", "anniversary", "eggless"]
    },
    {
      id: "cupcakes-pastel-box",
      name: "Rose & Cocoa Gourmet Cupcakes",
      category: "cupcakes",
      price: 549,
      originalPrice: 620,
      weight: "Box of 6",
      badge: "Eggless",
      egglessAvailable: true,
      rating: 4.9,
      reviews: 115,
      image: "assets/images/cupcakes-assorted.jpg",
      description: "Assorted box of 6 Madagascar vanilla rose and double chocolate fudge cupcakes topped with Swiss meringue buttercream.",
      tags: ["cupcakes", "box", "party", "buttercream", "eggless"]
    },
    {
      id: "pastry-macaron-tart-set",
      name: "Parisian Macarons & Berry Tarts",
      category: "pastries",
      price: 680,
      originalPrice: null,
      weight: "Box of 8",
      badge: "New",
      egglessAvailable: false,
      rating: 4.7,
      reviews: 64,
      image: "assets/images/pastry-macarons-tarts.jpg",
      description: "Crisp almond-flour macarons paired with buttery vanilla custard tarts crowned with seasonal berries.",
      tags: ["macarons", "tarts", "french", "pastries", "tea time"]
    },
    {
      id: "cookies-walnut-brownie",
      name: "Fudgy Walnut Brownies & Cookies",
      category: "cookies",
      price: 499,
      originalPrice: 560,
      weight: "500g Box",
      badge: "Bestseller",
      egglessAvailable: true,
      rating: 4.9,
      reviews: 178,
      image: "assets/images/cookies-brownies.jpg",
      description: "Crinkle-top Belgian chocolate walnut brownies paired with warm brown-butter sea salt chocolate chip cookies.",
      tags: ["brownies", "cookies", "chocolate chip", "walnut", "eggless"]
    },
    {
      id: "bread-croissant-sourdough",
      name: "Butter Croissants & Sourdough",
      category: "breads",
      price: 420,
      originalPrice: null,
      weight: "4 Croissants + Loaf",
      badge: "Baked Daily",
      egglessAvailable: true,
      rating: 4.8,
      reviews: 89,
      image: "assets/images/bread-croissant.jpg",
      description: "27-layer laminated French butter croissants baked golden each morning, paired with 36-hour fermented country sourdough.",
      tags: ["croissant", "sourdough", "breakfast", "bread", "fresh"]
    },
    {
      id: "cake-biscoff-caramel",
      name: "Lotus Biscoff Salted Caramel",
      category: "cakes",
      price: 1399,
      originalPrice: null,
      weight: "1 kg",
      badge: "Trending",
      egglessAvailable: true,
      rating: 4.9,
      reviews: 76,
      image: "assets/images/cake-chocolate-truffle.jpg",
      description: "Spiced caramel sponge filled with creamy Lotus Biscoff spread, house-made salted caramel drip, and cookie crunch.",
      tags: ["biscoff", "caramel", "cake", "eggless", "birthday"]
    },
    {
      id: "hamper-blossom-signature",
      name: "Blossom Signature Gift Hamper",
      category: "hampers",
      price: 1499,
      originalPrice: 1750,
      weight: "Luxury Box",
      badge: "Gift Ready",
      egglessAvailable: true,
      rating: 5.0,
      reviews: 84,
      image: "assets/images/hamper-gift.jpg",
      description: "Pastel keepsake box tied with satin ribbon containing 4 macarons, 4 brownies, sea-salt cookies, and a Belgian jar cake.",
      tags: ["hamper", "gift", "corporate", "festive", "macarons"]
    },
    {
      id: "hamper-chocolate-lovers",
      name: "Chocoholic Celebration Box",
      category: "hampers",
      price: 1199,
      originalPrice: null,
      weight: "Curated Box",
      badge: "Popular",
      egglessAvailable: true,
      rating: 4.8,
      reviews: 59,
      image: "assets/images/cookies-brownies.jpg",
      description: "Double-fudge brownies, chocolate-dipped shortbread, hot cocoa bombs, and mini truffle jar with custom greeting card.",
      tags: ["hamper", "chocolate", "gift", "birthday", "eggless"]
    },
    {
      id: "cupcakes-chocolate-fudge",
      name: "Midnight Cocoa Swirl Cupcakes",
      category: "cupcakes",
      price: 580,
      originalPrice: null,
      weight: "Box of 6",
      badge: "Eggless",
      egglessAvailable: true,
      rating: 4.8,
      reviews: 71,
      image: "assets/images/cupcakes-assorted.jpg",
      description: "Rich dark cocoa cupcakes with molten ganache centres and whipped chocolate espresso buttercream.",
      tags: ["cupcakes", "chocolate", "espresso", "eggless"]
    }
  ],

  hampers: [
    {
      id: "hamper-blossom-signature",
      title: "The Blossom Keepsake",
      subtitle: "Festive & Birthday Favourite",
      price: 1499,
      image: "assets/images/hamper-gift.jpg",
      includes: [
        "4 Parisian Pastel Macarons",
        "4 Belgian Walnut Brownies",
        "6 Sea-Salt Choc Chip Cookies",
        "1 Signature Truffle Jar Cake",
        "Handwritten Gold-Foil Greeting Card"
      ]
    },
    {
      id: "hamper-chocolate-lovers",
      title: "Chocoholic Luxe Box",
      subtitle: "Pure Cocoa Indulgence",
      price: 1199,
      image: "assets/images/cookies-brownies.jpg",
      includes: [
        "6 Fudgy Dark Chocolate Brownies",
        "4 Chocolate-Dipped Shortbreads",
        "2 Belgian Hot Cocoa Bombs",
        "1 Jar of House Hazelnut Praline",
        "Custom Ribbon & Gift Tag"
      ]
    },
    {
      id: "hamper-morning-brunch",
      title: "Morning Tea & Brunch Crate",
      subtitle: "Ideal for Hostess & Corporate Gifting",
      price: 1349,
      image: "assets/images/bread-croissant.jpg",
      includes: [
        "4 Freshly Baked Butter Croissants",
        "1 Artisan Country Sourdough Loaf",
        "4 Berry Custard Mini Tarts",
        "1 Jar of Berry Compote",
        "Eco-Chic Cream Gift Ribbon Box"
      ]
    }
  ],

  testimonials: [
    {
      name: "Ananya Verma",
      role: "Birthday Custom Cake",
      rating: 5,
      quote: "Ordered a 2-tier Strawberry Velvet cake for my daughter's birthday. It looked straight out of a magazine and tasted impossibly light. Everyone asked where it was from!"
    },
    {
      name: "Rohan & Meera Kapoor",
      role: "Wedding Favours (120 Hampers)",
      rating: 5,
      quote: "Mini's Bakery handled our 120 wedding welcome hampers seamlessly. Fresh brownies, zero broken macarons, and gorgeous pastel ribbons matching our theme."
    },
    {
      name: "Priya Nair",
      role: "Corporate Gifting",
      rating: 5,
      quote: "Their eggless Belgian Chocolate Truffle and Blossom Gift Hampers are our studio's go-to for client milestones. Always punctual and consistently delicious."
    },
    {
      name: "Kabir Malhotra",
      role: "Weekend Regular",
      rating: 5,
      quote: "The butter croissants and sea-salt cookies are unbeatable. Ordering via WhatsApp takes less than a minute and arrives warm every single time."
    }
  ],

  faqs: [
    {
      q: "How far in advance should I order a customised cake?",
      a: "We recommend placing custom cake orders at least 48 hours in advance (and 5–7 days for multi-tier wedding or sculpted fondant cakes). For urgent same-day celebrations, check our Signature Cakes or message us on WhatsApp!"
    },
    {
      q: "Do you offer 100% eggless and nut-free options?",
      a: "Yes! Almost all our cakes, cupcakes, brownies, and hampers can be crafted 100% eggless without compromising on softness or flavour. Please mention any nut or dairy allergies in your checkout notes."
    },
    {
      q: "How does WhatsApp ordering work?",
      a: "Add your treats to the cart or build your custom cake, fill in your delivery details at checkout, and click 'Place Order via WhatsApp'. Your complete, itemised order opens in WhatsApp ready to send—no lengthy sign-ups required."
    },
    {
      q: "What are your delivery charges and free delivery threshold?",
      a: "Local delivery is a flat ₹79, and it's completely FREE on orders above ₹999 (or use coupon FREESHIP on orders above ₹299). Studio pickup is always free."
    },
    {
      q: "Do you accept bulk orders and café/business collaborations?",
      a: "Absolutely! We supply boutique cafés, corporate events, weddings, and gift curations with custom branding and wholesale pricing. Use our Bulk & Collaboration form below to start a conversation."
    }
  ]
};
