function cleanImageUrl(url: string, sku: string): string {
  if (!url) return "/images/placeholder.webp";
  
  let cleanUrl = url;
  
  // If it references a -2 image, fall back to -1 since -2 files do not exist at all in public/images
  if (cleanUrl.includes("-2.")) {
    cleanUrl = cleanUrl.replace("-2.", "-1.");
  }
  
  // Hard map based on file contents or SKU to ensure it resolves to one of the 6 valid images
  const filename = cleanUrl.toLowerCase();
  const baseSku = sku.toLowerCase();
  
  if (filename.includes("headphones") || baseSku.includes("headphones")) {
    return "/images/headphones-1.webp";
  }
  if (filename.includes("watch") || baseSku.includes("watch")) {
    return "/images/watch-1.webp";
  }
  if (filename.includes("phone") || baseSku.includes("phone")) {
    return "/images/phone-1.webp";
  }
  if (filename.includes("keyboard") || baseSku.includes("keyboard")) {
    return "/images/keyboard-1.webp";
  }
  if (filename.includes("charger") || filename.includes("charging") || baseSku.includes("charger") || baseSku.includes("charge")) {
    return "/images/charger-1.webp";
  }
  if (filename.includes("laptop") || baseSku.includes("laptop")) {
    return "/images/laptop-1.webp";
  }
  
  return cleanUrl;
}

export function normalizeProduct(dbProd: any): any {
  if (!dbProd) return null;

  const sku = dbProd.sku || "";

  // Extract original price and selling price from prices list
  let originalPrice = undefined;
  let sellingPrice = Number(dbProd.price) || 0;
  if (dbProd.prices) {
    const origPriceObj = dbProd.prices.find((p: any) => p.pricingType?.type === "original_price" || p.pricingType?.type === "MRP");
    if (origPriceObj) {
      originalPrice = Number(origPriceObj.price);
    }
    const sellPriceObj = dbProd.prices.find((p: any) => p.pricingType?.type === "Selling Price");
    if (sellPriceObj) {
      sellingPrice = Number(sellPriceObj.price);
    }
  }

  // Extract categories list
  const categorySku = dbProd.categories && dbProd.categories[0] ? (dbProd.categories[0].sku || dbProd.categories[0].id) : "";

  // Extract image and hoverImage from media list
  let image = "/images/placeholder.webp";
  let hoverImage = "/images/placeholder.webp";
  if (dbProd.media && dbProd.media.length > 0) {
    const mainImg = dbProd.media.find((m: any) => m.altText === "Main Image");
    const hoverImg = dbProd.media.find((m: any) => m.altText === "Hover Image");
    image = cleanImageUrl(mainImg ? mainImg.mediaUrl : dbProd.media[0].mediaUrl, sku);
    hoverImage = cleanImageUrl(hoverImg ? hoverImg.mediaUrl : (dbProd.media[1] ? dbProd.media[1].mediaUrl : image), sku);
  } else if (dbProd.thumbnail) {
    image = cleanImageUrl(dbProd.thumbnail.mediaUrl, sku);
    hoverImage = cleanImageUrl(dbProd.thumbnail.mediaUrl, sku);
  }

  // Extract attributes and options
  const colors: string[] = [];
  const optionsMap: Record<string, Set<string>> = {};

  if (dbProd.attributes) {
    dbProd.attributes.forEach((attrLink: any) => {
      const val = attrLink.attributeValue;
      if (val && val.attribute) {
        const attrName = val.attribute.displayName; // "Color", "Storage", "Switches", "RAM/SSD"
        const attrVal = val.value;

        if (val.attribute.name === "color") {
          colors.push(attrVal);
        }

        if (!optionsMap[attrName]) {
          optionsMap[attrName] = new Set();
        }
        optionsMap[attrName].add(attrVal);
      }
    });
  }

  const options = Object.entries(optionsMap).map(([name, valSet]) => ({
    name,
    values: Array.from(valSet)
  }));

  // Reconstruct specifications mapping based on SKU
  const specsMap: Record<string, Record<string, string>> = {
    "soundpulse-headphones": {
      "Battery Life": "Up to 45 hours (ANC off)",
      "Bluetooth Version": "5.3 with LE Audio",
      "Driver Size": "40mm custom bio-cellulose",
      "Noise Cancellation": "Hybrid Adaptive ANC up to 40dB"
    },
    "aurawatch-series-5": {
      "Display": "1.78\" Curved AMOLED, 1000 nits",
      "Battery": "Up to 7 days (standard use)",
      "Sensors": "Heart Rate, Blood Oxygen, ECG, Sleep tracker",
      "Water Resistance": "5ATM (swim-proof)"
    },
    "velo-phone-12-pro": {
      "Processor": "Bionic-X 3nm Octa-Core",
      "Screen": "6.7\" LTPO Super Retina OLED, 120Hz",
      "Camera": "Triple 50MP Wide + Ultra-Wide + Telephoto",
      "Battery Capacity": "4800mAh with 45W fast charging"
    },
    "apex-pro-keyboard": {
      "Layout": "TKL (Tenkeyless) Layout",
      "Switch Type": "Hot-swappable Magnetic Switches",
      "Backlight": "Per-key RGB with custom software support",
      "Connectivity": "USB-C wired / 2.4GHz Wireless / Bluetooth"
    },
    "nova-charge-pad": {
      "Input Power": "9V/3A or 12V/2.5A",
      "Output Phone": "15W / 10W / 7.5W / 5W",
      "Output Watch": "3W Max",
      "Output Earbuds": "5W Max"
    },
    "lumina-ultra-laptop": {
      "Processor": "Intel Core Ultra 7 155H",
      "Graphics": "Intel Arc Graphics",
      "Display": "14\" OLED 3.2K (3200x2000), 120Hz, 100% DCI-P3",
      "Weight": "1.29 kg (2.84 lbs)"
    }
  };

  const specs = specsMap[sku] || {};

  // Compute rating and reviewsCount from reviews list
  let rating = 4.5;
  let reviewsCount = 0;
  if (dbProd.reviews && dbProd.reviews.length > 0) {
    const totalRating = dbProd.reviews.reduce((acc: number, r: any) => acc + r.ratingPoints, 0);
    rating = Math.round((totalRating / dbProd.reviews.length) * 10) / 10;
    reviewsCount = dbProd.reviews.length;
  }

  // Determine deal/featured flags based on seeded product types
  const isFlashDeal = sku === "soundpulse-headphones" || sku === "aurawatch-series-5" || sku === "nova-charge-pad";
  const isTrending = sku === "soundpulse-headphones" || sku === "velo-phone-12-pro" || sku === "apex-pro-keyboard";
  const isFeatured = sku === "soundpulse-headphones" || sku === "aurawatch-series-5" || sku === "velo-phone-12-pro" || sku === "lumina-ultra-laptop";

  return {
    id: dbProd.id,
    sku,
    name: dbProd.title,
    category: categorySku,
    price: sellingPrice,
    originalPrice,
    rating,
    reviewsCount,
    image,
    hoverImage,
    isFlashDeal,
    flashDealExpiry: isFlashDeal ? "2026-07-01T00:00:00Z" : undefined,
    isTrending,
    isFeatured,
    tag: dbProd.subtitle || undefined,
    description: dbProd.description || "",
    description_long: dbProd.descriptionLong || "",
    colors: colors.length > 0 ? colors : undefined,
    specs,
    options: options.length > 0 ? options : undefined,
    stock: dbProd.stock ?? undefined,
  };
}

export function normalizeCategory(dbCat: any): any {
  if (!dbCat) return null;
  const id = dbCat.sku || dbCat.id;
  const gradientMap: Record<string, string> = {
    audio: "from-blue-600 to-purple-600",
    wearables: "from-emerald-500 to-teal-600",
    phones: "from-orange-500 to-red-600",
    computing: "from-violet-600 to-indigo-600",
    accessories: "from-cyan-500 to-blue-600",
  };
  const iconMap: Record<string, string> = {
    audio: "Headphones",
    wearables: "Watch",
    phones: "Smartphone",
    computing: "Laptop",
    accessories: "Cpu",
  };
  const countMap: Record<string, number> = {
    audio: 12,
    wearables: 8,
    phones: 6,
    computing: 9,
    accessories: 15,
  };

  return {
    id,
    name: dbCat.title,
    icon: iconMap[id] || "Cpu",
    image: dbCat.media && dbCat.media.length > 0 ? dbCat.media[0].mediaUrl : null,
    count: countMap[id] || 0,
    gradient: gradientMap[id] || "from-blue-600 to-purple-600",
  };
}
