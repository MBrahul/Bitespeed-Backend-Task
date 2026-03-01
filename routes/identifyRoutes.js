import express from 'express';
import { handleIdentify } from '../controllers/identify.js';
import {checkInputConstraints} from '../middlewares/inputConstraints.js';

const router = express.Router();

router.post("/",checkInputConstraints,handleIdentify);


export default router;
