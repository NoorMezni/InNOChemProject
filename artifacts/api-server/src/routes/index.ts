import { Router, type IRouter } from "express";
import healthRouter from "./health";
import chemRouter from "./chem";

const router: IRouter = Router();

router.use(healthRouter);
router.use(chemRouter);

export default router;
