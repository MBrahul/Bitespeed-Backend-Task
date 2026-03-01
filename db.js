import mysql from 'mysql2/promise';
import { config } from 'dotenv';
config();

const url = process.env.DATABASE_URL;

// console.log(url);

const connection = mysql.createConnection(url.toString()).then((data)=>{
    console.log("Mysql connection established");
    data.execute("SELECT 1+2 AS THREE").then((data)=>{
        console.log(data);
    })
}).catch((error)=>{
    console.log("Failed MySql connections");
})

export default connection;
