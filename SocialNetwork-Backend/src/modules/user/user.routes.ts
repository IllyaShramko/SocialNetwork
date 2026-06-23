import { Router } from "express";
import { UserController } from "./user.controller";
import { validateMiddleware, authMiddleware } from "../../middlewares";
import { loginSchema, regSchema, updateUserSchema } from "./user.schema";
import {
	processImageMiddleware,
	uploadMiddleware,
} from "@middlewares/upload.middleware";

export const UserRouter = Router();

UserRouter.post(
	"/login",
	validateMiddleware(loginSchema),
	UserController.login,
);

UserRouter.post(
	"/register",
	validateMiddleware(regSchema),
	UserController.register,
);

UserRouter.post("/generate-code", UserController.generateCode);

UserRouter.post("/validate-code", UserController.validateCode);

UserRouter.get("/me", authMiddleware, UserController.me);

UserRouter.get("/search", authMiddleware, UserController.searchUsers);

UserRouter.get("/:profileId", authMiddleware, UserController.getFullProfileById);

UserRouter.patch(
	"/me/avatar",
	authMiddleware,
	uploadMiddleware.single("avatar"),
	processImageMiddleware(400, 65, false, false, "profile_app/avatars"),
	UserController.updateAvatar,
);

UserRouter.patch(
	"/me/profile",
	authMiddleware,
	validateMiddleware(updateUserSchema),
	UserController.updateProfile,
);

UserRouter.patch("/me/password", authMiddleware, UserController.updatePassword);

UserRouter.patch(
	"/me/signature",
	authMiddleware,
	uploadMiddleware.single("signature"),
	processImageMiddleware(200, 50, false, false, "profile_app/signatures"),
	UserController.updateSignature,
);

UserRouter.post(
	"/me/password-reset-code",
	authMiddleware,
	UserController.sendVerificationPasswordResetCode,
);
