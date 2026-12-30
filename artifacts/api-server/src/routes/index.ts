import { Router, type IRouter } from "express";
import healthRouter from "./health";
import gtmRouter from "./gtm";

const router: IRouter = Router();

router.use(healthRouter);
router.use(gtmRouter);

export default router;
