import express from "express";
import { githubWebhook, getMyRaised, getMyReviews, filterPullRequests } from "../controllers/prController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/webhook/github", githubWebhook);
router.get("/dashboard/my-raised", authMiddleware, getMyRaised);
router.get("/dashboard/my-reviews", authMiddleware, getMyReviews);
router.get("/dashboard", authMiddleware, filterPullRequests);

export default router;
