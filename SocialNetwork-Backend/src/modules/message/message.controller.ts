import { BadRequestError } from "@errors/app.errors";
import { MessageService } from "./message.service";
import type { MessageControllerContract } from "./types/message.contracts";
import type { ServerSocket } from "../../socket/socket.types";
import { MessageSocketController } from "./message.socket.controller";

function parsePositiveInteger(value: string | undefined, fieldName: string) {
	if (value === undefined || value.trim() === "") {
		throw new BadRequestError(`${fieldName} is required`);
	}

	const parsedValue = Number(value);

	if (!Number.isInteger(parsedValue) || parsedValue <= 0) {
		throw new BadRequestError(`${fieldName} must be positive integer`);
	}

	return parsedValue;
}

export const MessageController: MessageControllerContract = {
	async getAllByChatId(req, res, next) {
		try {
			const chatId = parsePositiveInteger(req.params.chatId, "chatId");
			const messages = await MessageService.getAllByChatId(
				chatId,
				res.locals.userId,
				{ skip: res.locals.skip, take: res.locals.take },
			);

			res.status(200).json(messages);
		} catch (error) {
			next(error);
		}
	},
	async sendImages(req, res, next) {
		try {
			const chatId = parsePositiveInteger(req.params.chatId, "chatId");
			const files = req.files as Express.Multer.File[];
			const text =
				typeof req.body.text === "string" ? req.body.text : undefined;

			const message = await MessageService.sendMessage({
				chatId,
				senderId: res.locals.userId,
				text,
				mediaUrls: files.map((file) => file.filename),
			});

			const ioServer = req.app.get("ioServer") as
				| ServerSocket
				| undefined;
			ioServer
				?.to("chat:" + message.chatId)
				.emit("newChatMessage", message);
			if (ioServer) {
				await MessageSocketController.notifyUnreadCounters(
					ioServer,
					message.chatId,
					res.locals.userId,
				);
			}

			res.status(201).json(message);
		} catch (error) {
			next(error);
		}
	},
	async readChatMessages(req, res, next) {
		try {
			const chatId = parsePositiveInteger(req.params.chatId, "chatId");
			const result = await MessageService.readChatMessages(
				chatId,
				res.locals.userId,
			);
			const ioServer = req.app.get("ioServer") as
				| ServerSocket
				| undefined;
			if (ioServer) {
				await MessageSocketController.emitUnreadCountersForUser(
					ioServer,
					res.locals.userId,
				);
			}

			res.status(200).json(result);
		} catch (error) {
			next(error);
		}
	},
};
