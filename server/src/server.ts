// Step 2 (server.ts)
// Lắng nghe cổng ở PORT 3000
import { createServer } from "node:http";
import { rootRouter } from "./router/index.js";

const PORT = 3000;

export function startServer() {
  const server = createServer((req, res) => {
    rootRouter(req, res);
  });
  console.log('helo');
  server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}
// Nhiệm vụ duy nhất ở đây:
// - Tạo HTTP Server. 
// - Nhận Request.
// - Chuyển Request đến Root Router.
// - Lắng nghe PORT.