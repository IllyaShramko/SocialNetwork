import { User } from "../types";

type MessageImage = {
	id: number;
	image: string;
	messageId: number;
};

type MessageReader = {
	id: number;
	userId: number;
	messageId: number;
};

type Message = {
	id: number;
	text: string | null;
	createdAt: string;
	senderId: number;
	chatId: number;
	sender: User;
	messageImages: MessageImage[];
	messageReaders: MessageReader[];
};
export interface UserStatus {
	userId: number;
	status: "online" | "offline";
}

export interface JoinChatPayload {
	chatId: number;
}
export interface LeaveChatPayload {
	chatId: number;
}
export type GetOnlineUsersAcknowlegment = (response: {
	userIds: number[];
}) => void;

export type SubscribeAndGetInitialStatusesAcknowlegment = (response: {
	statuses: UserStatus[];
}) => void;

export type JoinChatCallback = (
	response: { status: "ok" } | { status: "error"; message?: string },
) => void;

export type CountUnreadMessagesPayload = {
	unreadCount: number;
};

export interface ClientEvents {
	joinChat: (data: JoinChatPayload, ack?: JoinChatCallback) => void;
	leaveChat: (data: LeaveChatPayload) => void;
	sendMessage: (data: SendMessagePayload) => void;
	getCountUnreadMessages: () => void;
	getCountUnreadMessagesForDirects: () => void;
	getCountUnreadMessagesForGroups: () => void;
	getOnlineUsers: (
		userIds: number[],
		ack?: GetOnlineUsersAcknowlegment,
	) => void;
	subscribeAndGetInitialStatuses: (
		userIds: number[],
		ack?: SubscribeAndGetInitialStatusesAcknowlegment,
	) => void;
}
export type SendMessagePayload = {
	text?: string | null;
	mediaUrls?: string[];
	chatId: number;
};

export interface ServerEvents {
	newChatMessage: (data: Message) => void;
	updateCountUnreadMessages: (data: CountUnreadMessagesPayload) => void;
	updateCountUnreadMessagesForDirects: (
		data: CountUnreadMessagesPayload,
	) => void;
	updateCountUnreadMessagesForGroups: (
		data: CountUnreadMessagesPayload,
	) => void;
	userStatusUpdated: (status: UserStatus) => void;
}
