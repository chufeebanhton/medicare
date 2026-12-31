import { describe, it, expect } from "vitest";
import { createServer, type Server } from "node:http";
import { Dispatcher } from "../src/infrastructure/http/Dispatcher";
import type {
  RouteGroup,
  HttpResponse,
} from "../src/routes/types/route.type.js";
import { AddressInfo } from "node:net";

function registerFakeRoute(response: HttpResponse): Map<string, RouteGroup> {
  const fakeGroup: RouteGroup = {
    prefix: `/fake`,
    router: [
      {
        method: "GET",
        path: "/",
        handler: () => response,
        authRequired: false,
      },
    ],
  };

  return new Map([[fakeGroup.prefix, fakeGroup]]);
}

async function startServer(response: HttpResponse): Promise<Server> {
  const routes = registerFakeRoute(response);
  const dispatcher = new Dispatcher(routes, async () => {
    throw new Error("unused");
  });
  const server = createServer((req, res) => dispatcher.distributing(req, res));
  await new Promise<void>((done) => server.listen(0, done));

  return server;
}

const fakeCookie: string[] = [
  "session=abc; HttpOnly; SameSite=Lax; Path=/api; Max-Age=604800",
  "logged_in=1; SameSite=Lax; Path=/; Max-Age=604800",
];

const fakeHeader: Record<string, string[] | string> = {
  "set-cookie": fakeCookie,
};

describe("Dispatcher headers", () => {
  it("sends two cookies", async () => {
    const server = await startServer({ data: null, header: fakeHeader });
    const { port } = server.address() as AddressInfo;
    const reply = await fetch(`http://localhost:${port}/fake`);
    server.close();

    expect(reply.headers.getSetCookie()).toEqual(fakeCookie);
    expect(reply.headers.get("session")).toBeNull();
    expect(reply.headers.get("loggedIn")).toBeNull();
  });

  it("headers get correct value, and no cookie", async () => {
    const server = await startServer({
      data: null,
      header: { "x-tag": "red" },
    });
    const { port } = server.address() as AddressInfo;
    const reply = await fetch(`http://localhost:${port}/fake`);
    server.close();

    expect(reply.headers.getSetCookie()).toEqual([]);
    expect(reply.headers.get("session")).toBeNull();
    expect(reply.headers.get("loggedIn")).toBeNull();
    expect(reply.headers.get("x-tag")).toBe("red");
  });

  it("no header", async () => {
    const server = await startServer({
      data: null,
    });
    const { port } = server.address() as AddressInfo;
    const reply = await fetch(`http://localhost:${port}/fake`);
    server.close();

    expect(reply.status).toBe(200);
    expect(reply.headers.getSetCookie()).toEqual([]);
    expect(reply.headers.get("session")).toBeNull();
    expect(reply.headers.get("loggedIn")).toBeNull();
  });
});
