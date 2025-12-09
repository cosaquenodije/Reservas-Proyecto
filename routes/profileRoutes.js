const express = require("express");
const router = express.Router();
const upload = require('../config/multer');

const userController = require("../controllers/userController");
const { isLoggedIn } = require("../middlewares/auth");

// Rutas de perfil (usuario logueado)
router.get("/", isLoggedIn, userController.profileView);
router.post("/update", isLoggedIn, upload.single('profilePhoto'), userController.updateProfile);
router.post("/delete-photo", isLoggedIn, userController.deleteProfilePhoto);

module.exports = router;
