import { ChatRepository } from "./chat.repository";
import type { ChatServiceContract } from "./types/chat.contracts";
import {
	BadRequestError,
	ForbiddenError,
	NotFoundError,
} from "@errors/app.errors";
import { ChatUpdateData } from "./types/chat.types";

const DEFAULT_CHAT_AVATAR = "default-avatar.jpg";

export const ChatService: ChatServiceContract = {
	async createChat(data, userId) {
		const targetUserIds = [...new Set(data.userIds)].filter(
			(targetUserId) => targetUserId !== userId,
		);

		if (targetUserIds.length === 0) {
			throw new BadRequestError("userIds must contain other user ids");
		}

		const users = await ChatRepository.getUsersByIds(targetUserIds);

		if (users.length !== targetUserIds.length) {
			throw new NotFoundError("Users");
		}

		if (targetUserIds.length === 1) {
			const targetUserId = targetUserIds[0]!;
			const existingChat = await ChatRepository.findPersonalChat(
				userId,
				targetUserId,
			);

			if (existingChat) {
				return existingChat;
			}

			return ChatRepository.createChat({
				name: null,
				isGroup: false,
				avatar: DEFAULT_CHAT_AVATAR,
				adminId: null,
				userIds: [userId, targetUserId],
			});
		}

		const name = data.name?.trim();

		if (!name) {
			throw new BadRequestError("name is required for group chat");
		}

		return ChatRepository.createChat({
			name,
			isGroup: true,
			avatar: data.avatar || DEFAULT_CHAT_AVATAR,
			adminId: userId,
			userIds: [userId, ...targetUserIds],
		});
	},
	async getUserGroupChats(userId, pagination) {
		return await ChatRepository.getUserGroupChats(userId, pagination);
	},
	async searchGroups(query, userId) {
		return ChatRepository.searchGroups(query.trim(), userId);
	},
	async getUserDirectChats(userId, pagination) {
		const chats = await ChatRepository.getUserDirectChats(
			userId,
			pagination,
		);

		return chats.map((chat) => {
			const participant = chat.users.find(
				(user) => user.userId !== userId,
			)!;

			return {
				...chat,
				participant,
			};
		});
	},
	async getChatById(chatId, userId) {
		return await ChatRepository.getChatById(chatId, userId);
	},
	async getChatMedia(chatId, userId) {
		return await ChatRepository.getChatMedia(chatId, userId);
	},
	async isChatParticipant(chatId, userId) {
		try {
			await ChatRepository.getChatById(chatId, userId);
			return true;
		} catch (error) {
			return false;
		}
	},
	async getChatByUserIds(userId1, userId2) {
		const chat = await ChatRepository.findPersonalChat(userId1, userId2);

		if (!chat) {
			throw new NotFoundError("Chat between users");
		}

		return chat;
	},
	async updateChat(chatId, data, userId) {
		const chat = await ChatRepository.getChatById(chatId, userId);

		if (!chat.isGroup) {
			throw new BadRequestError("Only group chats can be updated");
		}

		if (chat.adminId !== userId) {
			throw new ForbiddenError("chat");
		}

		const updateData: ChatUpdateData = {};

		if (data.name !== undefined) {
			const name = data.name.trim();

			if (!name) {
				throw new BadRequestError("name cannot be empty");
			}

			updateData.name = name;
		}

		if (data.avatar !== undefined) {
			updateData.avatar = data.avatar;
		}

		if (data.userIds !== undefined) {
			const targetUserIds = [...new Set(data.userIds)].filter(
				(targetUserId) => targetUserId !== userId,
			);

			if (targetUserIds.length === 0) {
				throw new BadRequestError("userIds must contain other user ids");
			}

			const users = await ChatRepository.getUsersByIds(targetUserIds);

			if (users.length !== targetUserIds.length) {
				throw new NotFoundError("Users");
			}

			updateData.userIds = targetUserIds;
		}

		return ChatRepository.updateChat(chatId, updateData, userId);
	},
};
