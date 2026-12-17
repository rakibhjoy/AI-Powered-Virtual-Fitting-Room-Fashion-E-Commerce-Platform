import { Category, Product } from "../types";

export const FALLBACK_CATEGORIES: Category[] = [
  { id: 1, name: "T-Shirts", slug: "tshirts", gender: "unisex", description: "Heavyweight organic cotton tees & knit polos.", is_active: true, product_count: 9 },
  { id: 2, name: "Shirts", slug: "shirts", gender: "unisex", description: "Crisp tailored shirting & silk blouses.", is_active: true, product_count: 6 },
  { id: 3, name: "Dresses", slug: "dresses", gender: "women", description: "Sculpted silk, pleated satin & crepe dresses.", is_active: true, product_count: 9 },
  { id: 4, name: "Trousers", slug: "trousers", gender: "unisex", description: "Tailored wool trousers & selvedge denim.", is_active: true, product_count: 9 },
  { id: 5, name: "Jackets", slug: "jackets", gender: "unisex", description: "Blazers, leather bikers, trenches, bombers & denim.", is_active: true, product_count: 15 },
  { id: 6, name: "Hoodies", slug: "hoodies", gender: "unisex", description: "Heavyweight loopback pullover & zip hoodies.", is_active: true, product_count: 6 },
];

export const FALLBACK_PRODUCTS: Product[] = [
  {
    "id": 1,
    "name": "Heather Grey Heavyweight Tee",
    "slug": "heather-grey-heavyweight-tee",
    "description": "300gsm combed organic cotton jersey crewneck tee with ribbed collar and structured drape.",
    "price": "78.00",
    "category": 1,
    "gender": "men",
    "brand": "ATELIER V",
    "stock": 72,
    "is_featured": true,
    "is_new_arrival": true,
    "is_active": true,
    "created_at": "2026-12-17T00:00:00Z",
    "variants": [
      {
        "id": 101,
        "product": 1,
        "size": "S",
        "color": "Heather Grey",
        "color_hex": "#B8B9BC",
        "sku": "ATV-001-S",
        "stock": 18,
        "price": "78.00"
      },
      {
        "id": 102,
        "product": 1,
        "size": "M",
        "color": "Heather Grey",
        "color_hex": "#B8B9BC",
        "sku": "ATV-001-M",
        "stock": 18,
        "price": "78.00"
      },
      {
        "id": 103,
        "product": 1,
        "size": "L",
        "color": "Heather Grey",
        "color_hex": "#B8B9BC",
        "sku": "ATV-001-L",
        "stock": 18,
        "price": "78.00"
      },
      {
        "id": 104,
        "product": 1,
        "size": "XL",
        "color": "Heather Grey",
        "color_hex": "#B8B9BC",
        "sku": "ATV-001-XL",
        "stock": 18,
        "price": "78.00"
      }
    ],
    "garment_asset": {
      "resolved_front_image": "/garments/heather-grey-heavyweight-tee.png",
      "resolved_transparent_image": "/garments/heather-grey-heavyweight-tee.png",
      "resolved_thumbnail": "/garments/heather-grey-heavyweight-tee.png",
      "garment_category": "tshirts",
      "asset_metadata": {
        "anchor": "torso",
        "widthScale": 1.62,
        "heightScale": 1.38,
        "yOffsetRatio": -0.15
      }
    },
    "available_colors": [
      {
        "name": "Heather Grey",
        "hex": "#B8B9BC"
      }
    ],
    "available_sizes": [
      "S",
      "M",
      "L",
      "XL"
    ]
  },
  {
    "id": 2,
    "name": "Obsidian Organic Cotton Tee",
    "slug": "obsidian-organic-cotton-tee",
    "description": "Deep matte obsidian heavyweight cotton tee tailored for a clean architectural silhouette.",
    "price": "82.00",
    "category": 1,
    "gender": "men",
    "brand": "ATELIER V",
    "stock": 72,
    "is_featured": true,
    "is_new_arrival": true,
    "is_active": true,
    "created_at": "2026-12-17T00:00:00Z",
    "variants": [
      {
        "id": 201,
        "product": 2,
        "size": "S",
        "color": "Obsidian",
        "color_hex": "#1C1C1F",
        "sku": "ATV-002-S",
        "stock": 18,
        "price": "82.00"
      },
      {
        "id": 202,
        "product": 2,
        "size": "M",
        "color": "Obsidian",
        "color_hex": "#1C1C1F",
        "sku": "ATV-002-M",
        "stock": 18,
        "price": "82.00"
      },
      {
        "id": 203,
        "product": 2,
        "size": "L",
        "color": "Obsidian",
        "color_hex": "#1C1C1F",
        "sku": "ATV-002-L",
        "stock": 18,
        "price": "82.00"
      },
      {
        "id": 204,
        "product": 2,
        "size": "XL",
        "color": "Obsidian",
        "color_hex": "#1C1C1F",
        "sku": "ATV-002-XL",
        "stock": 18,
        "price": "82.00"
      }
    ],
    "garment_asset": {
      "resolved_front_image": "/garments/obsidian-organic-cotton-tee.png",
      "resolved_transparent_image": "/garments/obsidian-organic-cotton-tee.png",
      "resolved_thumbnail": "/garments/obsidian-organic-cotton-tee.png",
      "garment_category": "tshirts",
      "asset_metadata": {
        "anchor": "torso",
        "widthScale": 1.62,
        "heightScale": 1.38,
        "yOffsetRatio": -0.15
      }
    },
    "available_colors": [
      {
        "name": "Obsidian",
        "hex": "#1C1C1F"
      }
    ],
    "available_sizes": [
      "S",
      "M",
      "L",
      "XL"
    ]
  },
  {
    "id": 3,
    "name": "Forest Moss Studio Tee",
    "slug": "forest-moss-studio-tee",
    "description": "Garment-dyed muted forest moss cotton jersey tee with reinforced shoulder seams.",
    "price": "80.00",
    "category": 1,
    "gender": "men",
    "brand": "ATELIER V",
    "stock": 72,
    "is_featured": false,
    "is_new_arrival": true,
    "is_active": true,
    "created_at": "2026-12-17T00:00:00Z",
    "variants": [
      {
        "id": 301,
        "product": 3,
        "size": "S",
        "color": "Forest Moss",
        "color_hex": "#3E4C3F",
        "sku": "ATV-003-S",
        "stock": 18,
        "price": "80.00"
      },
      {
        "id": 302,
        "product": 3,
        "size": "M",
        "color": "Forest Moss",
        "color_hex": "#3E4C3F",
        "sku": "ATV-003-M",
        "stock": 18,
        "price": "80.00"
      },
      {
        "id": 303,
        "product": 3,
        "size": "L",
        "color": "Forest Moss",
        "color_hex": "#3E4C3F",
        "sku": "ATV-003-L",
        "stock": 18,
        "price": "80.00"
      },
      {
        "id": 304,
        "product": 3,
        "size": "XL",
        "color": "Forest Moss",
        "color_hex": "#3E4C3F",
        "sku": "ATV-003-XL",
        "stock": 18,
        "price": "80.00"
      }
    ],
    "garment_asset": {
      "resolved_front_image": "/garments/forest-moss-studio-tee.png",
      "resolved_transparent_image": "/garments/forest-moss-studio-tee.png",
      "resolved_thumbnail": "/garments/forest-moss-studio-tee.png",
      "garment_category": "tshirts",
      "asset_metadata": {
        "anchor": "torso",
        "widthScale": 1.62,
        "heightScale": 1.38,
        "yOffsetRatio": -0.15
      }
    },
    "available_colors": [
      {
        "name": "Forest Moss",
        "hex": "#3E4C3F"
      }
    ],
    "available_sizes": [
      "S",
      "M",
      "L",
      "XL"
    ]
  },
  {
    "id": 4,
    "name": "Midnight Navy Heavyweight Tee",
    "slug": "midnight-navy-heavyweight-tee",
    "description": "Rich midnight navy combed cotton crewneck tee with taped interior collar.",
    "price": "80.00",
    "category": 1,
    "gender": "men",
    "brand": "ATELIER V",
    "stock": 72,
    "is_featured": false,
    "is_new_arrival": false,
    "is_active": true,
    "created_at": "2026-12-17T00:00:00Z",
    "variants": [
      {
        "id": 401,
        "product": 4,
        "size": "S",
        "color": "Midnight Navy",
        "color_hex": "#1E2A3A",
        "sku": "ATV-004-S",
        "stock": 18,
        "price": "80.00"
      },
      {
        "id": 402,
        "product": 4,
        "size": "M",
        "color": "Midnight Navy",
        "color_hex": "#1E2A3A",
        "sku": "ATV-004-M",
        "stock": 18,
        "price": "80.00"
      },
      {
        "id": 403,
        "product": 4,
        "size": "L",
        "color": "Midnight Navy",
        "color_hex": "#1E2A3A",
        "sku": "ATV-004-L",
        "stock": 18,
        "price": "80.00"
      },
      {
        "id": 404,
        "product": 4,
        "size": "XL",
        "color": "Midnight Navy",
        "color_hex": "#1E2A3A",
        "sku": "ATV-004-XL",
        "stock": 18,
        "price": "80.00"
      }
    ],
    "garment_asset": {
      "resolved_front_image": "/garments/midnight-navy-heavyweight-tee.png",
      "resolved_transparent_image": "/garments/midnight-navy-heavyweight-tee.png",
      "resolved_thumbnail": "/garments/midnight-navy-heavyweight-tee.png",
      "garment_category": "tshirts",
      "asset_metadata": {
        "anchor": "torso",
        "widthScale": 1.62,
        "heightScale": 1.38,
        "yOffsetRatio": -0.15
      }
    },
    "available_colors": [
      {
        "name": "Midnight Navy",
        "hex": "#1E2A3A"
      }
    ],
    "available_sizes": [
      "S",
      "M",
      "L",
      "XL"
    ]
  },
  {
    "id": 5,
    "name": "Espresso Rust Garment-Dyed Tee",
    "slug": "espresso-rust-garment-dyed-tee",
    "description": "Warm espresso rust cotton jersey tee with soft enzyme wash finish.",
    "price": "84.00",
    "category": 1,
    "gender": "men",
    "brand": "ATELIER V",
    "stock": 72,
    "is_featured": false,
    "is_new_arrival": true,
    "is_active": true,
    "created_at": "2026-12-17T00:00:00Z",
    "variants": [
      {
        "id": 501,
        "product": 5,
        "size": "S",
        "color": "Espresso Rust",
        "color_hex": "#5E3A34",
        "sku": "ATV-005-S",
        "stock": 18,
        "price": "84.00"
      },
      {
        "id": 502,
        "product": 5,
        "size": "M",
        "color": "Espresso Rust",
        "color_hex": "#5E3A34",
        "sku": "ATV-005-M",
        "stock": 18,
        "price": "84.00"
      },
      {
        "id": 503,
        "product": 5,
        "size": "L",
        "color": "Espresso Rust",
        "color_hex": "#5E3A34",
        "sku": "ATV-005-L",
        "stock": 18,
        "price": "84.00"
      },
      {
        "id": 504,
        "product": 5,
        "size": "XL",
        "color": "Espresso Rust",
        "color_hex": "#5E3A34",
        "sku": "ATV-005-XL",
        "stock": 18,
        "price": "84.00"
      }
    ],
    "garment_asset": {
      "resolved_front_image": "/garments/espresso-rust-garment-dyed-tee.png",
      "resolved_transparent_image": "/garments/espresso-rust-garment-dyed-tee.png",
      "resolved_thumbnail": "/garments/espresso-rust-garment-dyed-tee.png",
      "garment_category": "tshirts",
      "asset_metadata": {
        "anchor": "torso",
        "widthScale": 1.62,
        "heightScale": 1.38,
        "yOffsetRatio": -0.15
      }
    },
    "available_colors": [
      {
        "name": "Espresso Rust",
        "hex": "#5E3A34"
      }
    ],
    "available_sizes": [
      "S",
      "M",
      "L",
      "XL"
    ]
  },
  {
    "id": 6,
    "name": "Alabaster Essential Studio Tee",
    "slug": "alabaster-essential-studio-tee",
    "description": "Soft alabaster organic cotton crewneck tee cut for relaxed minimalist layering.",
    "price": "72.00",
    "category": 1,
    "gender": "women",
    "brand": "ATELIER V",
    "stock": 72,
    "is_featured": true,
    "is_new_arrival": true,
    "is_active": true,
    "created_at": "2026-12-17T00:00:00Z",
    "variants": [
      {
        "id": 601,
        "product": 6,
        "size": "XS",
        "color": "Alabaster",
        "color_hex": "#EAE6DF",
        "sku": "ATV-006-XS",
        "stock": 18,
        "price": "72.00"
      },
      {
        "id": 602,
        "product": 6,
        "size": "S",
        "color": "Alabaster",
        "color_hex": "#EAE6DF",
        "sku": "ATV-006-S",
        "stock": 18,
        "price": "72.00"
      },
      {
        "id": 603,
        "product": 6,
        "size": "M",
        "color": "Alabaster",
        "color_hex": "#EAE6DF",
        "sku": "ATV-006-M",
        "stock": 18,
        "price": "72.00"
      },
      {
        "id": 604,
        "product": 6,
        "size": "L",
        "color": "Alabaster",
        "color_hex": "#EAE6DF",
        "sku": "ATV-006-L",
        "stock": 18,
        "price": "72.00"
      }
    ],
    "garment_asset": {
      "resolved_front_image": "/garments/alabaster-essential-studio-tee.png",
      "resolved_transparent_image": "/garments/alabaster-essential-studio-tee.png",
      "resolved_thumbnail": "/garments/alabaster-essential-studio-tee.png",
      "garment_category": "tshirts",
      "asset_metadata": {
        "anchor": "torso",
        "widthScale": 1.56,
        "heightScale": 1.34,
        "yOffsetRatio": -0.14
      }
    },
    "available_colors": [
      {
        "name": "Alabaster",
        "hex": "#EAE6DF"
      }
    ],
    "available_sizes": [
      "XS",
      "S",
      "M",
      "L"
    ]
  },
  {
    "id": 7,
    "name": "Dusty Terracotta Organic Tee",
    "slug": "dusty-terracotta-organic-tee",
    "description": "Warm dusty terracotta combed cotton tee designed for effortless studio styling.",
    "price": "76.00",
    "category": 1,
    "gender": "women",
    "brand": "ATELIER V",
    "stock": 72,
    "is_featured": false,
    "is_new_arrival": true,
    "is_active": true,
    "created_at": "2026-12-17T00:00:00Z",
    "variants": [
      {
        "id": 701,
        "product": 7,
        "size": "XS",
        "color": "Terracotta",
        "color_hex": "#B58D82",
        "sku": "ATV-007-XS",
        "stock": 18,
        "price": "76.00"
      },
      {
        "id": 702,
        "product": 7,
        "size": "S",
        "color": "Terracotta",
        "color_hex": "#B58D82",
        "sku": "ATV-007-S",
        "stock": 18,
        "price": "76.00"
      },
      {
        "id": 703,
        "product": 7,
        "size": "M",
        "color": "Terracotta",
        "color_hex": "#B58D82",
        "sku": "ATV-007-M",
        "stock": 18,
        "price": "76.00"
      },
      {
        "id": 704,
        "product": 7,
        "size": "L",
        "color": "Terracotta",
        "color_hex": "#B58D82",
        "sku": "ATV-007-L",
        "stock": 18,
        "price": "76.00"
      }
    ],
    "garment_asset": {
      "resolved_front_image": "/garments/dusty-terracotta-organic-tee.png",
      "resolved_transparent_image": "/garments/dusty-terracotta-organic-tee.png",
      "resolved_thumbnail": "/garments/dusty-terracotta-organic-tee.png",
      "garment_category": "tshirts",
      "asset_metadata": {
        "anchor": "torso",
        "widthScale": 1.56,
        "heightScale": 1.34,
        "yOffsetRatio": -0.14
      }
    },
    "available_colors": [
      {
        "name": "Terracotta",
        "hex": "#B58D82"
      }
    ],
    "available_sizes": [
      "XS",
      "S",
      "M",
      "L"
    ]
  },
  {
    "id": 8,
    "name": "Eucalyptus Soft Jersey Tee",
    "slug": "eucalyptus-soft-jersey-tee",
    "description": "Muted eucalyptus sage organic cotton tee with fine ribbed neckline.",
    "price": "76.00",
    "category": 1,
    "gender": "women",
    "brand": "ATELIER V",
    "stock": 72,
    "is_featured": false,
    "is_new_arrival": false,
    "is_active": true,
    "created_at": "2026-12-17T00:00:00Z",
    "variants": [
      {
        "id": 801,
        "product": 8,
        "size": "XS",
        "color": "Eucalyptus",
        "color_hex": "#7A8C84",
        "sku": "ATV-008-XS",
        "stock": 18,
        "price": "76.00"
      },
      {
        "id": 802,
        "product": 8,
        "size": "S",
        "color": "Eucalyptus",
        "color_hex": "#7A8C84",
        "sku": "ATV-008-S",
        "stock": 18,
        "price": "76.00"
      },
      {
        "id": 803,
        "product": 8,
        "size": "M",
        "color": "Eucalyptus",
        "color_hex": "#7A8C84",
        "sku": "ATV-008-M",
        "stock": 18,
        "price": "76.00"
      },
      {
        "id": 804,
        "product": 8,
        "size": "L",
        "color": "Eucalyptus",
        "color_hex": "#7A8C84",
        "sku": "ATV-008-L",
        "stock": 18,
        "price": "76.00"
      }
    ],
    "garment_asset": {
      "resolved_front_image": "/garments/eucalyptus-soft-jersey-tee.png",
      "resolved_transparent_image": "/garments/eucalyptus-soft-jersey-tee.png",
      "resolved_thumbnail": "/garments/eucalyptus-soft-jersey-tee.png",
      "garment_category": "tshirts",
      "asset_metadata": {
        "anchor": "torso",
        "widthScale": 1.56,
        "heightScale": 1.34,
        "yOffsetRatio": -0.14
      }
    },
    "available_colors": [
      {
        "name": "Eucalyptus",
        "hex": "#7A8C84"
      }
    ],
    "available_sizes": [
      "XS",
      "S",
      "M",
      "L"
    ]
  },
  {
    "id": 9,
    "name": "Bordeaux Luxury Cotton Tee",
    "slug": "bordeaux-luxury-cotton-tee",
    "description": "Deep bordeaux combed jersey crewneck tee with subtle tonal stitching.",
    "price": "78.00",
    "category": 1,
    "gender": "women",
    "brand": "ATELIER V",
    "stock": 72,
    "is_featured": false,
    "is_new_arrival": true,
    "is_active": true,
    "created_at": "2026-12-17T00:00:00Z",
    "variants": [
      {
        "id": 901,
        "product": 9,
        "size": "XS",
        "color": "Bordeaux",
        "color_hex": "#5C2A35",
        "sku": "ATV-009-XS",
        "stock": 18,
        "price": "78.00"
      },
      {
        "id": 902,
        "product": 9,
        "size": "S",
        "color": "Bordeaux",
        "color_hex": "#5C2A35",
        "sku": "ATV-009-S",
        "stock": 18,
        "price": "78.00"
      },
      {
        "id": 903,
        "product": 9,
        "size": "M",
        "color": "Bordeaux",
        "color_hex": "#5C2A35",
        "sku": "ATV-009-M",
        "stock": 18,
        "price": "78.00"
      },
      {
        "id": 904,
        "product": 9,
        "size": "L",
        "color": "Bordeaux",
        "color_hex": "#5C2A35",
        "sku": "ATV-009-L",
        "stock": 18,
        "price": "78.00"
      }
    ],
    "garment_asset": {
      "resolved_front_image": "/garments/bordeaux-luxury-cotton-tee.png",
      "resolved_transparent_image": "/garments/bordeaux-luxury-cotton-tee.png",
      "resolved_thumbnail": "/garments/bordeaux-luxury-cotton-tee.png",
      "garment_category": "tshirts",
      "asset_metadata": {
        "anchor": "torso",
        "widthScale": 1.56,
        "heightScale": 1.34,
        "yOffsetRatio": -0.14
      }
    },
    "available_colors": [
      {
        "name": "Bordeaux",
        "hex": "#5C2A35"
      }
    ],
    "available_sizes": [
      "XS",
      "S",
      "M",
      "L"
    ]
  },
  {
    "id": 10,
    "name": "Milan Sky Oxford Shirt",
    "slug": "milan-sky-oxford-shirt",
    "description": "Precision-cut Italian sky blue Oxford cotton shirt with structured collar and tonal cuffs.",
    "price": "165.00",
    "category": 2,
    "gender": "men",
    "brand": "ATELIER V",
    "stock": 72,
    "is_featured": true,
    "is_new_arrival": true,
    "is_active": true,
    "created_at": "2026-12-17T00:00:00Z",
    "variants": [
      {
        "id": 1001,
        "product": 10,
        "size": "S",
        "color": "Sky Blue",
        "color_hex": "#B9CDE2",
        "sku": "ATV-010-S",
        "stock": 18,
        "price": "165.00"
      },
      {
        "id": 1002,
        "product": 10,
        "size": "M",
        "color": "Sky Blue",
        "color_hex": "#B9CDE2",
        "sku": "ATV-010-M",
        "stock": 18,
        "price": "165.00"
      },
      {
        "id": 1003,
        "product": 10,
        "size": "L",
        "color": "Sky Blue",
        "color_hex": "#B9CDE2",
        "sku": "ATV-010-L",
        "stock": 18,
        "price": "165.00"
      },
      {
        "id": 1004,
        "product": 10,
        "size": "XL",
        "color": "Sky Blue",
        "color_hex": "#B9CDE2",
        "sku": "ATV-010-XL",
        "stock": 18,
        "price": "165.00"
      }
    ],
    "garment_asset": {
      "resolved_front_image": "/garments/milan-sky-oxford-shirt.png",
      "resolved_transparent_image": "/garments/milan-sky-oxford-shirt.png",
      "resolved_thumbnail": "/garments/milan-sky-oxford-shirt.png",
      "garment_category": "shirts",
      "asset_metadata": {
        "anchor": "torso",
        "widthScale": 1.72,
        "heightScale": 1.46,
        "yOffsetRatio": -0.16
      }
    },
    "available_colors": [
      {
        "name": "Sky Blue",
        "hex": "#B9CDE2"
      }
    ],
    "available_sizes": [
      "S",
      "M",
      "L",
      "XL"
    ]
  },
  {
    "id": 11,
    "name": "Crisp Alabaster Poplin Shirt",
    "slug": "crisp-alabaster-poplin-shirt",
    "description": "Tailored long-sleeve cotton poplin dress shirt with crisp placket and pleated back yoke.",
    "price": "160.00",
    "category": 2,
    "gender": "men",
    "brand": "ATELIER V",
    "stock": 72,
    "is_featured": false,
    "is_new_arrival": false,
    "is_active": true,
    "created_at": "2026-12-17T00:00:00Z",
    "variants": [
      {
        "id": 1101,
        "product": 11,
        "size": "S",
        "color": "Alabaster",
        "color_hex": "#F0EEE9",
        "sku": "ATV-011-S",
        "stock": 18,
        "price": "160.00"
      },
      {
        "id": 1102,
        "product": 11,
        "size": "M",
        "color": "Alabaster",
        "color_hex": "#F0EEE9",
        "sku": "ATV-011-M",
        "stock": 18,
        "price": "160.00"
      },
      {
        "id": 1103,
        "product": 11,
        "size": "L",
        "color": "Alabaster",
        "color_hex": "#F0EEE9",
        "sku": "ATV-011-L",
        "stock": 18,
        "price": "160.00"
      },
      {
        "id": 1104,
        "product": 11,
        "size": "XL",
        "color": "Alabaster",
        "color_hex": "#F0EEE9",
        "sku": "ATV-011-XL",
        "stock": 18,
        "price": "160.00"
      }
    ],
    "garment_asset": {
      "resolved_front_image": "/garments/crisp-alabaster-poplin-shirt.png",
      "resolved_transparent_image": "/garments/crisp-alabaster-poplin-shirt.png",
      "resolved_thumbnail": "/garments/crisp-alabaster-poplin-shirt.png",
      "garment_category": "shirts",
      "asset_metadata": {
        "anchor": "torso",
        "widthScale": 1.72,
        "heightScale": 1.46,
        "yOffsetRatio": -0.16
      }
    },
    "available_colors": [
      {
        "name": "Alabaster",
        "hex": "#F0EEE9"
      }
    ],
    "available_sizes": [
      "S",
      "M",
      "L",
      "XL"
    ]
  },
  {
    "id": 12,
    "name": "Slate Midnight Oxford Shirt",
    "slug": "slate-midnight-oxford-shirt",
    "description": "Deep slate-navy Oxford weave shirt for sharp evening and minimalist formal wear.",
    "price": "170.00",
    "category": 2,
    "gender": "men",
    "brand": "ATELIER V",
    "stock": 72,
    "is_featured": false,
    "is_new_arrival": true,
    "is_active": true,
    "created_at": "2026-12-17T00:00:00Z",
    "variants": [
      {
        "id": 1201,
        "product": 12,
        "size": "S",
        "color": "Slate Midnight",
        "color_hex": "#242A34",
        "sku": "ATV-012-S",
        "stock": 18,
        "price": "170.00"
      },
      {
        "id": 1202,
        "product": 12,
        "size": "M",
        "color": "Slate Midnight",
        "color_hex": "#242A34",
        "sku": "ATV-012-M",
        "stock": 18,
        "price": "170.00"
      },
      {
        "id": 1203,
        "product": 12,
        "size": "L",
        "color": "Slate Midnight",
        "color_hex": "#242A34",
        "sku": "ATV-012-L",
        "stock": 18,
        "price": "170.00"
      },
      {
        "id": 1204,
        "product": 12,
        "size": "XL",
        "color": "Slate Midnight",
        "color_hex": "#242A34",
        "sku": "ATV-012-XL",
        "stock": 18,
        "price": "170.00"
      }
    ],
    "garment_asset": {
      "resolved_front_image": "/garments/slate-midnight-oxford-shirt.png",
      "resolved_transparent_image": "/garments/slate-midnight-oxford-shirt.png",
      "resolved_thumbnail": "/garments/slate-midnight-oxford-shirt.png",
      "garment_category": "shirts",
      "asset_metadata": {
        "anchor": "torso",
        "widthScale": 1.72,
        "heightScale": 1.46,
        "yOffsetRatio": -0.16
      }
    },
    "available_colors": [
      {
        "name": "Slate Midnight",
        "hex": "#242A34"
      }
    ],
    "available_sizes": [
      "S",
      "M",
      "L",
      "XL"
    ]
  },
  {
    "id": 13,
    "name": "Olive Twill Atelier Shirt",
    "slug": "olive-twill-atelier-shirt",
    "description": "Brushed olive cotton twill button-down with single chest pocket and curved hem.",
    "price": "168.00",
    "category": 2,
    "gender": "men",
    "brand": "ATELIER V",
    "stock": 72,
    "is_featured": false,
    "is_new_arrival": true,
    "is_active": true,
    "created_at": "2026-12-17T00:00:00Z",
    "variants": [
      {
        "id": 1301,
        "product": 13,
        "size": "S",
        "color": "Olive",
        "color_hex": "#495449",
        "sku": "ATV-013-S",
        "stock": 18,
        "price": "168.00"
      },
      {
        "id": 1302,
        "product": 13,
        "size": "M",
        "color": "Olive",
        "color_hex": "#495449",
        "sku": "ATV-013-M",
        "stock": 18,
        "price": "168.00"
      },
      {
        "id": 1303,
        "product": 13,
        "size": "L",
        "color": "Olive",
        "color_hex": "#495449",
        "sku": "ATV-013-L",
        "stock": 18,
        "price": "168.00"
      },
      {
        "id": 1304,
        "product": 13,
        "size": "XL",
        "color": "Olive",
        "color_hex": "#495449",
        "sku": "ATV-013-XL",
        "stock": 18,
        "price": "168.00"
      }
    ],
    "garment_asset": {
      "resolved_front_image": "/garments/olive-twill-atelier-shirt.png",
      "resolved_transparent_image": "/garments/olive-twill-atelier-shirt.png",
      "resolved_thumbnail": "/garments/olive-twill-atelier-shirt.png",
      "garment_category": "shirts",
      "asset_metadata": {
        "anchor": "torso",
        "widthScale": 1.72,
        "heightScale": 1.46,
        "yOffsetRatio": -0.16
      }
    },
    "available_colors": [
      {
        "name": "Olive",
        "hex": "#495449"
      }
    ],
    "available_sizes": [
      "S",
      "M",
      "L",
      "XL"
    ]
  },
  {
    "id": 14,
    "name": "Warm Sand Linen-Blend Shirt",
    "slug": "warm-sand-linen-blend-shirt",
    "description": "Breathable sand cotton-linen dress shirt tailored for refined resort elegance.",
    "price": "172.00",
    "category": 2,
    "gender": "men",
    "brand": "ATELIER V",
    "stock": 72,
    "is_featured": false,
    "is_new_arrival": false,
    "is_active": true,
    "created_at": "2026-12-17T00:00:00Z",
    "variants": [
      {
        "id": 1401,
        "product": 14,
        "size": "S",
        "color": "Warm Sand",
        "color_hex": "#D4C6B4",
        "sku": "ATV-014-S",
        "stock": 18,
        "price": "172.00"
      },
      {
        "id": 1402,
        "product": 14,
        "size": "M",
        "color": "Warm Sand",
        "color_hex": "#D4C6B4",
        "sku": "ATV-014-M",
        "stock": 18,
        "price": "172.00"
      },
      {
        "id": 1403,
        "product": 14,
        "size": "L",
        "color": "Warm Sand",
        "color_hex": "#D4C6B4",
        "sku": "ATV-014-L",
        "stock": 18,
        "price": "172.00"
      },
      {
        "id": 1404,
        "product": 14,
        "size": "XL",
        "color": "Warm Sand",
        "color_hex": "#D4C6B4",
        "sku": "ATV-014-XL",
        "stock": 18,
        "price": "172.00"
      }
    ],
    "garment_asset": {
      "resolved_front_image": "/garments/warm-sand-linen-blend-shirt.png",
      "resolved_transparent_image": "/garments/warm-sand-linen-blend-shirt.png",
      "resolved_thumbnail": "/garments/warm-sand-linen-blend-shirt.png",
      "garment_category": "shirts",
      "asset_metadata": {
        "anchor": "torso",
        "widthScale": 1.72,
        "heightScale": 1.46,
        "yOffsetRatio": -0.16
      }
    },
    "available_colors": [
      {
        "name": "Warm Sand",
        "hex": "#D4C6B4"
      }
    ],
    "available_sizes": [
      "S",
      "M",
      "L",
      "XL"
    ]
  },
  {
    "id": 15,
    "name": "Champagne Draped Silk Blouse",
    "slug": "champagne-draped-silk-blouse",
    "description": "Fluid 100% mulberry silk button-up blouse with softly gathered cuffs and luminous sheen.",
    "price": "215.00",
    "category": 2,
    "gender": "women",
    "brand": "ATELIER V",
    "stock": 72,
    "is_featured": true,
    "is_new_arrival": true,
    "is_active": true,
    "created_at": "2026-12-17T00:00:00Z",
    "variants": [
      {
        "id": 1501,
        "product": 15,
        "size": "XS",
        "color": "Champagne",
        "color_hex": "#EAE1D3",
        "sku": "ATV-015-XS",
        "stock": 18,
        "price": "215.00"
      },
      {
        "id": 1502,
        "product": 15,
        "size": "S",
        "color": "Champagne",
        "color_hex": "#EAE1D3",
        "sku": "ATV-015-S",
        "stock": 18,
        "price": "215.00"
      },
      {
        "id": 1503,
        "product": 15,
        "size": "M",
        "color": "Champagne",
        "color_hex": "#EAE1D3",
        "sku": "ATV-015-M",
        "stock": 18,
        "price": "215.00"
      },
      {
        "id": 1504,
        "product": 15,
        "size": "L",
        "color": "Champagne",
        "color_hex": "#EAE1D3",
        "sku": "ATV-015-L",
        "stock": 18,
        "price": "215.00"
      }
    ],
    "garment_asset": {
      "resolved_front_image": "/garments/champagne-draped-silk-blouse.png",
      "resolved_transparent_image": "/garments/champagne-draped-silk-blouse.png",
      "resolved_thumbnail": "/garments/champagne-draped-silk-blouse.png",
      "garment_category": "shirts",
      "asset_metadata": {
        "anchor": "torso",
        "widthScale": 1.66,
        "heightScale": 1.42,
        "yOffsetRatio": -0.15
      }
    },
    "available_colors": [
      {
        "name": "Champagne",
        "hex": "#EAE1D3"
      }
    ],
    "available_sizes": [
      "XS",
      "S",
      "M",
      "L"
    ]
  },
  {
    "id": 16,
    "name": "Obsidian Mulberry Silk Blouse",
    "slug": "obsidian-mulberry-silk-blouse",
    "description": "Lustrous noir silk blouse tailored with a relaxed drape and concealed front placket.",
    "price": "220.00",
    "category": 2,
    "gender": "women",
    "brand": "ATELIER V",
    "stock": 72,
    "is_featured": false,
    "is_new_arrival": true,
    "is_active": true,
    "created_at": "2026-12-17T00:00:00Z",
    "variants": [
      {
        "id": 1601,
        "product": 16,
        "size": "XS",
        "color": "Obsidian",
        "color_hex": "#222024",
        "sku": "ATV-016-XS",
        "stock": 18,
        "price": "220.00"
      },
      {
        "id": 1602,
        "product": 16,
        "size": "S",
        "color": "Obsidian",
        "color_hex": "#222024",
        "sku": "ATV-016-S",
        "stock": 18,
        "price": "220.00"
      },
      {
        "id": 1603,
        "product": 16,
        "size": "M",
        "color": "Obsidian",
        "color_hex": "#222024",
        "sku": "ATV-016-M",
        "stock": 18,
        "price": "220.00"
      },
      {
        "id": 1604,
        "product": 16,
        "size": "L",
        "color": "Obsidian",
        "color_hex": "#222024",
        "sku": "ATV-016-L",
        "stock": 18,
        "price": "220.00"
      }
    ],
    "garment_asset": {
      "resolved_front_image": "/garments/obsidian-mulberry-silk-blouse.png",
      "resolved_transparent_image": "/garments/obsidian-mulberry-silk-blouse.png",
      "resolved_thumbnail": "/garments/obsidian-mulberry-silk-blouse.png",
      "garment_category": "shirts",
      "asset_metadata": {
        "anchor": "torso",
        "widthScale": 1.66,
        "heightScale": 1.42,
        "yOffsetRatio": -0.15
      }
    },
    "available_colors": [
      {
        "name": "Obsidian",
        "hex": "#222024"
      }
    ],
    "available_sizes": [
      "XS",
      "S",
      "M",
      "L"
    ]
  },
  {
    "id": 17,
    "name": "Eucalyptus Silk Atelier Shirt",
    "slug": "eucalyptus-silk-atelier-shirt",
    "description": "Muted eucalyptus green silk shirt offering an airy silhouette and delicate pointed collar.",
    "price": "215.00",
    "category": 2,
    "gender": "women",
    "brand": "ATELIER V",
    "stock": 72,
    "is_featured": false,
    "is_new_arrival": false,
    "is_active": true,
    "created_at": "2026-12-17T00:00:00Z",
    "variants": [
      {
        "id": 1701,
        "product": 17,
        "size": "XS",
        "color": "Eucalyptus",
        "color_hex": "#5E716A",
        "sku": "ATV-017-XS",
        "stock": 18,
        "price": "215.00"
      },
      {
        "id": 1702,
        "product": 17,
        "size": "S",
        "color": "Eucalyptus",
        "color_hex": "#5E716A",
        "sku": "ATV-017-S",
        "stock": 18,
        "price": "215.00"
      },
      {
        "id": 1703,
        "product": 17,
        "size": "M",
        "color": "Eucalyptus",
        "color_hex": "#5E716A",
        "sku": "ATV-017-M",
        "stock": 18,
        "price": "215.00"
      },
      {
        "id": 1704,
        "product": 17,
        "size": "L",
        "color": "Eucalyptus",
        "color_hex": "#5E716A",
        "sku": "ATV-017-L",
        "stock": 18,
        "price": "215.00"
      }
    ],
    "garment_asset": {
      "resolved_front_image": "/garments/eucalyptus-silk-atelier-shirt.png",
      "resolved_transparent_image": "/garments/eucalyptus-silk-atelier-shirt.png",
      "resolved_thumbnail": "/garments/eucalyptus-silk-atelier-shirt.png",
      "garment_category": "shirts",
      "asset_metadata": {
        "anchor": "torso",
        "widthScale": 1.66,
        "heightScale": 1.42,
        "yOffsetRatio": -0.15
      }
    },
    "available_colors": [
      {
        "name": "Eucalyptus",
        "hex": "#5E716A"
      }
    ],
    "available_sizes": [
      "XS",
      "S",
      "M",
      "L"
    ]
  },
  {
    "id": 18,
    "name": "Rosewood Mulberry Silk Shirt",
    "slug": "rosewood-mulberry-silk-shirt",
    "description": "Rich rosewood mulberry silk blouse with luminous satin drape and tailored cuffs.",
    "price": "220.00",
    "category": 2,
    "gender": "women",
    "brand": "ATELIER V",
    "stock": 72,
    "is_featured": false,
    "is_new_arrival": true,
    "is_active": true,
    "created_at": "2026-12-17T00:00:00Z",
    "variants": [
      {
        "id": 1801,
        "product": 18,
        "size": "XS",
        "color": "Rosewood",
        "color_hex": "#964955",
        "sku": "ATV-018-XS",
        "stock": 18,
        "price": "220.00"
      },
      {
        "id": 1802,
        "product": 18,
        "size": "S",
        "color": "Rosewood",
        "color_hex": "#964955",
        "sku": "ATV-018-S",
        "stock": 18,
        "price": "220.00"
      },
      {
        "id": 1803,
        "product": 18,
        "size": "M",
        "color": "Rosewood",
        "color_hex": "#964955",
        "sku": "ATV-018-M",
        "stock": 18,
        "price": "220.00"
      },
      {
        "id": 1804,
        "product": 18,
        "size": "L",
        "color": "Rosewood",
        "color_hex": "#964955",
        "sku": "ATV-018-L",
        "stock": 18,
        "price": "220.00"
      }
    ],
    "garment_asset": {
      "resolved_front_image": "/garments/rosewood-mulberry-silk-shirt.png",
      "resolved_transparent_image": "/garments/rosewood-mulberry-silk-shirt.png",
      "resolved_thumbnail": "/garments/rosewood-mulberry-silk-shirt.png",
      "garment_category": "shirts",
      "asset_metadata": {
        "anchor": "torso",
        "widthScale": 1.66,
        "heightScale": 1.42,
        "yOffsetRatio": -0.15
      }
    },
    "available_colors": [
      {
        "name": "Rosewood",
        "hex": "#964955"
      }
    ],
    "available_sizes": [
      "XS",
      "S",
      "M",
      "L"
    ]
  },
  {
    "id": 19,
    "name": "Rosewood Mulberry Silk Midi Dress",
    "slug": "rosewood-mulberry-silk-midi-dress",
    "description": "Bias-cut mulberry silk midi dress with sculpted bodice and fluid A-line movement.",
    "price": "340.00",
    "category": 3,
    "gender": "women",
    "brand": "ATELIER V",
    "stock": 72,
    "is_featured": true,
    "is_new_arrival": true,
    "is_active": true,
    "created_at": "2026-12-17T00:00:00Z",
    "variants": [
      {
        "id": 1901,
        "product": 19,
        "size": "XS",
        "color": "Rosewood",
        "color_hex": "#6D2835",
        "sku": "ATV-019-XS",
        "stock": 18,
        "price": "340.00"
      },
      {
        "id": 1902,
        "product": 19,
        "size": "S",
        "color": "Rosewood",
        "color_hex": "#6D2835",
        "sku": "ATV-019-S",
        "stock": 18,
        "price": "340.00"
      },
      {
        "id": 1903,
        "product": 19,
        "size": "M",
        "color": "Rosewood",
        "color_hex": "#6D2835",
        "sku": "ATV-019-M",
        "stock": 18,
        "price": "340.00"
      },
      {
        "id": 1904,
        "product": 19,
        "size": "L",
        "color": "Rosewood",
        "color_hex": "#6D2835",
        "sku": "ATV-019-L",
        "stock": 18,
        "price": "340.00"
      }
    ],
    "garment_asset": {
      "resolved_front_image": "/garments/rosewood-mulberry-silk-midi-dress.png",
      "resolved_transparent_image": "/garments/rosewood-mulberry-silk-midi-dress.png",
      "resolved_thumbnail": "/garments/rosewood-mulberry-silk-midi-dress.png",
      "garment_category": "dresses",
      "asset_metadata": {
        "anchor": "full",
        "widthScale": 1.66,
        "heightScale": 2.08,
        "yOffsetRatio": -0.14
      }
    },
    "available_colors": [
      {
        "name": "Rosewood",
        "hex": "#6D2835"
      }
    ],
    "available_sizes": [
      "XS",
      "S",
      "M",
      "L"
    ]
  },
  {
    "id": 20,
    "name": "Emerald Satin Silk Midi Dress",
    "slug": "emerald-satin-silk-midi-dress",
    "description": "Deep emerald green silk midi dress with luminous drape and clean tailored waist.",
    "price": "345.00",
    "category": 3,
    "gender": "women",
    "brand": "ATELIER V",
    "stock": 72,
    "is_featured": true,
    "is_new_arrival": true,
    "is_active": true,
    "created_at": "2026-12-17T00:00:00Z",
    "variants": [
      {
        "id": 2001,
        "product": 20,
        "size": "XS",
        "color": "Emerald",
        "color_hex": "#1B3B36",
        "sku": "ATV-020-XS",
        "stock": 18,
        "price": "345.00"
      },
      {
        "id": 2002,
        "product": 20,
        "size": "S",
        "color": "Emerald",
        "color_hex": "#1B3B36",
        "sku": "ATV-020-S",
        "stock": 18,
        "price": "345.00"
      },
      {
        "id": 2003,
        "product": 20,
        "size": "M",
        "color": "Emerald",
        "color_hex": "#1B3B36",
        "sku": "ATV-020-M",
        "stock": 18,
        "price": "345.00"
      },
      {
        "id": 2004,
        "product": 20,
        "size": "L",
        "color": "Emerald",
        "color_hex": "#1B3B36",
        "sku": "ATV-020-L",
        "stock": 18,
        "price": "345.00"
      }
    ],
    "garment_asset": {
      "resolved_front_image": "/garments/emerald-satin-silk-midi-dress.png",
      "resolved_transparent_image": "/garments/emerald-satin-silk-midi-dress.png",
      "resolved_thumbnail": "/garments/emerald-satin-silk-midi-dress.png",
      "garment_category": "dresses",
      "asset_metadata": {
        "anchor": "full",
        "widthScale": 1.66,
        "heightScale": 2.08,
        "yOffsetRatio": -0.14
      }
    },
    "available_colors": [
      {
        "name": "Emerald",
        "hex": "#1B3B36"
      }
    ],
    "available_sizes": [
      "XS",
      "S",
      "M",
      "L"
    ]
  },
  {
    "id": 21,
    "name": "Noir Evening Silk Midi Dress",
    "slug": "noir-evening-silk-midi-dress",
    "description": "Timeless midnight black mulberry silk midi dress designed for modern evening silhouettes.",
    "price": "350.00",
    "category": 3,
    "gender": "women",
    "brand": "ATELIER V",
    "stock": 72,
    "is_featured": false,
    "is_new_arrival": true,
    "is_active": true,
    "created_at": "2026-12-17T00:00:00Z",
    "variants": [
      {
        "id": 2101,
        "product": 21,
        "size": "XS",
        "color": "Noir",
        "color_hex": "#1C1C22",
        "sku": "ATV-021-XS",
        "stock": 18,
        "price": "350.00"
      },
      {
        "id": 2102,
        "product": 21,
        "size": "S",
        "color": "Noir",
        "color_hex": "#1C1C22",
        "sku": "ATV-021-S",
        "stock": 18,
        "price": "350.00"
      },
      {
        "id": 2103,
        "product": 21,
        "size": "M",
        "color": "Noir",
        "color_hex": "#1C1C22",
        "sku": "ATV-021-M",
        "stock": 18,
        "price": "350.00"
      },
      {
        "id": 2104,
        "product": 21,
        "size": "L",
        "color": "Noir",
        "color_hex": "#1C1C22",
        "sku": "ATV-021-L",
        "stock": 18,
        "price": "350.00"
      }
    ],
    "garment_asset": {
      "resolved_front_image": "/garments/noir-evening-silk-midi-dress.png",
      "resolved_transparent_image": "/garments/noir-evening-silk-midi-dress.png",
      "resolved_thumbnail": "/garments/noir-evening-silk-midi-dress.png",
      "garment_category": "dresses",
      "asset_metadata": {
        "anchor": "full",
        "widthScale": 1.66,
        "heightScale": 2.08,
        "yOffsetRatio": -0.14
      }
    },
    "available_colors": [
      {
        "name": "Noir",
        "hex": "#1C1C22"
      }
    ],
    "available_sizes": [
      "XS",
      "S",
      "M",
      "L"
    ]
  },
  {
    "id": 22,
    "name": "Cobalt Midnight Silk Dress",
    "slug": "cobalt-midnight-silk-dress",
    "description": "Lustrous cobalt-navy silk midi dress with sculpted neckline and bias skirt.",
    "price": "345.00",
    "category": 3,
    "gender": "women",
    "brand": "ATELIER V",
    "stock": 72,
    "is_featured": false,
    "is_new_arrival": false,
    "is_active": true,
    "created_at": "2026-12-17T00:00:00Z",
    "variants": [
      {
        "id": 2201,
        "product": 22,
        "size": "XS",
        "color": "Cobalt Midnight",
        "color_hex": "#263652",
        "sku": "ATV-022-XS",
        "stock": 18,
        "price": "345.00"
      },
      {
        "id": 2202,
        "product": 22,
        "size": "S",
        "color": "Cobalt Midnight",
        "color_hex": "#263652",
        "sku": "ATV-022-S",
        "stock": 18,
        "price": "345.00"
      },
      {
        "id": 2203,
        "product": 22,
        "size": "M",
        "color": "Cobalt Midnight",
        "color_hex": "#263652",
        "sku": "ATV-022-M",
        "stock": 18,
        "price": "345.00"
      },
      {
        "id": 2204,
        "product": 22,
        "size": "L",
        "color": "Cobalt Midnight",
        "color_hex": "#263652",
        "sku": "ATV-022-L",
        "stock": 18,
        "price": "345.00"
      }
    ],
    "garment_asset": {
      "resolved_front_image": "/garments/cobalt-midnight-silk-dress.png",
      "resolved_transparent_image": "/garments/cobalt-midnight-silk-dress.png",
      "resolved_thumbnail": "/garments/cobalt-midnight-silk-dress.png",
      "garment_category": "dresses",
      "asset_metadata": {
        "anchor": "full",
        "widthScale": 1.66,
        "heightScale": 2.08,
        "yOffsetRatio": -0.14
      }
    },
    "available_colors": [
      {
        "name": "Cobalt Midnight",
        "hex": "#263652"
      }
    ],
    "available_sizes": [
      "XS",
      "S",
      "M",
      "L"
    ]
  },
  {
    "id": 23,
    "name": "Blush Rose Silk Midi Dress",
    "slug": "blush-rose-silk-midi-dress",
    "description": "Soft blush rose mulberry silk dress tailored with an understated fluid silhouette.",
    "price": "340.00",
    "category": 3,
    "gender": "women",
    "brand": "ATELIER V",
    "stock": 72,
    "is_featured": false,
    "is_new_arrival": true,
    "is_active": true,
    "created_at": "2026-12-17T00:00:00Z",
    "variants": [
      {
        "id": 2301,
        "product": 23,
        "size": "XS",
        "color": "Blush Rose",
        "color_hex": "#C29B8E",
        "sku": "ATV-023-XS",
        "stock": 18,
        "price": "340.00"
      },
      {
        "id": 2302,
        "product": 23,
        "size": "S",
        "color": "Blush Rose",
        "color_hex": "#C29B8E",
        "sku": "ATV-023-S",
        "stock": 18,
        "price": "340.00"
      },
      {
        "id": 2303,
        "product": 23,
        "size": "M",
        "color": "Blush Rose",
        "color_hex": "#C29B8E",
        "sku": "ATV-023-M",
        "stock": 18,
        "price": "340.00"
      },
      {
        "id": 2304,
        "product": 23,
        "size": "L",
        "color": "Blush Rose",
        "color_hex": "#C29B8E",
        "sku": "ATV-023-L",
        "stock": 18,
        "price": "340.00"
      }
    ],
    "garment_asset": {
      "resolved_front_image": "/garments/blush-rose-silk-midi-dress.png",
      "resolved_transparent_image": "/garments/blush-rose-silk-midi-dress.png",
      "resolved_thumbnail": "/garments/blush-rose-silk-midi-dress.png",
      "garment_category": "dresses",
      "asset_metadata": {
        "anchor": "full",
        "widthScale": 1.66,
        "heightScale": 2.08,
        "yOffsetRatio": -0.14
      }
    },
    "available_colors": [
      {
        "name": "Blush Rose",
        "hex": "#C29B8E"
      }
    ],
    "available_sizes": [
      "XS",
      "S",
      "M",
      "L"
    ]
  },
  {
    "id": 24,
    "name": "Silver Champagne Pleated Dress",
    "slug": "silver-champagne-pleated-dress",
    "description": "Sleeveless sunray-pleated satin cocktail dress with architectural waist definition.",
    "price": "385.00",
    "category": 3,
    "gender": "women",
    "brand": "ATELIER V",
    "stock": 72,
    "is_featured": true,
    "is_new_arrival": true,
    "is_active": true,
    "created_at": "2026-12-17T00:00:00Z",
    "variants": [
      {
        "id": 2401,
        "product": 24,
        "size": "XS",
        "color": "Silver Champagne",
        "color_hex": "#D5CEC4",
        "sku": "ATV-024-XS",
        "stock": 18,
        "price": "385.00"
      },
      {
        "id": 2402,
        "product": 24,
        "size": "S",
        "color": "Silver Champagne",
        "color_hex": "#D5CEC4",
        "sku": "ATV-024-S",
        "stock": 18,
        "price": "385.00"
      },
      {
        "id": 2403,
        "product": 24,
        "size": "M",
        "color": "Silver Champagne",
        "color_hex": "#D5CEC4",
        "sku": "ATV-024-M",
        "stock": 18,
        "price": "385.00"
      },
      {
        "id": 2404,
        "product": 24,
        "size": "L",
        "color": "Silver Champagne",
        "color_hex": "#D5CEC4",
        "sku": "ATV-024-L",
        "stock": 18,
        "price": "385.00"
      }
    ],
    "garment_asset": {
      "resolved_front_image": "/garments/silver-champagne-pleated-dress.png",
      "resolved_transparent_image": "/garments/silver-champagne-pleated-dress.png",
      "resolved_thumbnail": "/garments/silver-champagne-pleated-dress.png",
      "garment_category": "dresses",
      "asset_metadata": {
        "anchor": "full",
        "widthScale": 1.64,
        "heightScale": 2.05,
        "yOffsetRatio": -0.14
      }
    },
    "available_colors": [
      {
        "name": "Silver Champagne",
        "hex": "#D5CEC4"
      }
    ],
    "available_sizes": [
      "XS",
      "S",
      "M",
      "L"
    ]
  },
  {
    "id": 25,
    "name": "Sapphire Pleated Cocktail Dress",
    "slug": "sapphire-pleated-cocktail-dress",
    "description": "Deep sapphire pleated satin evening dress crafted for luminous movement.",
    "price": "390.00",
    "category": 3,
    "gender": "women",
    "brand": "ATELIER V",
    "stock": 72,
    "is_featured": false,
    "is_new_arrival": true,
    "is_active": true,
    "created_at": "2026-12-17T00:00:00Z",
    "variants": [
      {
        "id": 2501,
        "product": 25,
        "size": "XS",
        "color": "Sapphire",
        "color_hex": "#1E2942",
        "sku": "ATV-025-XS",
        "stock": 18,
        "price": "390.00"
      },
      {
        "id": 2502,
        "product": 25,
        "size": "S",
        "color": "Sapphire",
        "color_hex": "#1E2942",
        "sku": "ATV-025-S",
        "stock": 18,
        "price": "390.00"
      },
      {
        "id": 2503,
        "product": 25,
        "size": "M",
        "color": "Sapphire",
        "color_hex": "#1E2942",
        "sku": "ATV-025-M",
        "stock": 18,
        "price": "390.00"
      },
      {
        "id": 2504,
        "product": 25,
        "size": "L",
        "color": "Sapphire",
        "color_hex": "#1E2942",
        "sku": "ATV-025-L",
        "stock": 18,
        "price": "390.00"
      }
    ],
    "garment_asset": {
      "resolved_front_image": "/garments/sapphire-pleated-cocktail-dress.png",
      "resolved_transparent_image": "/garments/sapphire-pleated-cocktail-dress.png",
      "resolved_thumbnail": "/garments/sapphire-pleated-cocktail-dress.png",
      "garment_category": "dresses",
      "asset_metadata": {
        "anchor": "full",
        "widthScale": 1.64,
        "heightScale": 2.05,
        "yOffsetRatio": -0.14
      }
    },
    "available_colors": [
      {
        "name": "Sapphire",
        "hex": "#1E2942"
      }
    ],
    "available_sizes": [
      "XS",
      "S",
      "M",
      "L"
    ]
  },
  {
    "id": 26,
    "name": "Crimson Pleated Gala Dress",
    "slug": "crimson-pleated-gala-dress",
    "description": "Rich crimson pleated satin dress with tailored bodice and fluid midi hem.",
    "price": "390.00",
    "category": 3,
    "gender": "women",
    "brand": "ATELIER V",
    "stock": 72,
    "is_featured": false,
    "is_new_arrival": false,
    "is_active": true,
    "created_at": "2026-12-17T00:00:00Z",
    "variants": [
      {
        "id": 2601,
        "product": 26,
        "size": "XS",
        "color": "Crimson",
        "color_hex": "#7A232E",
        "sku": "ATV-026-XS",
        "stock": 18,
        "price": "390.00"
      },
      {
        "id": 2602,
        "product": 26,
        "size": "S",
        "color": "Crimson",
        "color_hex": "#7A232E",
        "sku": "ATV-026-S",
        "stock": 18,
        "price": "390.00"
      },
      {
        "id": 2603,
        "product": 26,
        "size": "M",
        "color": "Crimson",
        "color_hex": "#7A232E",
        "sku": "ATV-026-M",
        "stock": 18,
        "price": "390.00"
      },
      {
        "id": 2604,
        "product": 26,
        "size": "L",
        "color": "Crimson",
        "color_hex": "#7A232E",
        "sku": "ATV-026-L",
        "stock": 18,
        "price": "390.00"
      }
    ],
    "garment_asset": {
      "resolved_front_image": "/garments/crimson-pleated-gala-dress.png",
      "resolved_transparent_image": "/garments/crimson-pleated-gala-dress.png",
      "resolved_thumbnail": "/garments/crimson-pleated-gala-dress.png",
      "garment_category": "dresses",
      "asset_metadata": {
        "anchor": "full",
        "widthScale": 1.64,
        "heightScale": 2.05,
        "yOffsetRatio": -0.14
      }
    },
    "available_colors": [
      {
        "name": "Crimson",
        "hex": "#7A232E"
      }
    ],
    "available_sizes": [
      "XS",
      "S",
      "M",
      "L"
    ]
  },
  {
    "id": 27,
    "name": "Olive Moss Pleated Satin Dress",
    "slug": "olive-moss-pleated-satin-dress",
    "description": "Refined olive moss pleated satin cocktail dress with fitted waist seam.",
    "price": "385.00",
    "category": 3,
    "gender": "women",
    "brand": "ATELIER V",
    "stock": 72,
    "is_featured": false,
    "is_new_arrival": true,
    "is_active": true,
    "created_at": "2026-12-17T00:00:00Z",
    "variants": [
      {
        "id": 2701,
        "product": 27,
        "size": "XS",
        "color": "Olive Moss",
        "color_hex": "#2D3B32",
        "sku": "ATV-027-XS",
        "stock": 18,
        "price": "385.00"
      },
      {
        "id": 2702,
        "product": 27,
        "size": "S",
        "color": "Olive Moss",
        "color_hex": "#2D3B32",
        "sku": "ATV-027-S",
        "stock": 18,
        "price": "385.00"
      },
      {
        "id": 2703,
        "product": 27,
        "size": "M",
        "color": "Olive Moss",
        "color_hex": "#2D3B32",
        "sku": "ATV-027-M",
        "stock": 18,
        "price": "385.00"
      },
      {
        "id": 2704,
        "product": 27,
        "size": "L",
        "color": "Olive Moss",
        "color_hex": "#2D3B32",
        "sku": "ATV-027-L",
        "stock": 18,
        "price": "385.00"
      }
    ],
    "garment_asset": {
      "resolved_front_image": "/garments/olive-moss-pleated-satin-dress.png",
      "resolved_transparent_image": "/garments/olive-moss-pleated-satin-dress.png",
      "resolved_thumbnail": "/garments/olive-moss-pleated-satin-dress.png",
      "garment_category": "dresses",
      "asset_metadata": {
        "anchor": "full",
        "widthScale": 1.64,
        "heightScale": 2.05,
        "yOffsetRatio": -0.14
      }
    },
    "available_colors": [
      {
        "name": "Olive Moss",
        "hex": "#2D3B32"
      }
    ],
    "available_sizes": [
      "XS",
      "S",
      "M",
      "L"
    ]
  },
  {
    "id": 28,
    "name": "Obsidian Sunray Pleated Dress",
    "slug": "obsidian-sunray-pleated-dress",
    "description": "Architectural jet black sunray-pleated evening dress with clean midi proportions.",
    "price": "395.00",
    "category": 3,
    "gender": "women",
    "brand": "ATELIER V",
    "stock": 72,
    "is_featured": false,
    "is_new_arrival": true,
    "is_active": true,
    "created_at": "2026-12-17T00:00:00Z",
    "variants": [
      {
        "id": 2801,
        "product": 28,
        "size": "XS",
        "color": "Obsidian",
        "color_hex": "#242226",
        "sku": "ATV-028-XS",
        "stock": 18,
        "price": "395.00"
      },
      {
        "id": 2802,
        "product": 28,
        "size": "S",
        "color": "Obsidian",
        "color_hex": "#242226",
        "sku": "ATV-028-S",
        "stock": 18,
        "price": "395.00"
      },
      {
        "id": 2803,
        "product": 28,
        "size": "M",
        "color": "Obsidian",
        "color_hex": "#242226",
        "sku": "ATV-028-M",
        "stock": 18,
        "price": "395.00"
      },
      {
        "id": 2804,
        "product": 28,
        "size": "L",
        "color": "Obsidian",
        "color_hex": "#242226",
        "sku": "ATV-028-L",
        "stock": 18,
        "price": "395.00"
      }
    ],
    "garment_asset": {
      "resolved_front_image": "/garments/obsidian-sunray-pleated-dress.png",
      "resolved_transparent_image": "/garments/obsidian-sunray-pleated-dress.png",
      "resolved_thumbnail": "/garments/obsidian-sunray-pleated-dress.png",
      "garment_category": "dresses",
      "asset_metadata": {
        "anchor": "full",
        "widthScale": 1.64,
        "heightScale": 2.05,
        "yOffsetRatio": -0.14
      }
    },
    "available_colors": [
      {
        "name": "Obsidian",
        "hex": "#242226"
      }
    ],
    "available_sizes": [
      "XS",
      "S",
      "M",
      "L"
    ]
  },
  {
    "id": 29,
    "name": "Charcoal Tailored Wool Blazer",
    "slug": "charcoal-tailored-wool-blazer",
    "description": "Single-breasted Italian worsted wool blazer with sharp peak lapels and horn buttons.",
    "price": "420.00",
    "category": 5,
    "gender": "men",
    "brand": "ATELIER V",
    "stock": 72,
    "is_featured": true,
    "is_new_arrival": true,
    "is_active": true,
    "created_at": "2026-12-17T00:00:00Z",
    "variants": [
      {
        "id": 2901,
        "product": 29,
        "size": "S",
        "color": "Charcoal",
        "color_hex": "#4A4B4E",
        "sku": "ATV-029-S",
        "stock": 18,
        "price": "420.00"
      },
      {
        "id": 2902,
        "product": 29,
        "size": "M",
        "color": "Charcoal",
        "color_hex": "#4A4B4E",
        "sku": "ATV-029-M",
        "stock": 18,
        "price": "420.00"
      },
      {
        "id": 2903,
        "product": 29,
        "size": "L",
        "color": "Charcoal",
        "color_hex": "#4A4B4E",
        "sku": "ATV-029-L",
        "stock": 18,
        "price": "420.00"
      },
      {
        "id": 2904,
        "product": 29,
        "size": "XL",
        "color": "Charcoal",
        "color_hex": "#4A4B4E",
        "sku": "ATV-029-XL",
        "stock": 18,
        "price": "420.00"
      }
    ],
    "garment_asset": {
      "resolved_front_image": "/garments/charcoal-tailored-wool-blazer.png",
      "resolved_transparent_image": "/garments/charcoal-tailored-wool-blazer.png",
      "resolved_thumbnail": "/garments/charcoal-tailored-wool-blazer.png",
      "garment_category": "jackets",
      "asset_metadata": {
        "anchor": "torso",
        "widthScale": 1.82,
        "heightScale": 1.5,
        "yOffsetRatio": -0.18
      }
    },
    "available_colors": [
      {
        "name": "Charcoal",
        "hex": "#4A4B4E"
      }
    ],
    "available_sizes": [
      "S",
      "M",
      "L",
      "XL"
    ]
  },
  {
    "id": 30,
    "name": "Noir Architectural Wool Blazer",
    "slug": "noir-architectural-wool-blazer",
    "description": "Jet black structured wool blazer with clean welt pockets and tailored shoulder line.",
    "price": "435.00",
    "category": 5,
    "gender": "men",
    "brand": "ATELIER V",
    "stock": 72,
    "is_featured": true,
    "is_new_arrival": true,
    "is_active": true,
    "created_at": "2026-12-17T00:00:00Z",
    "variants": [
      {
        "id": 3001,
        "product": 30,
        "size": "S",
        "color": "Noir",
        "color_hex": "#18191C",
        "sku": "ATV-030-S",
        "stock": 18,
        "price": "435.00"
      },
      {
        "id": 3002,
        "product": 30,
        "size": "M",
        "color": "Noir",
        "color_hex": "#18191C",
        "sku": "ATV-030-M",
        "stock": 18,
        "price": "435.00"
      },
      {
        "id": 3003,
        "product": 30,
        "size": "L",
        "color": "Noir",
        "color_hex": "#18191C",
        "sku": "ATV-030-L",
        "stock": 18,
        "price": "435.00"
      },
      {
        "id": 3004,
        "product": 30,
        "size": "XL",
        "color": "Noir",
        "color_hex": "#18191C",
        "sku": "ATV-030-XL",
        "stock": 18,
        "price": "435.00"
      }
    ],
    "garment_asset": {
      "resolved_front_image": "/garments/noir-architectural-wool-blazer.png",
      "resolved_transparent_image": "/garments/noir-architectural-wool-blazer.png",
      "resolved_thumbnail": "/garments/noir-architectural-wool-blazer.png",
      "garment_category": "jackets",
      "asset_metadata": {
        "anchor": "torso",
        "widthScale": 1.82,
        "heightScale": 1.5,
        "yOffsetRatio": -0.18
      }
    },
    "available_colors": [
      {
        "name": "Noir",
        "hex": "#18191C"
      }
    ],
    "available_sizes": [
      "S",
      "M",
      "L",
      "XL"
    ]
  },
  {
    "id": 31,
    "name": "Midnight Navy Worsted Blazer",
    "slug": "midnight-navy-worsted-blazer",
    "description": "Deep navy tailored blazer spun from superfine merino wool for crisp evening structure.",
    "price": "425.00",
    "category": 5,
    "gender": "men",
    "brand": "ATELIER V",
    "stock": 72,
    "is_featured": false,
    "is_new_arrival": false,
    "is_active": true,
    "created_at": "2026-12-17T00:00:00Z",
    "variants": [
      {
        "id": 3101,
        "product": 31,
        "size": "S",
        "color": "Midnight Navy",
        "color_hex": "#1E2B3D",
        "sku": "ATV-031-S",
        "stock": 18,
        "price": "425.00"
      },
      {
        "id": 3102,
        "product": 31,
        "size": "M",
        "color": "Midnight Navy",
        "color_hex": "#1E2B3D",
        "sku": "ATV-031-M",
        "stock": 18,
        "price": "425.00"
      },
      {
        "id": 3103,
        "product": 31,
        "size": "L",
        "color": "Midnight Navy",
        "color_hex": "#1E2B3D",
        "sku": "ATV-031-L",
        "stock": 18,
        "price": "425.00"
      },
      {
        "id": 3104,
        "product": 31,
        "size": "XL",
        "color": "Midnight Navy",
        "color_hex": "#1E2B3D",
        "sku": "ATV-031-XL",
        "stock": 18,
        "price": "425.00"
      }
    ],
    "garment_asset": {
      "resolved_front_image": "/garments/midnight-navy-worsted-blazer.png",
      "resolved_transparent_image": "/garments/midnight-navy-worsted-blazer.png",
      "resolved_thumbnail": "/garments/midnight-navy-worsted-blazer.png",
      "garment_category": "jackets",
      "asset_metadata": {
        "anchor": "torso",
        "widthScale": 1.82,
        "heightScale": 1.5,
        "yOffsetRatio": -0.18
      }
    },
    "available_colors": [
      {
        "name": "Midnight Navy",
        "hex": "#1E2B3D"
      }
    ],
    "available_sizes": [
      "S",
      "M",
      "L",
      "XL"
    ]
  },
  {
    "id": 32,
    "name": "Warm Espresso Tailored Blazer",
    "slug": "warm-espresso-tailored-blazer",
    "description": "Rich espresso wool-cashmere blazer featuring structured shoulders and horn buttons.",
    "price": "430.00",
    "category": 5,
    "gender": "men",
    "brand": "ATELIER V",
    "stock": 72,
    "is_featured": false,
    "is_new_arrival": true,
    "is_active": true,
    "created_at": "2026-12-17T00:00:00Z",
    "variants": [
      {
        "id": 3201,
        "product": 32,
        "size": "S",
        "color": "Espresso",
        "color_hex": "#5A4B3E",
        "sku": "ATV-032-S",
        "stock": 18,
        "price": "430.00"
      },
      {
        "id": 3202,
        "product": 32,
        "size": "M",
        "color": "Espresso",
        "color_hex": "#5A4B3E",
        "sku": "ATV-032-M",
        "stock": 18,
        "price": "430.00"
      },
      {
        "id": 3203,
        "product": 32,
        "size": "L",
        "color": "Espresso",
        "color_hex": "#5A4B3E",
        "sku": "ATV-032-L",
        "stock": 18,
        "price": "430.00"
      },
      {
        "id": 3204,
        "product": 32,
        "size": "XL",
        "color": "Espresso",
        "color_hex": "#5A4B3E",
        "sku": "ATV-032-XL",
        "stock": 18,
        "price": "430.00"
      }
    ],
    "garment_asset": {
      "resolved_front_image": "/garments/warm-espresso-tailored-blazer.png",
      "resolved_transparent_image": "/garments/warm-espresso-tailored-blazer.png",
      "resolved_thumbnail": "/garments/warm-espresso-tailored-blazer.png",
      "garment_category": "jackets",
      "asset_metadata": {
        "anchor": "torso",
        "widthScale": 1.82,
        "heightScale": 1.5,
        "yOffsetRatio": -0.18
      }
    },
    "available_colors": [
      {
        "name": "Espresso",
        "hex": "#5A4B3E"
      }
    ],
    "available_sizes": [
      "S",
      "M",
      "L",
      "XL"
    ]
  },
  {
    "id": 33,
    "name": "Onyx Grain Leather Biker Jacket",
    "slug": "onyx-grain-leather-biker-jacket",
    "description": "Full-grain lambskin leather biker jacket with brushed silver zippers and notched lapels.",
    "price": "680.00",
    "category": 5,
    "gender": "men",
    "brand": "ATELIER V",
    "stock": 72,
    "is_featured": true,
    "is_new_arrival": true,
    "is_active": true,
    "created_at": "2026-12-17T00:00:00Z",
    "variants": [
      {
        "id": 3301,
        "product": 33,
        "size": "S",
        "color": "Onyx Black",
        "color_hex": "#1F2024",
        "sku": "ATV-033-S",
        "stock": 18,
        "price": "680.00"
      },
      {
        "id": 3302,
        "product": 33,
        "size": "M",
        "color": "Onyx Black",
        "color_hex": "#1F2024",
        "sku": "ATV-033-M",
        "stock": 18,
        "price": "680.00"
      },
      {
        "id": 3303,
        "product": 33,
        "size": "L",
        "color": "Onyx Black",
        "color_hex": "#1F2024",
        "sku": "ATV-033-L",
        "stock": 18,
        "price": "680.00"
      },
      {
        "id": 3304,
        "product": 33,
        "size": "XL",
        "color": "Onyx Black",
        "color_hex": "#1F2024",
        "sku": "ATV-033-XL",
        "stock": 18,
        "price": "680.00"
      }
    ],
    "garment_asset": {
      "resolved_front_image": "/garments/onyx-grain-leather-biker-jacket.png",
      "resolved_transparent_image": "/garments/onyx-grain-leather-biker-jacket.png",
      "resolved_thumbnail": "/garments/onyx-grain-leather-biker-jacket.png",
      "garment_category": "jackets",
      "asset_metadata": {
        "anchor": "torso",
        "widthScale": 1.8,
        "heightScale": 1.46,
        "yOffsetRatio": -0.17
      }
    },
    "available_colors": [
      {
        "name": "Onyx Black",
        "hex": "#1F2024"
      }
    ],
    "available_sizes": [
      "S",
      "M",
      "L",
      "XL"
    ]
  },
  {
    "id": 34,
    "name": "Espresso Lambskin Moto Jacket",
    "slug": "espresso-lambskin-moto-jacket",
    "description": "Supple espresso brown leather moto jacket with asymmetrical hardware and quilted lining.",
    "price": "695.00",
    "category": 5,
    "gender": "men",
    "brand": "ATELIER V",
    "stock": 72,
    "is_featured": false,
    "is_new_arrival": true,
    "is_active": true,
    "created_at": "2026-12-17T00:00:00Z",
    "variants": [
      {
        "id": 3401,
        "product": 34,
        "size": "S",
        "color": "Espresso",
        "color_hex": "#4A3226",
        "sku": "ATV-034-S",
        "stock": 18,
        "price": "695.00"
      },
      {
        "id": 3402,
        "product": 34,
        "size": "M",
        "color": "Espresso",
        "color_hex": "#4A3226",
        "sku": "ATV-034-M",
        "stock": 18,
        "price": "695.00"
      },
      {
        "id": 3403,
        "product": 34,
        "size": "L",
        "color": "Espresso",
        "color_hex": "#4A3226",
        "sku": "ATV-034-L",
        "stock": 18,
        "price": "695.00"
      },
      {
        "id": 3404,
        "product": 34,
        "size": "XL",
        "color": "Espresso",
        "color_hex": "#4A3226",
        "sku": "ATV-034-XL",
        "stock": 18,
        "price": "695.00"
      }
    ],
    "garment_asset": {
      "resolved_front_image": "/garments/espresso-lambskin-moto-jacket.png",
      "resolved_transparent_image": "/garments/espresso-lambskin-moto-jacket.png",
      "resolved_thumbnail": "/garments/espresso-lambskin-moto-jacket.png",
      "garment_category": "jackets",
      "asset_metadata": {
        "anchor": "torso",
        "widthScale": 1.8,
        "heightScale": 1.46,
        "yOffsetRatio": -0.17
      }
    },
    "available_colors": [
      {
        "name": "Espresso",
        "hex": "#4A3226"
      }
    ],
    "available_sizes": [
      "S",
      "M",
      "L",
      "XL"
    ]
  },
  {
    "id": 35,
    "name": "Oxblood Heritage Leather Jacket",
    "slug": "oxblood-heritage-leather-jacket",
    "description": "Rich oxblood full-grain leather biker jacket finished with matte metallic snaps.",
    "price": "710.00",
    "category": 5,
    "gender": "men",
    "brand": "ATELIER V",
    "stock": 72,
    "is_featured": false,
    "is_new_arrival": false,
    "is_active": true,
    "created_at": "2026-12-17T00:00:00Z",
    "variants": [
      {
        "id": 3501,
        "product": 35,
        "size": "S",
        "color": "Oxblood",
        "color_hex": "#3A2024",
        "sku": "ATV-035-S",
        "stock": 18,
        "price": "710.00"
      },
      {
        "id": 3502,
        "product": 35,
        "size": "M",
        "color": "Oxblood",
        "color_hex": "#3A2024",
        "sku": "ATV-035-M",
        "stock": 18,
        "price": "710.00"
      },
      {
        "id": 3503,
        "product": 35,
        "size": "L",
        "color": "Oxblood",
        "color_hex": "#3A2024",
        "sku": "ATV-035-L",
        "stock": 18,
        "price": "710.00"
      },
      {
        "id": 3504,
        "product": 35,
        "size": "XL",
        "color": "Oxblood",
        "color_hex": "#3A2024",
        "sku": "ATV-035-XL",
        "stock": 18,
        "price": "710.00"
      }
    ],
    "garment_asset": {
      "resolved_front_image": "/garments/oxblood-heritage-leather-jacket.png",
      "resolved_transparent_image": "/garments/oxblood-heritage-leather-jacket.png",
      "resolved_thumbnail": "/garments/oxblood-heritage-leather-jacket.png",
      "garment_category": "jackets",
      "asset_metadata": {
        "anchor": "torso",
        "widthScale": 1.8,
        "heightScale": 1.46,
        "yOffsetRatio": -0.17
      }
    },
    "available_colors": [
      {
        "name": "Oxblood",
        "hex": "#3A2024"
      }
    ],
    "available_sizes": [
      "S",
      "M",
      "L",
      "XL"
    ]
  },
  {
    "id": 36,
    "name": "Camel Gabardine Belted Trench Coat",
    "slug": "camel-gabardine-belted-trench-coat",
    "description": "Double-breasted water-resistant cotton gabardine trench coat with storm flaps and belt.",
    "price": "495.00",
    "category": 5,
    "gender": "women",
    "brand": "ATELIER V",
    "stock": 72,
    "is_featured": true,
    "is_new_arrival": true,
    "is_active": true,
    "created_at": "2026-12-17T00:00:00Z",
    "variants": [
      {
        "id": 3601,
        "product": 36,
        "size": "XS",
        "color": "Camel",
        "color_hex": "#C5A888",
        "sku": "ATV-036-XS",
        "stock": 18,
        "price": "495.00"
      },
      {
        "id": 3602,
        "product": 36,
        "size": "S",
        "color": "Camel",
        "color_hex": "#C5A888",
        "sku": "ATV-036-S",
        "stock": 18,
        "price": "495.00"
      },
      {
        "id": 3603,
        "product": 36,
        "size": "M",
        "color": "Camel",
        "color_hex": "#C5A888",
        "sku": "ATV-036-M",
        "stock": 18,
        "price": "495.00"
      },
      {
        "id": 3604,
        "product": 36,
        "size": "L",
        "color": "Camel",
        "color_hex": "#C5A888",
        "sku": "ATV-036-L",
        "stock": 18,
        "price": "495.00"
      }
    ],
    "garment_asset": {
      "resolved_front_image": "/garments/camel-gabardine-belted-trench-coat.png",
      "resolved_transparent_image": "/garments/camel-gabardine-belted-trench-coat.png",
      "resolved_thumbnail": "/garments/camel-gabardine-belted-trench-coat.png",
      "garment_category": "jackets",
      "asset_metadata": {
        "anchor": "full",
        "widthScale": 1.82,
        "heightScale": 2.02,
        "yOffsetRatio": -0.16
      }
    },
    "available_colors": [
      {
        "name": "Camel",
        "hex": "#C5A888"
      }
    ],
    "available_sizes": [
      "XS",
      "S",
      "M",
      "L"
    ]
  },
  {
    "id": 37,
    "name": "Noir Tailored Studio Trench Coat",
    "slug": "noir-tailored-studio-trench-coat",
    "description": "Architectural black gabardine trench coat with belted waist and horn buttons.",
    "price": "510.00",
    "category": 5,
    "gender": "women",
    "brand": "ATELIER V",
    "stock": 72,
    "is_featured": false,
    "is_new_arrival": true,
    "is_active": true,
    "created_at": "2026-12-17T00:00:00Z",
    "variants": [
      {
        "id": 3701,
        "product": 37,
        "size": "XS",
        "color": "Noir",
        "color_hex": "#232427",
        "sku": "ATV-037-XS",
        "stock": 18,
        "price": "510.00"
      },
      {
        "id": 3702,
        "product": 37,
        "size": "S",
        "color": "Noir",
        "color_hex": "#232427",
        "sku": "ATV-037-S",
        "stock": 18,
        "price": "510.00"
      },
      {
        "id": 3703,
        "product": 37,
        "size": "M",
        "color": "Noir",
        "color_hex": "#232427",
        "sku": "ATV-037-M",
        "stock": 18,
        "price": "510.00"
      },
      {
        "id": 3704,
        "product": 37,
        "size": "L",
        "color": "Noir",
        "color_hex": "#232427",
        "sku": "ATV-037-L",
        "stock": 18,
        "price": "510.00"
      }
    ],
    "garment_asset": {
      "resolved_front_image": "/garments/noir-tailored-studio-trench-coat.png",
      "resolved_transparent_image": "/garments/noir-tailored-studio-trench-coat.png",
      "resolved_thumbnail": "/garments/noir-tailored-studio-trench-coat.png",
      "garment_category": "jackets",
      "asset_metadata": {
        "anchor": "full",
        "widthScale": 1.82,
        "heightScale": 2.02,
        "yOffsetRatio": -0.16
      }
    },
    "available_colors": [
      {
        "name": "Noir",
        "hex": "#232427"
      }
    ],
    "available_sizes": [
      "XS",
      "S",
      "M",
      "L"
    ]
  },
  {
    "id": 38,
    "name": "Sage Stone Belted Trench Coat",
    "slug": "sage-stone-belted-trench-coat",
    "description": "Muted sage stone belted trench coat offering refined all-weather tailoring.",
    "price": "495.00",
    "category": 5,
    "gender": "women",
    "brand": "ATELIER V",
    "stock": 72,
    "is_featured": false,
    "is_new_arrival": false,
    "is_active": true,
    "created_at": "2026-12-17T00:00:00Z",
    "variants": [
      {
        "id": 3801,
        "product": 38,
        "size": "XS",
        "color": "Sage Stone",
        "color_hex": "#5A6258",
        "sku": "ATV-038-XS",
        "stock": 18,
        "price": "495.00"
      },
      {
        "id": 3802,
        "product": 38,
        "size": "S",
        "color": "Sage Stone",
        "color_hex": "#5A6258",
        "sku": "ATV-038-S",
        "stock": 18,
        "price": "495.00"
      },
      {
        "id": 3803,
        "product": 38,
        "size": "M",
        "color": "Sage Stone",
        "color_hex": "#5A6258",
        "sku": "ATV-038-M",
        "stock": 18,
        "price": "495.00"
      },
      {
        "id": 3804,
        "product": 38,
        "size": "L",
        "color": "Sage Stone",
        "color_hex": "#5A6258",
        "sku": "ATV-038-L",
        "stock": 18,
        "price": "495.00"
      }
    ],
    "garment_asset": {
      "resolved_front_image": "/garments/sage-stone-belted-trench-coat.png",
      "resolved_transparent_image": "/garments/sage-stone-belted-trench-coat.png",
      "resolved_thumbnail": "/garments/sage-stone-belted-trench-coat.png",
      "garment_category": "jackets",
      "asset_metadata": {
        "anchor": "full",
        "widthScale": 1.82,
        "heightScale": 2.02,
        "yOffsetRatio": -0.16
      }
    },
    "available_colors": [
      {
        "name": "Sage Stone",
        "hex": "#5A6258"
      }
    ],
    "available_sizes": [
      "XS",
      "S",
      "M",
      "L"
    ]
  },
  {
    "id": 39,
    "name": "Midnight Navy Gabardine Trench",
    "slug": "midnight-navy-gabardine-trench",
    "description": "Structured navy belted trench coat tailored from weatherproof Italian twill.",
    "price": "505.00",
    "category": 5,
    "gender": "women",
    "brand": "ATELIER V",
    "stock": 72,
    "is_featured": false,
    "is_new_arrival": true,
    "is_active": true,
    "created_at": "2026-12-17T00:00:00Z",
    "variants": [
      {
        "id": 3901,
        "product": 39,
        "size": "XS",
        "color": "Midnight Navy",
        "color_hex": "#283345",
        "sku": "ATV-039-XS",
        "stock": 18,
        "price": "505.00"
      },
      {
        "id": 3902,
        "product": 39,
        "size": "S",
        "color": "Midnight Navy",
        "color_hex": "#283345",
        "sku": "ATV-039-S",
        "stock": 18,
        "price": "505.00"
      },
      {
        "id": 3903,
        "product": 39,
        "size": "M",
        "color": "Midnight Navy",
        "color_hex": "#283345",
        "sku": "ATV-039-M",
        "stock": 18,
        "price": "505.00"
      },
      {
        "id": 3904,
        "product": 39,
        "size": "L",
        "color": "Midnight Navy",
        "color_hex": "#283345",
        "sku": "ATV-039-L",
        "stock": 18,
        "price": "505.00"
      }
    ],
    "garment_asset": {
      "resolved_front_image": "/garments/midnight-navy-gabardine-trench.png",
      "resolved_transparent_image": "/garments/midnight-navy-gabardine-trench.png",
      "resolved_thumbnail": "/garments/midnight-navy-gabardine-trench.png",
      "garment_category": "jackets",
      "asset_metadata": {
        "anchor": "full",
        "widthScale": 1.82,
        "heightScale": 2.02,
        "yOffsetRatio": -0.16
      }
    },
    "available_colors": [
      {
        "name": "Midnight Navy",
        "hex": "#283345"
      }
    ],
    "available_sizes": [
      "XS",
      "S",
      "M",
      "L"
    ]
  },
  {
    "id": 40,
    "name": "Vintage Indigo Trucker Denim Jacket",
    "slug": "vintage-indigo-trucker-denim-jacket",
    "description": "13oz Japanese selvedge denim trucker jacket with copper shank buttons and chest flaps.",
    "price": "230.00",
    "category": 5,
    "gender": "women",
    "brand": "ATELIER V",
    "stock": 72,
    "is_featured": true,
    "is_new_arrival": true,
    "is_active": true,
    "created_at": "2026-12-17T00:00:00Z",
    "variants": [
      {
        "id": 4001,
        "product": 40,
        "size": "XS",
        "color": "Vintage Indigo",
        "color_hex": "#4B6584",
        "sku": "ATV-040-XS",
        "stock": 18,
        "price": "230.00"
      },
      {
        "id": 4002,
        "product": 40,
        "size": "S",
        "color": "Vintage Indigo",
        "color_hex": "#4B6584",
        "sku": "ATV-040-S",
        "stock": 18,
        "price": "230.00"
      },
      {
        "id": 4003,
        "product": 40,
        "size": "M",
        "color": "Vintage Indigo",
        "color_hex": "#4B6584",
        "sku": "ATV-040-M",
        "stock": 18,
        "price": "230.00"
      },
      {
        "id": 4004,
        "product": 40,
        "size": "L",
        "color": "Vintage Indigo",
        "color_hex": "#4B6584",
        "sku": "ATV-040-L",
        "stock": 18,
        "price": "230.00"
      }
    ],
    "garment_asset": {
      "resolved_front_image": "/garments/vintage-indigo-trucker-denim-jacket.png",
      "resolved_transparent_image": "/garments/vintage-indigo-trucker-denim-jacket.png",
      "resolved_thumbnail": "/garments/vintage-indigo-trucker-denim-jacket.png",
      "garment_category": "jackets",
      "asset_metadata": {
        "anchor": "torso",
        "widthScale": 1.78,
        "heightScale": 1.44,
        "yOffsetRatio": -0.16
      }
    },
    "available_colors": [
      {
        "name": "Vintage Indigo",
        "hex": "#4B6584"
      }
    ],
    "available_sizes": [
      "XS",
      "S",
      "M",
      "L"
    ]
  },
  {
    "id": 41,
    "name": "Washed Black Selvedge Denim Jacket",
    "slug": "washed-black-selvedge-denim-jacket",
    "description": "Charcoal-washed selvedge denim jacket with structured collar and contrast seams.",
    "price": "235.00",
    "category": 5,
    "gender": "men",
    "brand": "ATELIER V",
    "stock": 72,
    "is_featured": false,
    "is_new_arrival": true,
    "is_active": true,
    "created_at": "2026-12-17T00:00:00Z",
    "variants": [
      {
        "id": 4101,
        "product": 41,
        "size": "S",
        "color": "Washed Black",
        "color_hex": "#222428",
        "sku": "ATV-041-S",
        "stock": 18,
        "price": "235.00"
      },
      {
        "id": 4102,
        "product": 41,
        "size": "M",
        "color": "Washed Black",
        "color_hex": "#222428",
        "sku": "ATV-041-M",
        "stock": 18,
        "price": "235.00"
      },
      {
        "id": 4103,
        "product": 41,
        "size": "L",
        "color": "Washed Black",
        "color_hex": "#222428",
        "sku": "ATV-041-L",
        "stock": 18,
        "price": "235.00"
      },
      {
        "id": 4104,
        "product": 41,
        "size": "XL",
        "color": "Washed Black",
        "color_hex": "#222428",
        "sku": "ATV-041-XL",
        "stock": 18,
        "price": "235.00"
      }
    ],
    "garment_asset": {
      "resolved_front_image": "/garments/washed-black-selvedge-denim-jacket.png",
      "resolved_transparent_image": "/garments/washed-black-selvedge-denim-jacket.png",
      "resolved_thumbnail": "/garments/washed-black-selvedge-denim-jacket.png",
      "garment_category": "jackets",
      "asset_metadata": {
        "anchor": "torso",
        "widthScale": 1.78,
        "heightScale": 1.44,
        "yOffsetRatio": -0.16
      }
    },
    "available_colors": [
      {
        "name": "Washed Black",
        "hex": "#222428"
      }
    ],
    "available_sizes": [
      "S",
      "M",
      "L",
      "XL"
    ]
  },
  {
    "id": 42,
    "name": "Ecru Raw Canvas Trucker Jacket",
    "slug": "ecru-raw-canvas-trucker-jacket",
    "description": "Undyed ecru organic cotton twill trucker jacket with minimalist tonal hardware.",
    "price": "235.00",
    "category": 5,
    "gender": "women",
    "brand": "ATELIER V",
    "stock": 72,
    "is_featured": false,
    "is_new_arrival": false,
    "is_active": true,
    "created_at": "2026-12-17T00:00:00Z",
    "variants": [
      {
        "id": 4201,
        "product": 42,
        "size": "XS",
        "color": "Ecru",
        "color_hex": "#D8D2C8",
        "sku": "ATV-042-XS",
        "stock": 18,
        "price": "235.00"
      },
      {
        "id": 4202,
        "product": 42,
        "size": "S",
        "color": "Ecru",
        "color_hex": "#D8D2C8",
        "sku": "ATV-042-S",
        "stock": 18,
        "price": "235.00"
      },
      {
        "id": 4203,
        "product": 42,
        "size": "M",
        "color": "Ecru",
        "color_hex": "#D8D2C8",
        "sku": "ATV-042-M",
        "stock": 18,
        "price": "235.00"
      },
      {
        "id": 4204,
        "product": 42,
        "size": "L",
        "color": "Ecru",
        "color_hex": "#D8D2C8",
        "sku": "ATV-042-L",
        "stock": 18,
        "price": "235.00"
      }
    ],
    "garment_asset": {
      "resolved_front_image": "/garments/ecru-raw-canvas-trucker-jacket.png",
      "resolved_transparent_image": "/garments/ecru-raw-canvas-trucker-jacket.png",
      "resolved_thumbnail": "/garments/ecru-raw-canvas-trucker-jacket.png",
      "garment_category": "jackets",
      "asset_metadata": {
        "anchor": "torso",
        "widthScale": 1.78,
        "heightScale": 1.44,
        "yOffsetRatio": -0.16
      }
    },
    "available_colors": [
      {
        "name": "Ecru",
        "hex": "#D8D2C8"
      }
    ],
    "available_sizes": [
      "XS",
      "S",
      "M",
      "L"
    ]
  },
  {
    "id": 43,
    "name": "Warm Stone Loopback Pullover Hoodie",
    "slug": "warm-stone-loopback-pullover-hoodie",
    "description": "480gsm brushed French terry pullover hoodie with double-lined hood and kangaroo pocket.",
    "price": "155.00",
    "category": 6,
    "gender": "men",
    "brand": "ATELIER V",
    "stock": 72,
    "is_featured": true,
    "is_new_arrival": true,
    "is_active": true,
    "created_at": "2026-12-17T00:00:00Z",
    "variants": [
      {
        "id": 4301,
        "product": 43,
        "size": "S",
        "color": "Warm Stone",
        "color_hex": "#A6A39D",
        "sku": "ATV-043-S",
        "stock": 18,
        "price": "155.00"
      },
      {
        "id": 4302,
        "product": 43,
        "size": "M",
        "color": "Warm Stone",
        "color_hex": "#A6A39D",
        "sku": "ATV-043-M",
        "stock": 18,
        "price": "155.00"
      },
      {
        "id": 4303,
        "product": 43,
        "size": "L",
        "color": "Warm Stone",
        "color_hex": "#A6A39D",
        "sku": "ATV-043-L",
        "stock": 18,
        "price": "155.00"
      },
      {
        "id": 4304,
        "product": 43,
        "size": "XL",
        "color": "Warm Stone",
        "color_hex": "#A6A39D",
        "sku": "ATV-043-XL",
        "stock": 18,
        "price": "155.00"
      }
    ],
    "garment_asset": {
      "resolved_front_image": "/garments/warm-stone-loopback-pullover-hoodie.png",
      "resolved_transparent_image": "/garments/warm-stone-loopback-pullover-hoodie.png",
      "resolved_thumbnail": "/garments/warm-stone-loopback-pullover-hoodie.png",
      "garment_category": "hoodies",
      "asset_metadata": {
        "anchor": "torso",
        "widthScale": 1.8,
        "heightScale": 1.48,
        "yOffsetRatio": -0.22
      }
    },
    "available_colors": [
      {
        "name": "Warm Stone",
        "hex": "#A6A39D"
      }
    ],
    "available_sizes": [
      "S",
      "M",
      "L",
      "XL"
    ]
  },
  {
    "id": 44,
    "name": "Onyx Heavyweight Studio Hoodie",
    "slug": "onyx-heavyweight-studio-hoodie",
    "description": "Deep black heavyweight cotton fleece hoodie with boxy drop-shoulder silhouette.",
    "price": "158.00",
    "category": 6,
    "gender": "men",
    "brand": "ATELIER V",
    "stock": 72,
    "is_featured": false,
    "is_new_arrival": true,
    "is_active": true,
    "created_at": "2026-12-17T00:00:00Z",
    "variants": [
      {
        "id": 4401,
        "product": 44,
        "size": "S",
        "color": "Onyx",
        "color_hex": "#1B1C1F",
        "sku": "ATV-044-S",
        "stock": 18,
        "price": "158.00"
      },
      {
        "id": 4402,
        "product": 44,
        "size": "M",
        "color": "Onyx",
        "color_hex": "#1B1C1F",
        "sku": "ATV-044-M",
        "stock": 18,
        "price": "158.00"
      },
      {
        "id": 4403,
        "product": 44,
        "size": "L",
        "color": "Onyx",
        "color_hex": "#1B1C1F",
        "sku": "ATV-044-L",
        "stock": 18,
        "price": "158.00"
      },
      {
        "id": 4404,
        "product": 44,
        "size": "XL",
        "color": "Onyx",
        "color_hex": "#1B1C1F",
        "sku": "ATV-044-XL",
        "stock": 18,
        "price": "158.00"
      }
    ],
    "garment_asset": {
      "resolved_front_image": "/garments/onyx-heavyweight-studio-hoodie.png",
      "resolved_transparent_image": "/garments/onyx-heavyweight-studio-hoodie.png",
      "resolved_thumbnail": "/garments/onyx-heavyweight-studio-hoodie.png",
      "garment_category": "hoodies",
      "asset_metadata": {
        "anchor": "torso",
        "widthScale": 1.8,
        "heightScale": 1.48,
        "yOffsetRatio": -0.22
      }
    },
    "available_colors": [
      {
        "name": "Onyx",
        "hex": "#1B1C1F"
      }
    ],
    "available_sizes": [
      "S",
      "M",
      "L",
      "XL"
    ]
  },
  {
    "id": 45,
    "name": "Pine Forest Loopback Hoodie",
    "slug": "pine-forest-loopback-hoodie",
    "description": "Garment-dyed pine green heavyweight pullover hoodie with ribbed studio cuffs.",
    "price": "158.00",
    "category": 6,
    "gender": "men",
    "brand": "ATELIER V",
    "stock": 72,
    "is_featured": false,
    "is_new_arrival": false,
    "is_active": true,
    "created_at": "2026-12-17T00:00:00Z",
    "variants": [
      {
        "id": 4501,
        "product": 45,
        "size": "S",
        "color": "Pine",
        "color_hex": "#3A4940",
        "sku": "ATV-045-S",
        "stock": 18,
        "price": "158.00"
      },
      {
        "id": 4502,
        "product": 45,
        "size": "M",
        "color": "Pine",
        "color_hex": "#3A4940",
        "sku": "ATV-045-M",
        "stock": 18,
        "price": "158.00"
      },
      {
        "id": 4503,
        "product": 45,
        "size": "L",
        "color": "Pine",
        "color_hex": "#3A4940",
        "sku": "ATV-045-L",
        "stock": 18,
        "price": "158.00"
      },
      {
        "id": 4504,
        "product": 45,
        "size": "XL",
        "color": "Pine",
        "color_hex": "#3A4940",
        "sku": "ATV-045-XL",
        "stock": 18,
        "price": "158.00"
      }
    ],
    "garment_asset": {
      "resolved_front_image": "/garments/pine-forest-loopback-hoodie.png",
      "resolved_transparent_image": "/garments/pine-forest-loopback-hoodie.png",
      "resolved_thumbnail": "/garments/pine-forest-loopback-hoodie.png",
      "garment_category": "hoodies",
      "asset_metadata": {
        "anchor": "torso",
        "widthScale": 1.8,
        "heightScale": 1.48,
        "yOffsetRatio": -0.22
      }
    },
    "available_colors": [
      {
        "name": "Pine",
        "hex": "#3A4940"
      }
    ],
    "available_sizes": [
      "S",
      "M",
      "L",
      "XL"
    ]
  },
  {
    "id": 46,
    "name": "Muted Sage Studio Hoodie",
    "slug": "muted-sage-studio-hoodie",
    "description": "Soft brushed sage organic cotton fleece hoodie with relaxed drape and ribbed hem.",
    "price": "155.00",
    "category": 6,
    "gender": "women",
    "brand": "ATELIER V",
    "stock": 72,
    "is_featured": true,
    "is_new_arrival": true,
    "is_active": true,
    "created_at": "2026-12-17T00:00:00Z",
    "variants": [
      {
        "id": 4601,
        "product": 46,
        "size": "XS",
        "color": "Muted Sage",
        "color_hex": "#6E7F74",
        "sku": "ATV-046-XS",
        "stock": 18,
        "price": "155.00"
      },
      {
        "id": 4602,
        "product": 46,
        "size": "S",
        "color": "Muted Sage",
        "color_hex": "#6E7F74",
        "sku": "ATV-046-S",
        "stock": 18,
        "price": "155.00"
      },
      {
        "id": 4603,
        "product": 46,
        "size": "M",
        "color": "Muted Sage",
        "color_hex": "#6E7F74",
        "sku": "ATV-046-M",
        "stock": 18,
        "price": "155.00"
      },
      {
        "id": 4604,
        "product": 46,
        "size": "L",
        "color": "Muted Sage",
        "color_hex": "#6E7F74",
        "sku": "ATV-046-L",
        "stock": 18,
        "price": "155.00"
      }
    ],
    "garment_asset": {
      "resolved_front_image": "/garments/muted-sage-studio-hoodie.png",
      "resolved_transparent_image": "/garments/muted-sage-studio-hoodie.png",
      "resolved_thumbnail": "/garments/muted-sage-studio-hoodie.png",
      "garment_category": "hoodies",
      "asset_metadata": {
        "anchor": "torso",
        "widthScale": 1.78,
        "heightScale": 1.46,
        "yOffsetRatio": -0.22
      }
    },
    "available_colors": [
      {
        "name": "Muted Sage",
        "hex": "#6E7F74"
      }
    ],
    "available_sizes": [
      "XS",
      "S",
      "M",
      "L"
    ]
  },
  {
    "id": 47,
    "name": "Oatmeal Cashmere-Blend Hoodie",
    "slug": "oatmeal-cashmere-blend-hoodie",
    "description": "Warm oatmeal cotton-cashmere loopback hoodie tailored for elevated studio comfort.",
    "price": "168.00",
    "category": 6,
    "gender": "women",
    "brand": "ATELIER V",
    "stock": 72,
    "is_featured": false,
    "is_new_arrival": true,
    "is_active": true,
    "created_at": "2026-12-17T00:00:00Z",
    "variants": [
      {
        "id": 4701,
        "product": 47,
        "size": "XS",
        "color": "Oatmeal",
        "color_hex": "#C8B8A6",
        "sku": "ATV-047-XS",
        "stock": 18,
        "price": "168.00"
      },
      {
        "id": 4702,
        "product": 47,
        "size": "S",
        "color": "Oatmeal",
        "color_hex": "#C8B8A6",
        "sku": "ATV-047-S",
        "stock": 18,
        "price": "168.00"
      },
      {
        "id": 4703,
        "product": 47,
        "size": "M",
        "color": "Oatmeal",
        "color_hex": "#C8B8A6",
        "sku": "ATV-047-M",
        "stock": 18,
        "price": "168.00"
      },
      {
        "id": 4704,
        "product": 47,
        "size": "L",
        "color": "Oatmeal",
        "color_hex": "#C8B8A6",
        "sku": "ATV-047-L",
        "stock": 18,
        "price": "168.00"
      }
    ],
    "garment_asset": {
      "resolved_front_image": "/garments/oatmeal-cashmere-blend-hoodie.png",
      "resolved_transparent_image": "/garments/oatmeal-cashmere-blend-hoodie.png",
      "resolved_thumbnail": "/garments/oatmeal-cashmere-blend-hoodie.png",
      "garment_category": "hoodies",
      "asset_metadata": {
        "anchor": "torso",
        "widthScale": 1.78,
        "heightScale": 1.46,
        "yOffsetRatio": -0.22
      }
    },
    "available_colors": [
      {
        "name": "Oatmeal",
        "hex": "#C8B8A6"
      }
    ],
    "available_sizes": [
      "XS",
      "S",
      "M",
      "L"
    ]
  },
  {
    "id": 48,
    "name": "Heather Grey Tailored Wool Trousers",
    "slug": "heather-grey-tailored-wool-trousers",
    "description": "Straight-leg Italian virgin wool trousers with sharp front creases and belt loops.",
    "price": "220.00",
    "category": 4,
    "gender": "men",
    "brand": "ATELIER V",
    "stock": 72,
    "is_featured": true,
    "is_new_arrival": true,
    "is_active": true,
    "created_at": "2026-12-17T00:00:00Z",
    "variants": [
      {
        "id": 4801,
        "product": 48,
        "size": "S",
        "color": "Heather Grey",
        "color_hex": "#8E9094",
        "sku": "ATV-048-S",
        "stock": 18,
        "price": "220.00"
      },
      {
        "id": 4802,
        "product": 48,
        "size": "M",
        "color": "Heather Grey",
        "color_hex": "#8E9094",
        "sku": "ATV-048-M",
        "stock": 18,
        "price": "220.00"
      },
      {
        "id": 4803,
        "product": 48,
        "size": "L",
        "color": "Heather Grey",
        "color_hex": "#8E9094",
        "sku": "ATV-048-L",
        "stock": 18,
        "price": "220.00"
      },
      {
        "id": 4804,
        "product": 48,
        "size": "XL",
        "color": "Heather Grey",
        "color_hex": "#8E9094",
        "sku": "ATV-048-XL",
        "stock": 18,
        "price": "220.00"
      }
    ],
    "garment_asset": {
      "resolved_front_image": "/garments/heather-grey-tailored-wool-trousers.png",
      "resolved_transparent_image": "/garments/heather-grey-tailored-wool-trousers.png",
      "resolved_thumbnail": "/garments/heather-grey-tailored-wool-trousers.png",
      "garment_category": "trousers",
      "asset_metadata": {
        "anchor": "lower",
        "widthScale": 1.75,
        "heightScale": 2.15,
        "yOffsetRatio": -0.08
      }
    },
    "available_colors": [
      {
        "name": "Heather Grey",
        "hex": "#8E9094"
      }
    ],
    "available_sizes": [
      "S",
      "M",
      "L",
      "XL"
    ]
  },
  {
    "id": 49,
    "name": "Obsidian Tailored Dress Trousers",
    "slug": "obsidian-tailored-dress-trousers",
    "description": "Crisp obsidian tailored wool trousers crafted for formal and smart-casual ensembles.",
    "price": "225.00",
    "category": 4,
    "gender": "men",
    "brand": "ATELIER V",
    "stock": 72,
    "is_featured": false,
    "is_new_arrival": true,
    "is_active": true,
    "created_at": "2026-12-17T00:00:00Z",
    "variants": [
      {
        "id": 4901,
        "product": 49,
        "size": "S",
        "color": "Obsidian",
        "color_hex": "#1C1D20",
        "sku": "ATV-049-S",
        "stock": 18,
        "price": "225.00"
      },
      {
        "id": 4902,
        "product": 49,
        "size": "M",
        "color": "Obsidian",
        "color_hex": "#1C1D20",
        "sku": "ATV-049-M",
        "stock": 18,
        "price": "225.00"
      },
      {
        "id": 4903,
        "product": 49,
        "size": "L",
        "color": "Obsidian",
        "color_hex": "#1C1D20",
        "sku": "ATV-049-L",
        "stock": 18,
        "price": "225.00"
      },
      {
        "id": 4904,
        "product": 49,
        "size": "XL",
        "color": "Obsidian",
        "color_hex": "#1C1D20",
        "sku": "ATV-049-XL",
        "stock": 18,
        "price": "225.00"
      }
    ],
    "garment_asset": {
      "resolved_front_image": "/garments/obsidian-tailored-dress-trousers.png",
      "resolved_transparent_image": "/garments/obsidian-tailored-dress-trousers.png",
      "resolved_thumbnail": "/garments/obsidian-tailored-dress-trousers.png",
      "garment_category": "trousers",
      "asset_metadata": {
        "anchor": "lower",
        "widthScale": 1.75,
        "heightScale": 2.15,
        "yOffsetRatio": -0.08
      }
    },
    "available_colors": [
      {
        "name": "Obsidian",
        "hex": "#1C1D20"
      }
    ],
    "available_sizes": [
      "S",
      "M",
      "L",
      "XL"
    ]
  },
  {
    "id": 50,
    "name": "Espresso Pleated Wool Trousers",
    "slug": "espresso-pleated-wool-trousers",
    "description": "Warm espresso brown virgin wool trousers with clean drape and concealed hook closure.",
    "price": "225.00",
    "category": 4,
    "gender": "men",
    "brand": "ATELIER V",
    "stock": 72,
    "is_featured": false,
    "is_new_arrival": false,
    "is_active": true,
    "created_at": "2026-12-17T00:00:00Z",
    "variants": [
      {
        "id": 5001,
        "product": 50,
        "size": "S",
        "color": "Espresso",
        "color_hex": "#3E3832",
        "sku": "ATV-050-S",
        "stock": 18,
        "price": "225.00"
      },
      {
        "id": 5002,
        "product": 50,
        "size": "M",
        "color": "Espresso",
        "color_hex": "#3E3832",
        "sku": "ATV-050-M",
        "stock": 18,
        "price": "225.00"
      },
      {
        "id": 5003,
        "product": 50,
        "size": "L",
        "color": "Espresso",
        "color_hex": "#3E3832",
        "sku": "ATV-050-L",
        "stock": 18,
        "price": "225.00"
      },
      {
        "id": 5004,
        "product": 50,
        "size": "XL",
        "color": "Espresso",
        "color_hex": "#3E3832",
        "sku": "ATV-050-XL",
        "stock": 18,
        "price": "225.00"
      }
    ],
    "garment_asset": {
      "resolved_front_image": "/garments/espresso-pleated-wool-trousers.png",
      "resolved_transparent_image": "/garments/espresso-pleated-wool-trousers.png",
      "resolved_thumbnail": "/garments/espresso-pleated-wool-trousers.png",
      "garment_category": "trousers",
      "asset_metadata": {
        "anchor": "lower",
        "widthScale": 1.75,
        "heightScale": 2.15,
        "yOffsetRatio": -0.08
      }
    },
    "available_colors": [
      {
        "name": "Espresso",
        "hex": "#3E3832"
      }
    ],
    "available_sizes": [
      "S",
      "M",
      "L",
      "XL"
    ]
  },
  {
    "id": 51,
    "name": "Sand Crepe Wide-Leg Trousers",
    "slug": "sand-crepe-wide-leg-trousers",
    "description": "High-waisted fluid wool-crepe wide-leg trousers with double front pleats.",
    "price": "210.00",
    "category": 4,
    "gender": "women",
    "brand": "ATELIER V",
    "stock": 72,
    "is_featured": true,
    "is_new_arrival": true,
    "is_active": true,
    "created_at": "2026-12-17T00:00:00Z",
    "variants": [
      {
        "id": 5101,
        "product": 51,
        "size": "XS",
        "color": "Warm Sand",
        "color_hex": "#D2C5B4",
        "sku": "ATV-051-XS",
        "stock": 18,
        "price": "210.00"
      },
      {
        "id": 5102,
        "product": 51,
        "size": "S",
        "color": "Warm Sand",
        "color_hex": "#D2C5B4",
        "sku": "ATV-051-S",
        "stock": 18,
        "price": "210.00"
      },
      {
        "id": 5103,
        "product": 51,
        "size": "M",
        "color": "Warm Sand",
        "color_hex": "#D2C5B4",
        "sku": "ATV-051-M",
        "stock": 18,
        "price": "210.00"
      },
      {
        "id": 5104,
        "product": 51,
        "size": "L",
        "color": "Warm Sand",
        "color_hex": "#D2C5B4",
        "sku": "ATV-051-L",
        "stock": 18,
        "price": "210.00"
      }
    ],
    "garment_asset": {
      "resolved_front_image": "/garments/sand-crepe-wide-leg-trousers.png",
      "resolved_transparent_image": "/garments/sand-crepe-wide-leg-trousers.png",
      "resolved_thumbnail": "/garments/sand-crepe-wide-leg-trousers.png",
      "garment_category": "trousers",
      "asset_metadata": {
        "anchor": "lower",
        "widthScale": 1.78,
        "heightScale": 2.15,
        "yOffsetRatio": -0.08
      }
    },
    "available_colors": [
      {
        "name": "Warm Sand",
        "hex": "#D2C5B4"
      }
    ],
    "available_sizes": [
      "XS",
      "S",
      "M",
      "L"
    ]
  },
  {
    "id": 52,
    "name": "Noir High-Waisted Wide Trousers",
    "slug": "noir-high-waisted-wide-trousers",
    "description": "Tailored black wide-leg studio trousers with elongated silhouette and fluid drape.",
    "price": "215.00",
    "category": 4,
    "gender": "women",
    "brand": "ATELIER V",
    "stock": 72,
    "is_featured": false,
    "is_new_arrival": true,
    "is_active": true,
    "created_at": "2026-12-17T00:00:00Z",
    "variants": [
      {
        "id": 5201,
        "product": 52,
        "size": "XS",
        "color": "Noir",
        "color_hex": "#1E1E22",
        "sku": "ATV-052-XS",
        "stock": 18,
        "price": "215.00"
      },
      {
        "id": 5202,
        "product": 52,
        "size": "S",
        "color": "Noir",
        "color_hex": "#1E1E22",
        "sku": "ATV-052-S",
        "stock": 18,
        "price": "215.00"
      },
      {
        "id": 5203,
        "product": 52,
        "size": "M",
        "color": "Noir",
        "color_hex": "#1E1E22",
        "sku": "ATV-052-M",
        "stock": 18,
        "price": "215.00"
      },
      {
        "id": 5204,
        "product": 52,
        "size": "L",
        "color": "Noir",
        "color_hex": "#1E1E22",
        "sku": "ATV-052-L",
        "stock": 18,
        "price": "215.00"
      }
    ],
    "garment_asset": {
      "resolved_front_image": "/garments/noir-high-waisted-wide-trousers.png",
      "resolved_transparent_image": "/garments/noir-high-waisted-wide-trousers.png",
      "resolved_thumbnail": "/garments/noir-high-waisted-wide-trousers.png",
      "garment_category": "trousers",
      "asset_metadata": {
        "anchor": "lower",
        "widthScale": 1.78,
        "heightScale": 2.15,
        "yOffsetRatio": -0.08
      }
    },
    "available_colors": [
      {
        "name": "Noir",
        "hex": "#1E1E22"
      }
    ],
    "available_sizes": [
      "XS",
      "S",
      "M",
      "L"
    ]
  },
  {
    "id": 53,
    "name": "Taupe Tailored Studio Trousers",
    "slug": "taupe-tailored-studio-trousers",
    "description": "Rich taupe wool-viscose wide-leg trousers designed for refined minimalist tailoring.",
    "price": "210.00",
    "category": 4,
    "gender": "women",
    "brand": "ATELIER V",
    "stock": 72,
    "is_featured": false,
    "is_new_arrival": false,
    "is_active": true,
    "created_at": "2026-12-17T00:00:00Z",
    "variants": [
      {
        "id": 5301,
        "product": 53,
        "size": "XS",
        "color": "Taupe",
        "color_hex": "#4E463F",
        "sku": "ATV-053-XS",
        "stock": 18,
        "price": "210.00"
      },
      {
        "id": 5302,
        "product": 53,
        "size": "S",
        "color": "Taupe",
        "color_hex": "#4E463F",
        "sku": "ATV-053-S",
        "stock": 18,
        "price": "210.00"
      },
      {
        "id": 5303,
        "product": 53,
        "size": "M",
        "color": "Taupe",
        "color_hex": "#4E463F",
        "sku": "ATV-053-M",
        "stock": 18,
        "price": "210.00"
      },
      {
        "id": 5304,
        "product": 53,
        "size": "L",
        "color": "Taupe",
        "color_hex": "#4E463F",
        "sku": "ATV-053-L",
        "stock": 18,
        "price": "210.00"
      }
    ],
    "garment_asset": {
      "resolved_front_image": "/garments/taupe-tailored-studio-trousers.png",
      "resolved_transparent_image": "/garments/taupe-tailored-studio-trousers.png",
      "resolved_thumbnail": "/garments/taupe-tailored-studio-trousers.png",
      "garment_category": "trousers",
      "asset_metadata": {
        "anchor": "lower",
        "widthScale": 1.78,
        "heightScale": 2.15,
        "yOffsetRatio": -0.08
      }
    },
    "available_colors": [
      {
        "name": "Taupe",
        "hex": "#4E463F"
      }
    ],
    "available_sizes": [
      "XS",
      "S",
      "M",
      "L"
    ]
  },
  {
    "id": 54,
    "name": "Classic Indigo Selvedge Jeans",
    "slug": "classic-indigo-selvedge-jeans",
    "description": "Straight-leg 14oz selvedge denim jeans with natural whiskering and copper rivets.",
    "price": "195.00",
    "category": 4,
    "gender": "men",
    "brand": "ATELIER V",
    "stock": 72,
    "is_featured": true,
    "is_new_arrival": true,
    "is_active": true,
    "created_at": "2026-12-17T00:00:00Z",
    "variants": [
      {
        "id": 5401,
        "product": 54,
        "size": "S",
        "color": "Indigo",
        "color_hex": "#3B5270",
        "sku": "ATV-054-S",
        "stock": 18,
        "price": "195.00"
      },
      {
        "id": 5402,
        "product": 54,
        "size": "M",
        "color": "Indigo",
        "color_hex": "#3B5270",
        "sku": "ATV-054-M",
        "stock": 18,
        "price": "195.00"
      },
      {
        "id": 5403,
        "product": 54,
        "size": "L",
        "color": "Indigo",
        "color_hex": "#3B5270",
        "sku": "ATV-054-L",
        "stock": 18,
        "price": "195.00"
      },
      {
        "id": 5404,
        "product": 54,
        "size": "XL",
        "color": "Indigo",
        "color_hex": "#3B5270",
        "sku": "ATV-054-XL",
        "stock": 18,
        "price": "195.00"
      }
    ],
    "garment_asset": {
      "resolved_front_image": "/garments/classic-indigo-selvedge-jeans.png",
      "resolved_transparent_image": "/garments/classic-indigo-selvedge-jeans.png",
      "resolved_thumbnail": "/garments/classic-indigo-selvedge-jeans.png",
      "garment_category": "trousers",
      "asset_metadata": {
        "anchor": "lower",
        "widthScale": 1.72,
        "heightScale": 2.15,
        "yOffsetRatio": -0.08
      }
    },
    "available_colors": [
      {
        "name": "Indigo",
        "hex": "#3B5270"
      }
    ],
    "available_sizes": [
      "S",
      "M",
      "L",
      "XL"
    ]
  },
  {
    "id": 55,
    "name": "Carbon Washed Selvedge Jeans",
    "slug": "carbon-washed-selvedge-jeans",
    "description": "Faded carbon-black five-pocket selvedge denim crafted for daily durability.",
    "price": "198.00",
    "category": 4,
    "gender": "men",
    "brand": "ATELIER V",
    "stock": 72,
    "is_featured": false,
    "is_new_arrival": true,
    "is_active": true,
    "created_at": "2026-12-17T00:00:00Z",
    "variants": [
      {
        "id": 5501,
        "product": 55,
        "size": "S",
        "color": "Carbon",
        "color_hex": "#1F2024",
        "sku": "ATV-055-S",
        "stock": 18,
        "price": "198.00"
      },
      {
        "id": 5502,
        "product": 55,
        "size": "M",
        "color": "Carbon",
        "color_hex": "#1F2024",
        "sku": "ATV-055-M",
        "stock": 18,
        "price": "198.00"
      },
      {
        "id": 5503,
        "product": 55,
        "size": "L",
        "color": "Carbon",
        "color_hex": "#1F2024",
        "sku": "ATV-055-L",
        "stock": 18,
        "price": "198.00"
      },
      {
        "id": 5504,
        "product": 55,
        "size": "XL",
        "color": "Carbon",
        "color_hex": "#1F2024",
        "sku": "ATV-055-XL",
        "stock": 18,
        "price": "198.00"
      }
    ],
    "garment_asset": {
      "resolved_front_image": "/garments/carbon-washed-selvedge-jeans.png",
      "resolved_transparent_image": "/garments/carbon-washed-selvedge-jeans.png",
      "resolved_thumbnail": "/garments/carbon-washed-selvedge-jeans.png",
      "garment_category": "trousers",
      "asset_metadata": {
        "anchor": "lower",
        "widthScale": 1.72,
        "heightScale": 2.15,
        "yOffsetRatio": -0.08
      }
    },
    "available_colors": [
      {
        "name": "Carbon",
        "hex": "#1F2024"
      }
    ],
    "available_sizes": [
      "S",
      "M",
      "L",
      "XL"
    ]
  },
  {
    "id": 56,
    "name": "Light Vintage Wash Straight Jeans",
    "slug": "light-vintage-wash-straight-jeans",
    "description": "Soft light-wash straight-leg organic cotton jeans with clean hems.",
    "price": "195.00",
    "category": 4,
    "gender": "women",
    "brand": "ATELIER V",
    "stock": 72,
    "is_featured": false,
    "is_new_arrival": false,
    "is_active": true,
    "created_at": "2026-12-17T00:00:00Z",
    "variants": [
      {
        "id": 5601,
        "product": 56,
        "size": "XS",
        "color": "Light Indigo",
        "color_hex": "#7F99B4",
        "sku": "ATV-056-XS",
        "stock": 18,
        "price": "195.00"
      },
      {
        "id": 5602,
        "product": 56,
        "size": "S",
        "color": "Light Indigo",
        "color_hex": "#7F99B4",
        "sku": "ATV-056-S",
        "stock": 18,
        "price": "195.00"
      },
      {
        "id": 5603,
        "product": 56,
        "size": "M",
        "color": "Light Indigo",
        "color_hex": "#7F99B4",
        "sku": "ATV-056-M",
        "stock": 18,
        "price": "195.00"
      },
      {
        "id": 5604,
        "product": 56,
        "size": "L",
        "color": "Light Indigo",
        "color_hex": "#7F99B4",
        "sku": "ATV-056-L",
        "stock": 18,
        "price": "195.00"
      }
    ],
    "garment_asset": {
      "resolved_front_image": "/garments/light-vintage-wash-straight-jeans.png",
      "resolved_transparent_image": "/garments/light-vintage-wash-straight-jeans.png",
      "resolved_thumbnail": "/garments/light-vintage-wash-straight-jeans.png",
      "garment_category": "trousers",
      "asset_metadata": {
        "anchor": "lower",
        "widthScale": 1.72,
        "heightScale": 2.15,
        "yOffsetRatio": -0.08
      }
    },
    "available_colors": [
      {
        "name": "Light Indigo",
        "hex": "#7F99B4"
      }
    ],
    "available_sizes": [
      "XS",
      "S",
      "M",
      "L"
    ]
  }
].map((p) => ({
  ...p,
  category_detail: FALLBACK_CATEGORIES.find((c) => c.id === p.category),
})) as Product[];
