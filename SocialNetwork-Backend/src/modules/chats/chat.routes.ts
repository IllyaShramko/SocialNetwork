import { Router } from "express";
import { ChatController } from "./chat.controller";
import {
	chatCreateSchema,
	chatUpdateSchema,
	getChatByUserIdsSchema,
} from "./chat.schema";
import {
	processImageMiddleware,
	uploadMiddleware,
} from "@middlewares/upload.middleware";
import {
	validateMiddleware,
	authMiddleware,
	paginationMiddleware,
} from "@middlewares/index";

export const ChatRouter = Router();

ChatRouter.post(
	"/",
	authMiddleware,
	uploadMiddleware.single("avatar"),
	validateMiddleware(chatCreateSchema),
	processImageMiddleware(400, 80, true, false, "chat_app/group_avatars"),
	ChatController.createChat,
);
ChatRouter.get(
	"/groups",
	authMiddleware,
	paginationMiddleware,
	ChatController.getUserGroupChats,
);
ChatRouter.get(
	"/direct",
	authMiddleware,
	paginationMiddleware,
	ChatController.getUserDirectChats,
);
ChatRouter.get("/groups/search", authMiddleware, ChatController.searchGroups);
ChatRouter.get("/:chatId", authMiddleware, ChatController.getChatById);

ChatRouter.get("/:chatId/media", authMiddleware, ChatController.getChatMedia);

ChatRouter.patch(
	"/:chatId",
	authMiddleware,
	uploadMiddleware.single("avatar"),
	validateMiddleware(chatUpdateSchema),
	processImageMiddleware(400, 80, true, false, "chat_app/group_avatars"),
	ChatController.updateChat,
);

ChatRouter.post(
	"/by-user-ids",
	authMiddleware,
	validateMiddleware(getChatByUserIdsSchema),
	ChatController.getChatByUserIds,
);
