import { Router } from "express";
import * as controller from "../controllers/postController.js";
import { validateBody, validateId } from "../middleware/validate.js";
import { authorErrors, postErrors } from "../validation/rules.js";

const router = Router();

router.patch("/:id", validateId("Reply"), validateBody(postErrors), controller.update);
router.delete("/:id", validateId("Reply"), validateBody(authorErrors), controller.remove);

export default router;
