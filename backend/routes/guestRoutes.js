const express = require("express");
const { addGuest, viewGuests, editGuest, removeGuest } = require("../controllers/guestController");
const authMiddleware = require("../middlewares/authMiddleware");

const router = express.Router();

router.post("/create", authMiddleware, addGuest);          
router.get("/get", authMiddleware, viewGuests);            
router.put("/update/:id", authMiddleware, editGuest);      
router.delete("/delete/:id", authMiddleware, removeGuest); 

module.exports = router;
