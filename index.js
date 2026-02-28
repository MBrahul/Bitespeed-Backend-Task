import express from 'express';
import {configDotenv} from 'dotenv';
import identifyRouter from './routes/identifyRoutes.js';

configDotenv();

const app = express();
const PORT = process.env.PORT || 5500;


app.use('/identify',identifyRouter);

app.use((req,res)=>{
    res.end("Route not found");
})

app.listen(PORT,()=>{
    console.log(`Server is listening on Port : ${PORT}`);
});

