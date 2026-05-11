const dotenv = require("dotenv");

dotenv.config();

const connectDB = require("../src/config/db");
const User = require("../src/models/User");
const Product = require("../src/models/Product");
const Auction = require("../src/models/Auction");

const demoProducts = [
  {
    title: "Urban Runner Sneakers",
    price: 6499,
    description: "Lightweight daily sneakers with soft foam support and a modern marketplace-ready look.",
    image: "/uploads/demo-sneakers.svg",
    type: "normal",
    stock: 14,
  },
  {
    title: "Vintage Film Camera",
    price: 10500,
    description: "Collector-friendly film camera with polished metal finish and a retro premium feel.",
    image: "/uploads/demo-camera.svg",
    type: "normal",
    stock: 6,
  },
  {
    title: "Cloud Studio Headphones",
    price: 5300,
    description: "Over-ear headphones tuned for crisp detail, long listening sessions, and clean style.",
    image: "/uploads/demo-headphones.svg",
    type: "normal",
    stock: 11,
  },
  {
    title: "Heritage Pocket Watch",
    price: 25000,
    description: "Auction-exclusive heritage pocket watch with engraved case and presentation storage box.",
    image: "/uploads/demo-watch.svg",
    type: "auction",
    stock: 1,
  },
  {
    title: "Executive Leather Briefcase",
    price: 12200,
    description: "Structured leather briefcase with premium stitching, brass hardware, and roomy compartments.",
    image: "/uploads/demo-briefcase.svg",
    type: "auction",
    stock: 1,
  },
  {
    title: "Pulse Smartwatch",
    price: 8999,
    description: "Slim smartwatch with bright display, daily fitness tracking, and polished metallic frame.",
    image: "/uploads/demo-smartwatch.svg",
    type: "normal",
    stock: 18,
  },
  {
    title: "Wave Bass Speaker",
    price: 7200,
    description: "Compact premium speaker with room-filling bass and a clean statement silhouette.",
    image: "/uploads/demo-speaker.svg",
    type: "normal",
    stock: 9,
  },
  {
    title: "Aura Desk Lamp",
    price: 4200,
    description: "Warm ambient desk lamp designed to add mood, glow, and sharp minimal form to any setup.",
    image: "/uploads/demo-lamp.svg",
    type: "normal",
    stock: 15,
  },
  {
    title: "Contour Lounge Chair",
    price: 18500,
    description: "Statement lounge chair with curved support and a soft contemporary studio feel.",
    image: "/uploads/demo-chair.svg",
    type: "auction",
    stock: 1,
  },
  {
    title: "Velvet Bloom Perfume",
    price: 6800,
    description: "Luxury perfume bottle with floral depth, warm finish, and a collectible display-ready look.",
    image: "/uploads/demo-perfume.svg",
    type: "normal",
    stock: 12,
  },
];

const run = async () => {
  await connectDB();

  let admin = await User.findOne({ email: "admin@dealhub.demo" });

  if (!admin) {
    admin = await User.create({
      name: "DealHub Admin",
      email: "admin@dealhub.demo",
      password: "Admin@123",
      role: "admin",
    });
    console.log("Demo admin created: admin@dealhub.demo / Admin@123");
  }

  for (const item of demoProducts) {
    const existing = await Product.findOne({ title: item.title });
    if (existing) {
      existing.price = item.price;
      existing.description = item.description;
      existing.image = item.image;
      existing.type = item.type;
      existing.stock = item.stock;
      existing.approvalStatus = "approved";
      existing.approvedBy = admin._id;
      existing.approvedAt = new Date();
      existing.sellerId = admin._id;
      existing.createdBy = admin._id;
      existing.rejectionReason = "";
      await existing.save();

      const existingAuction = await Auction.findOne({ product: existing._id });
      if (item.type === "auction" && !existingAuction) {
        await Auction.create({
          product: existing._id,
          startPrice: existing.price,
          highestBid: { amount: existing.price },
          endsAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
          status: "active",
        });
      }

      if (item.type !== "auction" && existingAuction) {
        await existingAuction.deleteOne();
      }

      console.log(`Updated existing product: ${item.title}`);
      continue;
    }

    const product = await Product.create({
      ...item,
      approvalStatus: "approved",
      approvedBy: admin._id,
      approvedAt: new Date(),
      sellerId: admin._id,
      createdBy: admin._id,
    });

    if (product.type === "auction") {
      await Auction.create({
        product: product._id,
        startPrice: product.price,
        highestBid: { amount: product.price },
        endsAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
        status: "active",
      });
    }

    console.log(`Added product: ${product.title}`);
  }

  console.log("Demo product seeding finished.");
  process.exit(0);
};

run().catch((error) => {
  console.error("Failed to seed demo products", error);
  process.exit(1);
});
