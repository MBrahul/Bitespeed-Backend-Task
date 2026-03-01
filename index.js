import express from 'express';
import { config } from 'dotenv';
config();
import identifyRouter from './routes/identifyRoutes.js';

const app = express();
const PORT = process.env.PORT || 3000;


app.use(express.json());

app.use('/identify',identifyRouter);

app.use((req,res)=>{
    res.end("Route Not Found");
})


app.listen(PORT,()=>{
    console.log(`Server is listening on Port : ${PORT}`);
});

