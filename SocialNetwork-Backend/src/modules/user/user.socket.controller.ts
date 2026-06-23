import { UserSocketControllerContract } from "./types/user.contracts";
import { UserStatus } from "./types/user.types";

const USER_ROOM_PREFIX = "user:";

export const UserSocketController: UserSocketControllerContract = {
	getOnlineUsers: function (ioServer, socket, userIds, ack) {
		const onlineUserIds: number[] = [];
		for (const userId of userIds) {
			if (this.isUserOnline(ioServer, userId)) {
				onlineUserIds.push(userId);
			}
		}
		if (typeof ack === "function") {
			ack({ userIds: onlineUserIds });
		}
	},
	isUserOnline: function (ioServer, id) {
		return ioServer.sockets.adapter.rooms.has(`${USER_ROOM_PREFIX}${id}`);
	},
	registerHandlers: function (socket, ioServer) {
		console.log(
			"User joined the room: ",
			`${USER_ROOM_PREFIX}${socket.data.userId}`,
		);
		socket.join(`${USER_ROOM_PREFIX}${socket.data.userId}`);
		this.notifySubscribers(ioServer, socket.data.userId, "online");
		socket.on("getOnlineUsers", (userIds, ack) => {
			this.getOnlineUsers(ioServer, socket, userIds, ack);
		});
		socket.on("subscribeAndGetInitialStatuses", (userIds, ack) => {
			this.subscribeAndGetInitialStatuses(ioServer, socket, userIds, ack);
		});
		socket.on("disconnect", () => {
			socket.leave(`${USER_ROOM_PREFIX}${socket.data.userId}`);
			this.notifySubscribers(ioServer, socket.data.userId, "offline");
			console.log(
				"User left the room: ",
				`${USER_ROOM_PREFIX}${socket.data.userId}`,
			);
		});
	},
	subscriptions: new Map(),
	subscribeAndGetInitialStatuses: function (ioServer, socket, userIds, ack) {
		const statuses: UserStatus[] = [];
		for (const userId of userIds) {
			const existingSub = this.subscriptions.get(userId);
			if (existingSub) {
				existingSub.add(socket.data.userId);
			} else {
				this.subscriptions.set(userId, new Set([socket.data.userId]));
			}

			if (this.isUserOnline(ioServer, userId)) {
				statuses.push({ userId, status: "online" });
			} else {
				statuses.push({ userId, status: "offline" });
			}
		}
		if (typeof ack === "function") {
			ack({ statuses });
		}
	},
	notifySubscribers: function (ioServer, userId, newStatus) {
		const subscribers = this.subscriptions.get(userId);
		if (!subscribers) return;
		for (const subscriberId of subscribers) {
			ioServer
				.to(`${USER_ROOM_PREFIX}${subscriberId}`)
				.emit("userStatusUpdated", {
					userId,
					status: newStatus,
				});
		}
	},
};
