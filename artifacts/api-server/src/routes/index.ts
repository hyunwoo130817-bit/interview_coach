import { Router, type IRouter } from "express";
import healthRouter from "./health";
import sessionsRouter from "./sessions";
import questionsRouter from "./questions";

const router: IRouter = Router();

router.use(healthRouter);
router.use(sessionsRouter);
router.use(questionsRouter);

export default router;
