import express from "express";
import { createInterview } from "../controllers/interviewController.js";
import upload from "../middleware/uploadMiddleware.js";
import {protect} from "../middleware/authMiddleware.js"


const router = express.Router();

router.post('/',protect , upload.single('resume'), createInterview);

export default router;