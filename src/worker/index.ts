import { Hono } from "hono";
import type { Env } from "./env";
import { access } from "./middleware/access";
import { attemptRoutes } from "./routes/attempts";
import { questionRoutes } from "./routes/questions";
import { getProfile, profiles } from "./lib/profiles";

const app = new Hono<{ Bindings: Env }>()
  .basePath("/api")
  .use("*", access)
  .route("/attempts", attemptRoutes)
  .route("/questions", questionRoutes)
  .get("/profiles", (c) => c.json({ profiles }))
  .get("/profiles/:id", (c) => {
    const p = getProfile(c.req.param("id"));
    return p ? c.json(p) : c.json({ error: "not-found" }, 404);
  })
  .onError((err, c) => {
    console.error(err);
    return c.json({ error: "internal" }, 500);
  });

export type AppType = typeof app;
export default app;
