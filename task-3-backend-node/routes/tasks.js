import { Router } from "express";
import { DELETE_Tasks, GET_Tasks, PATCH_Tasks, POST_Tasks } from "../controllers/tasks.js";
import { If_ID_Exists } from "../middlewares/tasks.middleware.js";
const router = Router();

router.get("/", GET_Tasks);
router.post("/", POST_Tasks);
router.patch("/:id", If_ID_Exists, PATCH_Tasks);
router.delete("/:id", If_ID_Exists, DELETE_Tasks);

export { router };