const express = require("express");
const itemModel = require("../models/item");

const router = express.Router();


//item
//userAgent		String
//type 			String
//count			Number
//price			Number
//id 			Number

//REST API
//GET		/api/shopping		get all shopping items
//POST		/api/shopping		add new shopping item
//delete	/api/shopping/:id	remove item with :id
//PUT		/api/shopping/:id	edit item with :id

router.get("/shopping",function(req,res) {
	itemModel.find({"user":req.session.user}).then(function(items) {
		return res.status(200).json(items);
	}).catch(function(err) {
		console.log(err);
		return res.status(500).json({"message":"Internal server error"})
	})
})

router.post("/shopping",function(req,res) {
	if(!req.body) {
		return res.status(400).json({"message":"Bad request"})
	}
	if(!req.body.type) {
		return res.status(400).json({"message":"Bad request"})
	}
	const item = new itemModel({
		type:req.body.type,
		count:req.body.count,
		price:req.body.price,
		user:req.session.user
	})
	item.save().then(function(item){
		return res.status(201).json(item);
	}).catch(function(err) {
		console.log(err);
		return res.status(500).json({"message":"Internal server error"})
	})
})

router.delete("/shopping/:id",function(req,res) {
	itemModel.deleteOne({"_id":req.params.id,"user":req.session.user}).then(function() {
		return res.status(200).json({"message":"Success"});
	}).catch(function(err) {
		console.log(err);
		return res.status(500).json({"message":"Internal server error"})
	})
})

router.put("/shopping/:id", function(req,res) {
	if(!req.body) {
		return res.status(400).json({"message":"Bad request"})
	}
	if(!req.body.type) {
		return res.status(400).json({"message":"Bad request"})
	}
	const item = {
		user:req.session.user,
		type:req.body.type,
		count:req.body.count,
		price:req.body.price
	}
	itemModel.replaceOne({"_id":req.params.id,"user":req.session.user},item).then(function() {
		return res.status(200).json({"message":"Success"})
	}).catch(function(err) {
		console.log(err);
		return res.status(500).json({"message":"Internal server error"})
	})
})

module.exports = router;