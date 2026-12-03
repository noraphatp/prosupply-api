import { createApp } from "./app";
import { pool } from "./db";

const app = createApp(pool);

const PORT = 4000;
app.listen(PORT, () => {
  console.log(`API running on http://localhost:${PORT}`);
});
