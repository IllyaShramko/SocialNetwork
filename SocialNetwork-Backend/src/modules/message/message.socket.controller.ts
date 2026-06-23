import { MessageSocketControllerContract } from "./types/message.contracts";
import { MessageService } from "./message.service";
import { Message } from "./types/message.types";
import { UserRepository } from "../user/user.repository";

const CHAT_ROOM_PREFIX = "chat:";
const USER_ROOM_PREFIX = "user:";

export const MessageSocketController: MessageSocketControllerContract = {
	sendMessage: async function (ioServer, socket, data) {
		try {
			if (!data.commit) {
				console.log(data.messageImages);
				const userWithoutPassword = await UserRepository.findById(
					socket.data.userId,
				);
				const newMessage: Message = {
					id: data.messageId,
					text: data.text || null,
					chatId: data.chatId,
					createdAt: new Date(),
					messageImages: data.messageImages
						? data.messageImages.map((imgee) => {
								return { ...imgee, messageId: data.messageId };
							})
						: [],
					messageReaders: [],
					senderId: socket.data.userId,
					sender: userWithoutPassword,
				};
				this.newChatMessage(ioServer, socket, newMessage);
			} else {
				const newMessage = await MessageService.sendMessage({
					text: data.text || null,
					chatId: data.chatId,
					senderId: socket.data.userId,
				});
				this.newChatMessage(ioServer, socket, newMessage);
				await this.notifyUnreadCounters(
					ioServer,
					newMessage.chatId,
					socket.data.userId,
				);
			}
		} catch (error) {
			console.error(error);
		}
	},
	newChatMessage: async function (ioServer, socket, data) {
		const roomName = `${CHAT_ROOM_PREFIX}${data.chatId}`;
		const sockets = await ioServer.in(roomName).fetchSockets();
		console.log(
			`Отправка в комнату ${roomName}. Участников в комнате: ${sockets.length}`,
		);

		ioServer.to(roomName).emit("newChatMessage", data);
	},
	notifyNewMessage: async function (ioServer, socket, data) {
		const receiverId = (data as { receiverId?: number }).receiverId;
		if (receiverId === undefined) return;

		ioServer
			.to(USER_ROOM_PREFIX + receiverId)
			.emit("notifyNewMessage", data);
	},
	updateCountUnreadMessages: async function (ioServer, socket, data) {
		try {
			const payload = await MessageService.getCountUnreadMessages(
				socket.data.userId,
			);
			ioServer
				.to(USER_ROOM_PREFIX + socket.data.userId)
				.emit("updateCountUnreadMessages", payload);
		} catch (error) {
			console.error(error);
		}
	},
	updateCountUnreadMessagesForDirects: async function (
		ioServer,
		socket,
		data,
	) {
		try {
			const payload = await MessageService.getCountUnreadMessagesDirects(
				socket.data.userId,
			);
			ioServer
				.to(USER_ROOM_PREFIX + socket.data.userId)
				.emit("updateCountUnreadMessagesForDirects", payload);
		} catch (error) {
			console.error(error);
		}
	},
	updateCountUnreadMessagesForGroups: async function (
		ioServer,
		socket,
		data,
	) {
		try {
			const payload = await MessageService.getCountUnreadMessagesGroups(
				socket.data.userId,
			);
			ioServer
				.to(USER_ROOM_PREFIX + socket.data.userId)
				.emit("updateCountUnreadMessagesForGroups", payload);
		} catch (error) {
			console.error(error);
		}
	},
	emitUnreadCountersForUser: async function (ioServer, userId) {
		const [directsPayload, groupsPayload] = await Promise.all([
			MessageService.getCountUnreadMessagesDirects(userId),
			MessageService.getCountUnreadMessagesGroups(userId),
		]);

		ioServer
			.to(USER_ROOM_PREFIX + userId)
			.emit("updateCountUnreadMessagesForDirects", directsPayload);
		ioServer
			.to(USER_ROOM_PREFIX + userId)
			.emit("updateCountUnreadMessagesForGroups", groupsPayload);
		ioServer
			.to(USER_ROOM_PREFIX + userId)
			.emit("updateCountUnreadMessages", {
				unreadCount:
					directsPayload.unreadCount + groupsPayload.unreadCount,
			});
	},
	notifyUnreadCounters: async function (ioServer, chatId, excludeUserId) {
		try {
			const [participantsIds, socketsInRoom] = await Promise.all([
				MessageService.getParticipantsIdsByChatId(chatId),
				ioServer.in(CHAT_ROOM_PREFIX + chatId).fetchSockets(),
			]);

			const userIdsInRoom = new Set(
				socketsInRoom
					.map((socket) => socket.data.userId)
					.filter(
						(userId): userId is number =>
							typeof userId === "number",
					),
			);
			const usersToNotify = participantsIds.filter(
				(userId) =>
					userId !== excludeUserId && !userIdsInRoom.has(userId),
			);

			await Promise.all(
				usersToNotify.map((userId) =>
					this.emitUnreadCountersForUser(ioServer, userId),
				),
			);
		} catch (error) {
			console.error(error);
		}
	},
	registerHandlers: function (socket, ioServer) {
		socket.on("sendMessage", (data) => {
			this.sendMessage(ioServer, socket, data);
		});
		socket.on("getCountUnreadMessages", () => {
			this.updateCountUnreadMessages(ioServer, socket);
		});
		socket.on("getCountUnreadMessagesForDirects", () => {
			this.updateCountUnreadMessagesForDirects(ioServer, socket);
		});
		socket.on("getCountUnreadMessagesForGroups", () => {
			this.updateCountUnreadMessagesForGroups(ioServer, socket);
		});
	},
};
