const express = require("express");
const router = express.Router();
const upload = require('../config/multer');

const userController = require("../controllers/userController");
const { isLoggedIn, isAdmin } = require("../middlewares/auth");

// Rutas de gestión de usuarios (solo admin)
router.get("/", isAdmin, userController.listUsers);
router.get("/create", isAdmin, userController.createForm);
router.post("/create", isAdmin, userController.createUser);
router.get("/:id/edit", isAdmin, userController.editForm);
router.post("/:id/edit", isAdmin, userController.updateUser);
router.post("/delete/:id", isAdmin, userController.deleteUser);
router.post("/:id/toggle-admin", isAdmin, userController.toggleAdmin);

module.exports = router;
