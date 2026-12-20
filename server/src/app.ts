import { createServer, RequestListener } from "node:http";
import { Dispatcher } from "./infrastructure/http/index.js";
import { registerRoutes } from "./routes/index.js";

const PORT = 3000;

export function createApp(): RequestListener {
    
    const routes = registerRoutes();
    const dispatcher = new Dispatcher(routes);

    return (req, res) => dispatcher.distributing(req, res);
}

export function startServer(): void {
    const requestHandler = createApp();

    const server = createServer(requestHandler);
    server.listen(PORT, () => {
        console.log(`Server is running at PORT: http://localhost:${PORT}`);
    });
}
