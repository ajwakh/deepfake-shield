// web/src/mocks/server.js
// Used by tests (Vitest) in a later week.
import { setupServer } from "msw/node";
import { handlers } from "./handlers";

export const server = setupServer(...handlers);