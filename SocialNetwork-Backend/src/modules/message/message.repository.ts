import { PRISMA_CLIENT as Client } from "@config/client";
import {
	AppError,
	InternalServerError,
	NotFoundError,
} from "@errors/app.errors";
import { PrismaClientKnownRequestError } from "../../generated/prisma/runtime/client";
import { PrismaErrorCodes } from "@app-types/error-codes";
import type { MessageRepositoryContract } from "./types/message.contracts";
import type { Prisma } from "../../generated/prisma";

const userWithProfile = {
	omit: {
		password: true,
	},
	include: {
		profile: true,
	},
} as const;

const messageDetails = {
	sender: userWithProfile,
	messageImages: true,
	messageReaders: true,
} as const;

function handleMessageError(error: unknown, resourceName: string): never {
	if (error instanceof AppError) {
		throw error;
	}

	if (
		error instanceof PrismaClientKnownRequestError &&
		error.code === PrismaErrorCodes.NOT_EXIST
	) {
		throw new NotFoundError(resourceName);
	}

	throw new InternalServerError(
		error instanceof Error ? error.message : undefined,
	);
}

async function ensureChatMember(chatId: number, userId: number) {
	await Client.chat.findFirstOrThrow({
		where: {
			id: chatId,
			users: {
				some: {
					userId,
				},
			},
		},
		select: {
			id: true,
		},
	});
}

export const MessageRepository: MessageRepositoryContract = {
	async create(data) {
		try {
			await ensureChatMember(data.chatId, data.senderId);

			const messageData: Prisma.MessageCreateInput = {
				text: data.text,
				createdAt: new Date(),
				chat: {
					connect: { id: data.chatId },
				},
				sender: {
					connect: { id: data.senderId },
				},
				...(data.mediaUrls && data.mediaUrls.length > 0
					? {
							messageImages: {
								createMany: {
									data: data.mediaUrls.map((url) => ({
										image: url,
									})),
								},
							},
						}
					: {}),
			};

			const message = await Client.message.create({
				data: messageData,
				include: messageDetails,
			});

			return message;
		} catch (error) {
			handleMessageError(error, "Message");
		}
	},
	async getAllByChatId(chatId, userId, pagination) {
		try {
			await ensureChatMember(chatId, userId);

			const [messages, totalMessages] = await Client.$transaction([
				Client.message.findMany({
					where: {
						chatId,
					},
					skip: pagination.skip,
					take: pagination.take,
					orderBy: {
						createdAt: "desc",
					},
					include: messageDetails,
				}),
				Client.message.count({
					where: {
						chatId,
					},
				}),
			]);

			return {
				data: messages.reverse(),
				meta: {
					page: Math.floor(pagination.skip / pagination.take) + 1,
					take: pagination.take,
					totalPages: Math.ceil(totalMessages / pagination.take),
				},
			};
		} catch (error) {
			handleMessageError(error, "Messages");
		}
	},
	async markIncomingAsRead(chatId, userId) {
		try {
			await ensureChatMember(chatId, userId);

			const unreadMessages = await Client.message.findMany({
				where: {
					chatId,
					senderId: {
						not: userId,
					},
					messageReaders: {
						none: {
							userId,
						},
					},
				},
				select: {
					id: true,
				},
			});

			if (unreadMessages.length === 0) {
				return { readCount: 0 };
			}

			const result = await Client.messageReader.createMany({
				data: unreadMessages.map((message) => ({
					message_id: message.id,
					userId,
				})),
				skipDuplicates: true,
			});

			return { readCount: result.count };
		} catch (error) {
			handleMessageError(error, "Messages");
		}
	},
	async getCountUnreadMessages(data) {
		try {
			const unreadCount = await Client.message.count({
				where: {
					senderId: {
						not: data.userId,
					},
					chat: {
						isGroup: data.isGroup,
						users: {
							some: {
								userId: data.userId,
							},
						},
					},
					messageReaders: {
						none: {
							userId: data.userId,
						},
					},
				},
			});
			return unreadCount;
		} catch (error) {
			handleMessageError(error, "Messages");
		}
	},
	async getParticipantsIdsByChatId(chatId) {
		try {
			const chat = await Client.chat.findFirstOrThrow({
				where: {
					id: chatId,
				},
				select: {
					users: {
						select: {
							userId: true,
						},
					},
				},
			});

			return chat.users.map((chatUser) => chatUser.userId);
		} catch (error) {
			handleMessageError(error, "Chat participants");
		}
	},
};
