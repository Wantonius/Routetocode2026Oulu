const express = require("express");
const mongoose = require("mongoose");

const app = express();

const mongo_url = process.env.MONGODB_URL;
const mongo_user = process.env.MONGODB_USER;
const mongo_pw = process.env.MONGODB_PASSWORD;

const url = "mongodb+srv://"+mongo_user+":"+mongo_pw+"@"+mongo_url+"/rfctest";

console.log(url);

mongoose.connect(url).then(
	() => console.log("Connected to Mongodb"),
	(err) => console.log("Failed to connect to mongodb. Reason",err)
)

app.listen(3000);

 console.log("Running in port 3000");