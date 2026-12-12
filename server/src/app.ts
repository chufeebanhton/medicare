import { createServer } from "node:http";
import type { RequestListener } from "node:http";

import { createDispatcher } from "./infrastructure/http/dispatcher.js";
import { mockAuthRecords } from "./infrastructure/adapters/data/mock.data.js";
import { InMemoryAccessTokenRepository } from "./infrastructure/adapters/state/accessToken.state.js";
import { InMemoryAuthRepository } from "./infrastructure/adapters/state/auth.state.js";
import type { AccessTokenRepository } from "./modules/accessToken/accessToken.repository.js";
import { AccessTokenService } from "./modules/accessToken/accessToken.service.js";
import type { AuthRepository } from "./modules/auth/auth.repository.js";
import { AuthController } from "./modules/auth/auth.controller.js";
import { AuthService } from "./modules/auth/auth.service.js";
import { registerRouters } from "./routes/index.js";

const PORT = 3000;

export interface AppDependencies {
    authRepository: AuthRepository;
    accessTokenRepository: AccessTokenRepository;
}

export function createApp({
    authRepository,
    accessTokenRepository,
}: AppDependencies): RequestListener {
    // Đây sẽ là phần adapter, sau này khi cần chuyển sang DB chỉ cần gắn vào đây
    const accessTokenService = new AccessTokenService(accessTokenRepository);
    const authService = new AuthService(authRepository, accessTokenService);
    const authController = new AuthController(authService);

    const routeGroups = registerRouters(authController);

    const dispatchRequest = createDispatcher(
        routeGroups,
        (token) => accessTokenService.verify(token),
    );

    return (req, res) => {
        void dispatchRequest(req, res);
    };
}

export function startServer(): void {
    const requestHandler = createApp({
        authRepository: new InMemoryAuthRepository(mockAuthRecords),
        accessTokenRepository: new InMemoryAccessTokenRepository(),
    });
    const server = createServer(requestHandler);

    server.listen(PORT, () => {
        console.log(`Server is running at PORT: http://localhost:${PORT}`);
    });
} 