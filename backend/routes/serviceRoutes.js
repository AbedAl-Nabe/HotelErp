const express = require("express");
const {
  addService,
  viewServices,
  editService,
  removeService,
} = require("../controllers/serviceController");
const authMiddleware = require("../middlewares/authMiddleware");

const router = express.Router();

router.post("/create", authMiddleware, addService);
router.get("/get", authMiddleware, viewServices);
router.put("/update/:id", authMiddleware, editService);
router.delete("/delete/:id", authMiddleware, removeService);

module.exports = router;
