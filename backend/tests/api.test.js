const path = require("path");
const request = require("supertest");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");

let mongod;
let app;
let adminToken;
let userToken;
let createdProductId;
let auctionProductId;
let createdOrderId;

beforeAll(async () => {
  process.env.JWT_SECRET = "testsecret";
  process.env.JWT_EXPIRES_IN = "7d";
  process.env.NODE_ENV = "test";
  process.env.MONGOMS_DOWNLOAD_DIR = path.join(__dirname, "..", ".cache", "mongodb-binaries");
  process.env.MONGOMS_PREFER_GLOBAL_PATH = "false";
  process.env.MONGOMS_SYSTEM_BINARY = path.join(
    __dirname,
    "..",
    "node_modules",
    ".cache",
    "mongodb-memory-server",
    "mongod-x64-win32-7.0.24.exe"
  );

  mongod = await MongoMemoryServer.create({
    binary: {
      systemBinary: process.env.MONGOMS_SYSTEM_BINARY,
      version: "7.0.24",
    },
  });
  process.env.MONGO_URI = mongod.getUri();

  app = require("../src/app");
  await mongoose.connect(process.env.MONGO_URI);
});

afterAll(async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
  }

  if (mongod) {
    await mongod.stop();
  }
});

jest.setTimeout(60000);

describe("DealHub API", () => {
  test("registers admin and user", async () => {
    const adminRes = await request(app).post("/api/auth/register").send({
      name: "Admin User",
      email: "admin@dealhub.com",
      password: "secret123",
      role: "admin",
    });

    const userRes = await request(app).post("/api/auth/register").send({
      name: "Regular User",
      email: "user@dealhub.com",
      password: "secret123",
    });

    expect(adminRes.statusCode).toBe(201);
    expect(userRes.statusCode).toBe(201);
    adminToken = adminRes.body.data.token;
    userToken = userRes.body.data.token;
  });

  test("creates a normal product", async () => {
    const res = await request(app)
      .post("/api/products")
      .set("Authorization", `Bearer ${adminToken}`)
      .field("title", "Wireless Headphones")
      .field("price", "4999")
      .field("description", "Noise cancelling over-ear headphones")
      .field("type", "normal")
      .field("stock", "5");

    expect(res.statusCode).toBe(201);
    expect(res.body.data.title).toBe("Wireless Headphones");
    createdProductId = res.body.data._id;
  });

  test("creates an auction product", async () => {
    const res = await request(app)
      .post("/api/products")
      .set("Authorization", `Bearer ${adminToken}`)
      .field("title", "Vintage Camera")
      .field("price", "8000")
      .field("description", "Collectible film camera")
      .field("type", "auction")
      .field("stock", "1");

    expect(res.statusCode).toBe(201);
    auctionProductId = res.body.data._id;
  });

  test("lists products", async () => {
    const res = await request(app).get("/api/products");
    expect(res.statusCode).toBe(200);
    expect(res.body.count).toBe(2);
  });

  test("places a bid", async () => {
    const res = await request(app)
      .post(`/api/auctions/${auctionProductId}/bid`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ amount: 9000 });

    expect(res.statusCode).toBe(201);
    expect(res.body.data.highestBid.amount).toBe(9000);
  });

  test("creates an order", async () => {
    const res = await request(app)
      .post("/api/orders")
      .set("Authorization", `Bearer ${userToken}`)
      .send({
        products: [{ product: createdProductId, quantity: 2 }],
        shippingAddress: "221B Baker Street",
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.data.totalAmount).toBe(9998);
    createdOrderId = res.body.data._id;
  });

  test("returns current user orders", async () => {
    const res = await request(app)
      .get("/api/orders/my-orders")
      .set("Authorization", `Bearer ${userToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.count).toBe(1);
    expect(res.body.data[0]._id).toBe(createdOrderId);
  });

  test("admin updates order status", async () => {
    const res = await request(app)
      .patch(`/api/orders/${createdOrderId}/status`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ paymentStatus: "failed" });

    expect(res.statusCode).toBe(200);
    expect(res.body.data.paymentStatus).toBe("failed");
  });
});
