import { createServer } from "node:http";
import { dispatchRequest } from "./infrastructure/http/dispatcher.js";
import { mockAuthRecords } from "./infrastructure/database/mockData.js";
import { InMemoryAccessTokenRepository } from "./infrastructure/database/tokenAccess.js";
import { AuthRepository } from "./modules/auth/auth.repository.js";
import { AuthService } from "./modules/auth/auth.service.js";

const PORT = 3000;

export function startServer() {
    AuthRepository.seed(mockAuthRecords);
    AuthService.configureAccessTokenRepository(
        new InMemoryAccessTokenRepository(),
    );

    const server = createServer((req, res) => {
        void dispatchRequest(req, res);
    })

    server.listen(PORT, () => {
        console.log(`Server is running at PORT: http://localhost:${PORT}`);
    })
} 