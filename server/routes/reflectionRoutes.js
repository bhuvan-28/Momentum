import express from "express";
import {
  getReflections,
  getReflectionByDate,
  saveReflection,
  deleteReflection,
} from "../controllers/reflectionController.js";

const router = express.Router();

router.route("/").get(getReflections);
router.route("/:date").get(getReflectionByDate).put(saveReflection).delete(deleteReflection);

export default router;
