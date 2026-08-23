const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const dotenv = require("dotenv");
const dns = require("dns");

dns.setDefaultResultOrder("ipv4first");
try {
    dns.setServers(["8.8.8.8", "1.1.1.1"]);
} catch (e) {
    console.warn("Could not set custom DNS servers:", e.message);
}

// Load env variables
dotenv.config();

const User = require("./models/User");
const Product = require("./models/Product");

const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/flipkartClone";

const seedData = async () => {
    try {
        console.log("Connecting to database at:", MONGO_URI.split("@")[1] || MONGO_URI);
        await mongoose.connect(MONGO_URI);
        console.log("Connected successfully to seed.");

        // Clear existing data (optional, but good for clean seed)
        console.log("Clearing existing products and seed users...");
        await Product.deleteMany({});
        await User.deleteMany({ email: "seller@flipkart.com" });

        // Create a default seller user
        const hashedPassword = await bcrypt.hash("sellerpassword123", 10);
        const sellerUser = await User.create({
            name: "Flipkart Official Seller",
            email: "seller@flipkart.com",
            password: hashedPassword,
            phone: "9876543210",
            role: "admin"
        });
        console.log("Default seller account created successfully.");

        // Define mock products with placehold.co images that match frontend layout
        const products = [
            // ========================================
            // MOBILES (8 products)
            // ========================================
            {
                name: "Apple iPhone 15 Pro Max (256 GB, Titanium)",
                description: "Experience the ultimate iPhone with a strong and light aerospace-grade titanium design. Powered by the A17 Pro chip for next-level mobile gaming and performance.",
                price: 159900,
                discountPrice: 148900,
                category: "Mobiles",
                brand: "Apple",
                stock: 25,
                rating: 4.8,
                numReviews: 1204,
                images: ["/static/products/iphone15.jpg"],
                seller: sellerUser._id
            },
            {
                name: "Apple iPhone 14 (128 GB, Blue)",
                description: "Features a 6.1-inch Super Retina XDR display, advanced camera system for better photos in any light, and Action mode for smooth, steady hand-held videos.",
                price: 69900,
                discountPrice: 58999,
                category: "Mobiles",
                brand: "Apple",
                stock: 50,
                rating: 4.5,
                numReviews: 1540,
                images: ["/static/products/iphone_premium.jpg"],
                seller: sellerUser._id
            },
            {
                name: "Samsung Galaxy S24 Ultra (512 GB, Gray)",
                description: "Meet Galaxy S24 Ultra, the ultimate form of Galaxy Ultra with a new titanium exterior and a 17.27 cm flat display. Powered by Galaxy AI for search, translate, and note-taking.",
                price: 139999,
                discountPrice: 129999,
                category: "Mobiles",
                brand: "Samsung",
                stock: 18,
                rating: 4.7,
                numReviews: 890,
                images: ["/static/products/s24ultra.jpg"],
                seller: sellerUser._id
            },
            {
                name: "Samsung Galaxy A55 5G (128 GB, Awesome Ice Blue)",
                description: "Premium design with a glass back and metal frame. 50MP triple-camera setup with OIS, IP67 water and dust resistance, and 120Hz Super AMOLED display.",
                price: 42999,
                discountPrice: 39999,
                category: "Mobiles",
                brand: "Samsung",
                stock: 35,
                rating: 4.3,
                numReviews: 540,
                images: ["/static/products/android_premium.jpg"],
                seller: sellerUser._id
            },
            {
                name: "OnePlus 12 (256 GB, Silky Black)",
                description: "Powered by Snapdragon 8 Gen 3, featuring a 4th Gen Hasselblad Camera System, 5400 mAh battery with 100W SUPERVOOC charging, and 2K 120Hz ProXDR display.",
                price: 64999,
                discountPrice: 59999,
                category: "Mobiles",
                brand: "OnePlus",
                stock: 30,
                rating: 4.7,
                numReviews: 450,
                images: ["/static/products/android_premium.jpg"],
                seller: sellerUser._id
            },
            {
                name: "OnePlus Nord CE 4 (128 GB, Celadon Marble)",
                description: "Features Snapdragon 7 Gen 3, a massive 5500 mAh battery with 100W SUPERVOOC fast charging, 50MP Sony LYT-600 main camera, and 120Hz FHD+ AMOLED display.",
                price: 24999,
                discountPrice: 22999,
                category: "Mobiles",
                brand: "OnePlus",
                stock: 45,
                rating: 4.4,
                numReviews: 320,
                images: ["/static/products/android_premium.jpg"],
                seller: sellerUser._id
            },
            {
                name: "Xiaomi Redmi Note 13 Pro+ (256 GB, Fusion Black)",
                description: "Flagship 200MP camera with OIS, 1.5K 120Hz Curved AMOLED display, IP68 water and dust resistance, MediaTek Dimensity 7200-Ultra, and 120W HyperCharge.",
                price: 33999,
                discountPrice: 30999,
                category: "Mobiles",
                brand: "Xiaomi",
                stock: 40,
                rating: 4.5,
                numReviews: 780,
                images: ["/static/products/android_premium.jpg"],
                seller: sellerUser._id
            },
            {
                name: "Xiaomi 14 Ultra (512 GB, Black)",
                description: "Co-engineered with Leica. Features a 1-inch sensor main camera, Quad-camera system, Snapdragon 8 Gen 3, WQHD+ 120Hz AMOLED display, and 90W HyperCharge.",
                price: 119999,
                discountPrice: 99999,
                category: "Mobiles",
                brand: "Xiaomi",
                stock: 12,
                rating: 4.8,
                numReviews: 120,
                images: ["/static/products/android_premium.jpg"],
                seller: sellerUser._id
            },

            // ========================================
            // LAPTOPS (6 products)
            // ========================================
            {
                name: "Apple MacBook Pro (14-inch, M3 Chip)",
                description: "The 14-inch MacBook Pro blasts forward with the M3 chip, an incredibly advanced processor that brings massive speed and capability. Battery life lasts up to 22 hours.",
                price: 169900,
                discountPrice: 157900,
                category: "Laptops",
                brand: "Apple",
                stock: 15,
                rating: 4.9,
                numReviews: 432,
                images: ["/static/products/macbookpro.jpg"],
                seller: sellerUser._id
            },
            {
                name: "Apple MacBook Air (13-inch, M2 Chip)",
                description: "Strikingly thin design, 13.6-inch Liquid Retina display, 8GB Unified memory, 256GB SSD storage, backlit keyboard, FaceTime HD camera. Silent, fanless design.",
                price: 99900,
                discountPrice: 89900,
                category: "Laptops",
                brand: "Apple",
                stock: 20,
                rating: 4.7,
                numReviews: 890,
                images: ["/static/products/laptop_premium.jpg"],
                seller: sellerUser._id
            },
            {
                name: "HP Pavilion 15 (Ryzen 5, 16GB RAM)",
                description: "AMD Ryzen 5 5625U processor, 15.6-inch FHD micro-edge display, 16GB DDR4 RAM, 512GB PCIe NVMe SSD, backlit keyboard, Windows 11, Alexa built-in.",
                price: 58999,
                discountPrice: 49999,
                category: "Laptops",
                brand: "HP",
                stock: 30,
                rating: 4.3,
                numReviews: 412,
                images: ["/static/products/laptop_premium.jpg"],
                seller: sellerUser._id
            },
            {
                name: "HP Victus Gaming Laptop (Intel Core i5)",
                description: "12th Gen Intel Core i5-12450H, NVIDIA GeForce RTX 3050 graphics, 15.6-inch FHD 144Hz display, 16GB DDR4 RAM, 512GB SSD, performance thermal system.",
                price: 74999,
                discountPrice: 62999,
                category: "Laptops",
                brand: "HP",
                stock: 18,
                rating: 4.4,
                numReviews: 325,
                images: ["/static/products/laptop_premium.jpg"],
                seller: sellerUser._id
            },
            {
                name: "Dell Inspiron 15 (Intel Core i3, 8GB RAM)",
                description: "Intel Core i3-1215U processor, 15.6-inch FHD anti-glare display, 8GB RAM, 512GB SSD, Intel UHD graphics, carbon black color, Windows 11.",
                price: 41999,
                discountPrice: 35999,
                category: "Laptops",
                brand: "Dell",
                stock: 50,
                rating: 4.1,
                numReviews: 610,
                images: ["/static/products/laptop_premium.jpg"],
                seller: sellerUser._id
            },
            {
                name: "Dell XPS 13 (Intel Core i7, 16GB RAM)",
                description: "Intel Core i7-1355U, 13.4-inch FHD+ InfinityEdge display, 16GB LPDDR5 RAM, 512GB SSD, Intel Iris Xe Graphics, sleek machined aluminum chassis.",
                price: 134999,
                discountPrice: 119999,
                category: "Laptops",
                brand: "Dell",
                stock: 12,
                rating: 4.6,
                numReviews: 145,
                images: ["/static/products/laptop_premium.jpg"],
                seller: sellerUser._id
            },

            // ========================================
            // TV (6 products)
            // ========================================
            {
                name: "Sony Bravia 55-inch 4K Google TV",
                description: "Beautiful colors and contrast with X1 4K Processor. Sound flows with Dolby Audio and X-Balanced Speaker. Unlimited entertainment with Google TV built-in.",
                price: 69900,
                discountPrice: 57990,
                category: "TV",
                brand: "Sony",
                stock: 15,
                rating: 4.6,
                numReviews: 870,
                images: ["/static/products/tv_premium.jpg"],
                seller: sellerUser._id
            },
            {
                name: "Sony Bravia 65-inch XR OLED Google TV",
                description: "Sony Cognitive Processor XR. Incredible OLED contrast with pure black and bright highlights. Acoustic Surface Audio+ where sound comes from the screen.",
                price: 249990,
                discountPrice: 219990,
                category: "TV",
                brand: "Sony",
                stock: 8,
                rating: 4.9,
                numReviews: 125,
                images: ["/static/products/tv_premium.jpg"],
                seller: sellerUser._id
            },
            {
                name: "LG C3 55-inch 4K Smart OLED evo TV",
                description: "Self-lit OLED pixels, advanced a9 AI Processor Gen6, ultra-slim design, Dolby Vision & Atmos, high-fidelity gaming with 120Hz refresh rate and G-Sync support.",
                price: 189990,
                discountPrice: 149990,
                category: "TV",
                brand: "LG",
                stock: 10,
                rating: 4.8,
                numReviews: 310,
                images: ["/static/products/tv_premium.jpg"],
                seller: sellerUser._id
            },
            {
                name: "LG 43-inch 4K UHD Smart LED TV",
                description: "Active HDR, webOS Smart TV operating system, quad-core processor 4K, AI ThinQ with Google Assistant and Alexa compatibility, immersive virtual surround sound.",
                price: 39990,
                discountPrice: 29990,
                category: "TV",
                brand: "LG",
                stock: 25,
                rating: 4.3,
                numReviews: 940,
                images: ["/static/products/tv_premium.jpg"],
                seller: sellerUser._id
            },
            {
                name: "Samsung 55-inch Neo QLED 4K Smart TV",
                description: "Quantum Matrix Technology with Mini LEDs, Neo Quantum Processor 4K, Quantum HDR 24x, Object Tracking Sound, NeoSlim design, multiple smart hubs.",
                price: 144900,
                discountPrice: 114900,
                category: "TV",
                brand: "Samsung",
                stock: 12,
                rating: 4.7,
                numReviews: 245,
                images: ["/static/products/tv_premium.jpg"],
                seller: sellerUser._id
            },
            {
                name: "Xiaomi 50-inch 4K Dolby Vision TV",
                description: "Premium metal bezel-less design, Dolby Vision and HDR10+, PatchWall with Google TV, Dolby Audio with 30W speakers, quad-core A55 processor.",
                price: 37999,
                discountPrice: 32999,
                category: "TV",
                brand: "Xiaomi",
                stock: 20,
                rating: 4.4,
                numReviews: 1205,
                images: ["/static/products/tv_premium.jpg"],
                seller: sellerUser._id
            },

            // ========================================
            // ELECTRONICS (4 products)
            // ========================================
            {
                name: "Sony WH-1000XM5 Wireless Headphones",
                description: "Industry-leading noise-canceling wireless over-ear headphones with Alexa voice control. Exceptional sound quality and clear hands-free calling with smart listening technology.",
                price: 29990,
                discountPrice: 26990,
                category: "Electronics",
                brand: "Sony",
                stock: 45,
                rating: 4.6,
                numReviews: 2450,
                images: ["/static/products/sonyheadphones.jpg"],
                seller: sellerUser._id
            },
            {
                name: "Sony LinkBuds S Noise Cancelling Earbuds",
                description: "Ultra-small, lightweight, and comfortable. High-quality noise cancellation with ambient sound controls. Long battery life and IPX4 water resistance.",
                price: 19990,
                discountPrice: 12990,
                category: "Electronics",
                brand: "Sony",
                stock: 50,
                rating: 4.4,
                numReviews: 890,
                images: ["/static/products/earbuds_premium.jpg"],
                seller: sellerUser._id
            },
            {
                name: "Apple Watch Series 9 (GPS, 45mm)",
                description: "Smarter, brighter, and mightier. Double tap gesture, on-device Siri, Precision Finding for iPhone, and advanced health tracking features.",
                price: 44900,
                discountPrice: 41900,
                category: "Electronics",
                brand: "Apple",
                stock: 30,
                rating: 4.6,
                numReviews: 620,
                images: ["/static/products/earbuds_premium.jpg"],
                seller: sellerUser._id
            },
            {
                name: "Samsung Galaxy Buds2 Pro (Graphite)",
                description: "24-bit Hi-Fi audio for high-quality sound. Intelligent Active Noise Cancelling (ANC) with 3 high SNR microphones. 360 Audio for cinematic sound.",
                price: 19999,
                discountPrice: 14999,
                category: "Electronics",
                brand: "Samsung",
                stock: 50,
                rating: 4.5,
                numReviews: 1105,
                images: ["/static/products/earbuds_premium.jpg"],
                seller: sellerUser._id
            },

            // ========================================
            // FASHION (4 products)
            // ========================================
            {
                name: "Nike Air Max Solo Sneakers",
                description: "Comfort meets heritage style in the Nike Air Max Solo. Featuring a padded collar, premium mesh upper, and the legendary Air cushioning, it's perfect for all-day wear.",
                price: 8295,
                discountPrice: 6995,
                category: "Fashion",
                brand: "Nike",
                stock: 60,
                rating: 4.4,
                numReviews: 312,
                images: ["/static/products/nikesneakers.jpg"],
                seller: sellerUser._id
            },
            {
                name: "Nike Pegasus 40 Running Shoes",
                description: "A springy ride for every run. The Peg's familiar, just-for-you feel returns to help you accomplish your goals, with improved comfort in sensitive areas.",
                price: 11495,
                discountPrice: 9995,
                category: "Fashion",
                brand: "Nike",
                stock: 45,
                rating: 4.6,
                numReviews: 1205,
                images: ["/static/products/shoes_premium.jpg"],
                seller: sellerUser._id
            },
            {
                name: "Adidas Ultraboost Light Running Shoes",
                description: "Experience epic energy with the new generation of Adidas Ultraboost. Lightweight Boost cushioning gives you maximum energy return on short and long runs.",
                price: 19999,
                discountPrice: 16999,
                category: "Fashion",
                brand: "Adidas",
                stock: 40,
                rating: 4.7,
                numReviews: 830,
                images: ["/static/products/shoes_premium.jpg"],
                seller: sellerUser._id
            },
            {
                name: "Adidas Superstar Classic Leather Shoes",
                description: "A cultural icon born on the basketball court. The classic shell toe and smooth leather construction offer retro style with ultimate everyday comfort.",
                price: 8999,
                discountPrice: 7999,
                category: "Fashion",
                brand: "Adidas",
                stock: 75,
                rating: 4.5,
                numReviews: 2310,
                images: ["/static/products/shoes_premium.jpg"],
                seller: sellerUser._id
            },

            // ========================================
            // HOME (3 products)
            // ========================================
            {
                name: "Dyson V15 Detect Cordless Vacuum",
                description: "The most powerful, intelligent cordless vacuum. Laser reveals microscopic dust. Counts and measures the size of dust particles and automatically adapts suction power.",
                price: 65900,
                discountPrice: 59900,
                category: "Home",
                brand: "Dyson",
                stock: 12,
                rating: 4.8,
                numReviews: 180,
                images: ["/static/products/dysonvacuum.jpg"],
                seller: sellerUser._id
            },
            {
                name: "Samsung Smart Air Purifier (HEPA Filter)",
                description: "Advanced multi-stage purification with true HEPA filter. Removes 99.97% of fine dust and pollutants. Real-time air quality display with smart Wi-Fi control.",
                price: 24900,
                discountPrice: 18900,
                category: "Home",
                brand: "Samsung",
                stock: 25,
                rating: 4.5,
                numReviews: 310,
                images: ["/static/products/appliance_premium.jpg"],
                seller: sellerUser._id
            },
            {
                name: "LG Charcoal Convection Microwave Oven",
                description: "LG NeoChef convection microwave oven. Charcoal Lighting Heater for crisp, juicy cooking. Smart Inverter technology for precise power and defrosting.",
                price: 28990,
                discountPrice: 22990,
                category: "Home",
                brand: "LG",
                stock: 15,
                rating: 4.4,
                numReviews: 480,
                images: ["/static/products/appliance_premium.jpg"],
                seller: sellerUser._id
            },

            // ========================================
            // APPLIANCES (3 products)
            // ========================================
            {
                name: "Philips Air Fryer XL (6.2L, 2000W)",
                description: "Healthy frying with Rapid Air technology. Fry, bake, grill, roast, and reheat with up to 90% less fat. Includes touch screen with 7 presets.",
                price: 12999,
                discountPrice: 9999,
                category: "Appliances",
                brand: "Philips",
                stock: 30,
                rating: 4.5,
                numReviews: 1205,
                images: ["/static/products/philipsairfryer.jpg"],
                seller: sellerUser._id
            },
            {
                name: "LG 242L Double Door Refrigerator",
                description: "Smart Inverter Compressor refrigerator with Smart Diagnosis, Multi Air Flow, humidity controller, toughened glass shelves, and auto-defrost feature.",
                price: 34990,
                discountPrice: 28990,
                category: "Appliances",
                brand: "LG",
                stock: 20,
                rating: 4.3,
                numReviews: 760,
                images: ["/static/products/appliance_premium.jpg"],
                seller: sellerUser._id
            },
            {
                name: "Samsung 8 kg Front Load Washing Machine",
                description: "Fully-automatic front loading washing machine with Eco Bubble technology, Hygiene Steam feature, Digital Inverter motor, and smart control panel.",
                price: 43900,
                discountPrice: 36900,
                category: "Appliances",
                brand: "Samsung",
                stock: 15,
                rating: 4.6,
                numReviews: 530,
                images: ["/static/products/appliance_premium.jpg"],
                seller: sellerUser._id
            },

            // ========================================
            // BEAUTY (3 products)
            // ========================================
            {
                name: "L'Oreal Paris Revitalift Hyaluronic Acid Serum",
                description: "Intense hydrating serum for youthful, radiant, and smooth skin. Lightweight formula with 1.5% Hyaluronic Acid. Safe for all skin types.",
                price: 999,
                discountPrice: 799,
                category: "Beauty",
                brand: "L'Oreal",
                stock: 120,
                rating: 4.4,
                numReviews: 1280,
                images: ["/static/products/beauty_premium.jpg"],
                seller: sellerUser._id
            },
            {
                name: "Nivea Soft Light Moisturizer Cream",
                description: "Enriched with Vitamin E and Jojoba Oil for soft, fresh, and smooth skin. Fast-absorbing, non-greasy moisturizing cream for daily use.",
                price: 399,
                discountPrice: 299,
                category: "Beauty",
                brand: "Nivea",
                stock: 200,
                rating: 4.3,
                numReviews: 3200,
                images: ["/static/products/beauty_premium.jpg"],
                seller: sellerUser._id
            },
            {
                name: "Philips Selfie Hair Straightener",
                description: "Philips SilkPro Care straightener with ceramic plates for smooth gliding and less hair damage. Quick heat-up time of 60 seconds with styling guide included.",
                price: 1899,
                discountPrice: 1499,
                category: "Beauty",
                brand: "Philips",
                stock: 80,
                rating: 4.2,
                numReviews: 1050,
                images: ["/static/products/beauty_premium.jpg"],
                seller: sellerUser._id
            },

            // ========================================
            // GROCERY (3 products)
            // ========================================
            {
                name: "Nestle KitKat Sharebag (20 Finger Pack)",
                description: "Delicious crispy wafer fingers covered in smooth milk chocolate. The perfect snack to share with friends and family during breaks.",
                price: 250,
                discountPrice: 199,
                category: "Grocery",
                brand: "Nestle",
                stock: 300,
                rating: 4.6,
                numReviews: 4500,
                images: ["/static/products/grocery_premium.jpg"],
                seller: sellerUser._id
            },
            {
                name: "Tata Tea Gold Leaf Tea 1 kg",
                description: "Tata Tea Gold is premium tea, processed by blending fine CTC tea granules with gently rolled long leaves to offer a rich aroma and taste.",
                price: 650,
                discountPrice: 549,
                category: "Grocery",
                brand: "Tata",
                stock: 150,
                rating: 4.5,
                numReviews: 1800,
                images: ["/static/products/grocery_premium.jpg"],
                seller: sellerUser._id
            },
            {
                name: "Kellogg's Corn Flakes Original 1.2 kg",
                description: "Begin your day with the original crispy breakfast cereal. High in iron, vitamin C, and key B vitamins. Serve cold with milk and fruits.",
                price: 499,
                discountPrice: 399,
                category: "Grocery",
                brand: "Kellogg's",
                stock: 100,
                rating: 4.4,
                numReviews: 920,
                images: ["/static/products/grocery_premium.jpg"],
                seller: sellerUser._id
            }
        ];

        console.log("Inserting products...");
        await Product.insertMany(products);
        console.log("Products seeded successfully!");

        mongoose.connection.close();
        console.log("Database connection closed. Seeding complete!");
        process.exit(0);

    } catch (error) {
        console.error("Seeding failed:", error);
        process.exit(1);
    }
};

seedData();
