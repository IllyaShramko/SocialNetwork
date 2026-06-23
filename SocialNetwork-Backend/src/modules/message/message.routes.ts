import { authMiddleware } from "@middlewares/auth.middleware";
import { paginationMiddleware } from "@middlewares/pagination.middleware";
import {
	processImageMiddleware,
	uploadMiddleware,
} from "@middlewares/upload.middleware";
import { Router } from "express";
import { MessageController } from "./message.controller";

export const MessageRouter = Router();

MessageRouter.get(
	"/:chatId",
	authMiddleware,
	paginationMiddleware,
	MessageController.getAllByChatId,
);

MessageRouter.post(
	"/:chatId/read",
	authMiddleware,
	MessageController.readChatMessages,
);

MessageRouter.post(
	"/:chatId/images",
	authMiddleware,
	uploadMiddleware.array("images", 7),
	processImageMiddleware(500, 75, false, true, "chat_app/message_images"),
	MessageController.sendImages,
);
