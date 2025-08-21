const express = require("express");
const { addCharge, viewCharges, editCharge, removeCharge } = require("../controllers/chargesController");
const authMiddleware = require("../middlewares/authMiddleware");

const router = express.Router();

router.post("/create", authMiddleware, addCharge);          
router.get("/get", authMiddleware, viewCharges);            
router.put("/update/:id", authMiddleware, editCharge);      
router.delete("/delete/:id", authMiddleware, removeCharge);

module.exports = router;
