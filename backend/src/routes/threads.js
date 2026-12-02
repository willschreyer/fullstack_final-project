import { Router } from "express";
import * as controller from "../controllers/threadController.js";
import { validateBody, validateId } from "../middleware/validate.js";
import { authorErrors, newThreadErrors, postErrors, threadEditErrors } from "../validation/rules.js";

const router = Router();

router.get("/", controller.list);
router.post("/", validateBody(newThreadErrors), controller.create);
router.get("/:id", validateId("Thread"), controller.show);
router.patch("/:id", validateId("Thread"), validateBody(threadEditErrors), controller.update);
router.delete("/:id", validateId("Thread"), validateBody(authorErrors), controller.remove);
router.post("/:id/posts", validateId("Thread"), validateBody(postErrors), controller.addPost);

export default router;
