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
            // MOBILES - Apple (3 products)
            // ========================================
            {
                name: "iPhone 15 Pro Max (256 GB, Titanium)",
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
                name: "iPhone 15 (128 GB, Black)",
                description: "Features Dynamic Island, a 48MP Main camera, and USB-C, all in a durable color-infused glass and aluminum design. Superfast 5G cellular.",
                price: 79900,
                discountPrice: 71999,
                category: "Mobiles",
                brand: "Apple",
                stock: 40,
                rating: 4.6,
                numReviews: 950,
                images: ["/static/products/iphone15_standard.jpg"],
                seller: sellerUser._id
            },
            {
                name: "iPhone 14 (128 GB, Blue)",
                description: "Features a 6.1-inch Super Retina XDR display, advanced camera system for better photos in any light, and Action mode for smooth, steady hand-held videos.",
                price: 69900,
                discountPrice: 58999,
                category: "Mobiles",
                brand: "Apple",
                stock: 50,
                rating: 4.5,
                numReviews: 1540,
                images: ["/static/products/iphone14.jpg"],
                seller: sellerUser._id
            },

            // ========================================
            // MOBILES - Samsung (3 products)
            // ========================================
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
                name: "Samsung Galaxy Z Fold5 (512 GB, Phantom Black)",
                description: "Unfold a massive 7.6-inch screen to game, watch, and multitask like never before. Thinner, lighter, and more portable with the Snapdragon 8 Gen 2 processor.",
                price: 164999,
                discountPrice: 154999,
                category: "Mobiles",
                brand: "Samsung",
                stock: 10,
                rating: 4.4,
                numReviews: 210,
                images: ["/static/products/zfold5.jpg"],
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
                images: ["/static/products/galaxya55.jpg"],
                seller: sellerUser._id
            },

            // ========================================
            // ELECTRONICS - Apple (3 products)
            // ========================================
            {
                name: "Apple MacBook Pro (14-inch, M3 Chip)",
                description: "The 14-inch MacBook Pro blasts forward with the M3 chip, an incredibly advanced processor that brings massive speed and capability. Battery life lasts up to 22 hours.",
                price: 169900,
                discountPrice: 157900,
                category: "Electronics",
                brand: "Apple",
                stock: 15,
                rating: 4.9,
                numReviews: 432,
                images: ["/static/products/macbookpro.jpg"],
                seller: sellerUser._id
            },
            {
                name: "Apple iPad Air (11-inch, M2 Chip)",
                description: "iPad Air with M2 chip features a liquid retina display, landscape front camera, superfast Wi-Fi 6E, and support for Apple Pencil Pro. Powered by iPadOS.",
                price: 59900,
                discountPrice: 55900,
                category: "Electronics",
                brand: "Apple",
                stock: 25,
                rating: 4.7,
                numReviews: 312,
                images: ["/static/products/ipadair.jpg"],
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
                images: ["/static/products/applewatch9.jpg"],
                seller: sellerUser._id
            },

            // ========================================
            // ELECTRONICS - Samsung (3 products)
            // ========================================
            {
                name: "Samsung Galaxy Tab S9 (Wi-Fi, 128 GB)",
                description: "Featuring a 11-inch Dynamic AMOLED 2X display, Snapdragon 8 Gen 2 processor, IP68 water resistance, and an included S Pen. Perfect for work and play.",
                price: 72999,
                discountPrice: 65999,
                category: "Electronics",
                brand: "Samsung",
                stock: 20,
                rating: 4.7,
                numReviews: 180,
                images: ["/static/products/tabs9.jpg"],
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
                images: ["/static/products/buds2pro.jpg"],
                seller: sellerUser._id
            },
            {
                name: "Samsung 32-inch M8 Smart Monitor",
                description: "Watch, play and live in style. Smart TV apps built-in, slim design with height-adjustable stand, SlimFit camera included, and multiple connectivity ports.",
                price: 59999,
                discountPrice: 49999,
                category: "Electronics",
                brand: "Samsung",
                stock: 12,
                rating: 4.4,
                numReviews: 290,
                images: ["/static/products/smartmonitorm8.jpg"],
                seller: sellerUser._id
            },

            // ========================================
            // ELECTRONICS - Sony (3 products)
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
                name: "Sony PlayStation 5 Console (Slim)",
                description: "Experience lightning-fast loading with an ultra-high-speed SSD, deeper immersion with support for haptic feedback, adaptive triggers, and 3D Audio.",
                price: 54990,
                discountPrice: 49990,
                category: "Electronics",
                brand: "Sony",
                stock: 15,
                rating: 4.8,
                numReviews: 3200,
                images: ["/static/products/ps5slim.jpg"],
                seller: sellerUser._id
            },
            {
                name: "Sony Bravia 55-inch 4K Ultra HD Google TV",
                description: "Beautiful colors and contrast with X1 4K Processor. Sound flows with Dolby Audio and X-Balanced Speaker. Unlimited entertainment with Google TV built-in.",
                price: 69900,
                discountPrice: 57990,
                category: "Electronics",
                brand: "Sony",
                stock: 10,
                rating: 4.5,
                numReviews: 870,
                images: ["/static/products/sony_tv.jpg"],
                seller: sellerUser._id
            },

            // ========================================
            // FASHION - Nike (3 products)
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
                images: ["/static/products/nikepegasus40.jpg"],
                seller: sellerUser._id
            },
            {
                name: "Nike Sportswear Club Fleece Hoodie",
                description: "A closet staple, the Nike Sportswear Club Fleece Pullover Hoodie combines classic style with the soft comfort of fleece for an elevated, everyday look.",
                price: 3495,
                discountPrice: 2995,
                category: "Fashion",
                brand: "Nike",
                stock: 80,
                rating: 4.3,
                numReviews: 670,
                images: ["/static/products/nikehoodie.jpg"],
                seller: sellerUser._id
            },

            // ========================================
            // FASHION - Levi's (3 products)
            // ========================================
            {
                name: "Levi's Men's 511 Slim Fit Jeans",
                description: "A modern slim with room to move. The 511 Slim Fit Jeans are a classic since now. They sit below the waist with a slim leg from hip to ankle.",
                price: 3499,
                discountPrice: 2499,
                category: "Fashion",
                brand: "Levi's",
                stock: 120,
                rating: 4.2,
                numReviews: 765,
                images: ["/static/products/levisjeans.jpg"],
                seller: sellerUser._id
            },
            {
                name: "Levi's Denim Trucker Jacket",
                description: "The original denim jacket since 1967. A symbol of self-expression for decades, and the perfect starting point for customization. Gets better over time.",
                price: 4999,
                discountPrice: 3799,
                category: "Fashion",
                brand: "Levi's",
                stock: 40,
                rating: 4.5,
                numReviews: 430,
                images: ["/static/products/levisjacket.jpg"],
                seller: sellerUser._id
            },
            {
                name: "Levi's Regular Fit Graphic T-Shirt",
                description: "A soft, classic crewneck t-shirt that features the iconic Levi's housemark graphic logo on the chest. Crafted from 100% premium cotton.",
                price: 1299,
                discountPrice: 999,
                category: "Fashion",
                brand: "Levi's",
                stock: 150,
                rating: 4.1,
                numReviews: 1290,
                images: ["/static/products/levistshirt.jpg"],
                seller: sellerUser._id
            },

            // ========================================
            // APPLIANCES - Philips (3 products)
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
                name: "Philips OneBlade Hybrid Trimmer (QP2520)",
                description: "Unique OneBlade technology can trim, edge, and shave any length of hair. Water-resistant, rechargeable battery, and includes 3 click-on stubble combs.",
                price: 2199,
                discountPrice: 1799,
                category: "Appliances",
                brand: "Philips",
                stock: 90,
                rating: 4.4,
                numReviews: 5400,
                images: ["/static/products/philipsoneblade.jpg"],
                seller: sellerUser._id
            },
            {
                name: "Philips Handheld Garment Steamer (1000 Series)",
                description: "Quick and easy vertical steaming for crease-free clothes. Compact and foldable design, safe on all ironable fabrics, with no ironing board needed.",
                price: 3499,
                discountPrice: 2799,
                category: "Appliances",
                brand: "Philips",
                stock: 45,
                rating: 4.2,
                numReviews: 890,
                images: ["/static/products/philipssteamer.jpg"],
                seller: sellerUser._id
            },

            // ========================================
            // HOME - Dyson (3 products)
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
                name: "Dyson Pure Cool Air Purifier (TP04)",
                description: "Intelligently purifies and cools you. HEPA filter captures 99.97% of allergens and pollutants. Air Multiplier technology delivers over 290 liters per second of airflow.",
                price: 45900,
                discountPrice: 39900,
                category: "Home",
                brand: "Dyson",
                stock: 15,
                rating: 4.6,
                numReviews: 245,
                images: ["/static/products/dysonpurifier.jpg"],
                seller: sellerUser._id
            },
            {
                name: "Dyson Supersonic Hair Dryer (Iron/Fuchsia)",
                description: "Fast drying with no extreme heat. Engineered for different hair types. Five styling attachments included, intelligent heat control, and powered by V9 digital motor.",
                price: 38900,
                discountPrice: 34900,
                category: "Home",
                brand: "Dyson",
                stock: 22,
                rating: 4.7,
                numReviews: 390,
                images: ["/static/products/dysonsupersonic.jpg"],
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
