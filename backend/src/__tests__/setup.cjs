// Global test setup for backend
if (process.env.MONGO_URL && !process.env.MONGODB_URI) {
  process.env.MONGODB_URI = process.env.MONGO_URL;
}

beforeAll(async () => {
  if (process.env.MONGO_URL && !process.env.MONGODB_URI) {
    process.env.MONGODB_URI = process.env.MONGO_URL;
  }
});

afterAll(async () => {
  // Cleanup after all tests
});
