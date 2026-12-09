const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const crypto = require("crypto");
const userModel = require("./models/user");
const sessionModel = require("./models/session");
const shoppingRoute = require("./routes/shoppingroute");

const app = express();

app.use(express.json());

//DATABASE CONNECTION

mongoose.connect("mongodb://localhost/rtcshopping").then(
	() => console.log("Connected to mongodb"),
	(err) => console.log("Failed to connect to mongodb. Reason",err)
)

//HELPER FUNCTIONS AND CONSTANTS

const ttl_diff = 3600000;

const createToken = () => {
	const token = crypto.randomBytes(64);
	return token.toString("hex");
}

mongoose.set("toJSON",{"virtuals":true})


const isUserLogged = (req,res,next) => {
	if(!req.headers.token) {
		return res.status(403).json({"message":"Forbidden"});
	}
	sessionModel.findOne({"token":req.headers.token}).then(function(session) {
		if(!session) {
			return res.status(403).json({"message":"Forbidden"});	
		}
		const now = Date.now();
		if(session.ttl < now) {
			sessionModel.deleteOne({"_id":session._id}).then(function() {
				return res.status(403).json({"message":"Forbidden"})
			}).catch(function(err) {
				console.log(err);
				return res.status(403).json({"message":"Forbidden"})
			})
		} else {
			session.ttl = now+ttl_diff;
			req.session = {}
			req.session.user = session.user;
			session.save().then(function(){
				return next();
			}).catch(function(err) {
				console.log(err);
				return next();
			})
		}
	}).catch(function(err) {
		console.log(err);
		return res.status(403).json({"message":"Forbidden"})
	})
}

//LOGIN API

app.post("/register",function(req,res) {
	if(!req.body) {
		return res.status(400).json({"message":"Bad Request"})
	}
	if(!req.body.username || !req.body.password) {
		return res.status(400).json({"message":"Bad Request"})
	}
	if(req.body.username.length < 4 || req.body.password.length < 8) {
		return res.status(400).json({"message":"Bad Request"})
	}
	bcrypt.hash(req.body.password,14,function(err,hash) {
		if(err)  {
			console.log("Failed to hash password. Reason",err);
			return res.status(500).json({"message":"Internal server error"})
		}
		const user = new userModel({
			"username":req.body.username,
			"password":hash
		})	
		user.save().then(function() {
			return res.status(200).json({"message":"Register Success"})
		}).catch(function(err) {
			if(err.code === 11000) {
				return res.status(409).json({"message":"Username already in use"})
			}
			console.log(err);
			return res.status(500).json({"message":"Internal server error"})
		});
	})
})

app.post("/login",function(req,res) {
	if(!req.body) {
		return res.status(400).json({"message":"Bad Request"})
	}
	if(!req.body.username || !req.body.password) {
		return res.status(400).json({"message":"Bad Request"})
	}
	if(req.body.username.length < 4 || req.body.password.length < 8) {
		return res.status(400).json({"message":"Bad Request"})
	}
	userModel.findOne({"username":req.body.username}).then(function(user) {
		if(!user) {
			return res.status(401).json({"message":"Unauthorized"})
		}
		bcrypt.compare(req.body.password,user.password,function(err,success) {
			if(err) {
				console.log(err);
				return res.status(500).json({"message":"Internal server error"})
			}
			if(!success) {
				return res.status(401).json({"message":"Unauthorized"})
			}
			const token = createToken();
			const now = Date.now();
			const session = new sessionModel({
				user:req.body.username,
				ttl:now+ttl_diff,
				token:token
			})
			session.save().then(function(session) {
				return res.status(200).json({"token":token})
			}).catch(function(err) {
				console.log(err);
				return res.status(500).json({"message":"Internal server error"})
			})
		})
	}).catch(function(err) {
		console.log(err);
		return res.status(500).json({"message":"Internal server error"})
	})
})

app.post("/logout", function(req,res) {
	if(!req.headers.token)	{
		return res.status(404).json({"message":"Not found"})
	}
	sessionModel.deleteOne({"token":req.headers.token}).then(function() {
		return res.status(200).json({"message":"Logged out"})
	}).catch(function(err) {
		console.log(err);
		return res.status(500).json({"message":"Internal server error"})
	})
	
})

app.use("/api",isUserLogged,shoppingRoute);

app.listen(3000);

console.log("Running in port 3000");