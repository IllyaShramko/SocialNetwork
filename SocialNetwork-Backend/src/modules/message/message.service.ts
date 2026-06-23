import { BadRequestError } from "@errors/app.errors";
import { MessageRepository } from "./message.repository";
import type { MessageServiceContract } from "./types/message.contracts";

export const MessageService: MessageServiceContract = {
	async getAllByChatId(chatId, userId, pagination) {
		return MessageRepository.getAllByChatId(chatId, userId, pagination);
	},
	async readChatMessages(chatId, userId) {
		return MessageRepository.markIncomingAsRead(chatId, userId);
	},
	async getParticipantsIdsByChatId(chatId) {
		return MessageRepository.getParticipantsIdsByChatId(chatId);
	},
	async sendMessage(dto) {
		const text = dto.text?.trim() || null;
		const mediaUrls = dto.mediaUrls;

		if ((!mediaUrls || mediaUrls.length === 0) && !text) {
			throw new BadRequestError("text or images are required");
		}

		if (mediaUrls && mediaUrls.length > 7) {
			throw new BadRequestError("Maximum 7 images are allowed");
		}

		return MessageRepository.create({
			text,
			mediaUrls: mediaUrls || [],
			chatId: dto.chatId,
			senderId: dto.senderId,
		});
	},
	async getCountUnreadMessages(userId) {
		const [directsCount, groupsCount] = await Promise.all([
			MessageRepository.getCountUnreadMessages({
				userId,
				isGroup: false,
			}),
			MessageRepository.getCountUnreadMessages({ userId, isGroup: true }),
		]);
		return { unreadCount: directsCount + groupsCount };
	},
	async getCountUnreadMessagesDirects(userId) {
		const directsCount = await MessageRepository.getCountUnreadMessages({
			userId,
			isGroup: false,
		});
		return { unreadCount: directsCount };
	},
	async getCountUnreadMessagesGroups(userId) {
		const groupsCount = await MessageRepository.getCountUnreadMessages({
			userId,
			isGroup: true,
		});
		return { unreadCount: groupsCount };
	},
};
