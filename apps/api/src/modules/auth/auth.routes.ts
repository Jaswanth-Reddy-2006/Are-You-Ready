import { Request, Response, Router } from "express";
import { auth } from "./auth.service";

const router = Router();

// Better Auth express middleware handles the routes under /api/auth/* automatically
// by forwarding the request and response objects.
router.all("/*", async (req: Request, res: Response) => {
  try {
    const handler = auth.handler;
    await handler(req, res);
  } catch (error) {
    console.error("Auth handler error:", error);
    res.status(500).json({ error: "Internal Auth Error" });
  }
});

export default router;
