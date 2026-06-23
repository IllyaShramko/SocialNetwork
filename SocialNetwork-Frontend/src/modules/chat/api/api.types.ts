import { User } from "@shared/api/types";
import { ImagePickerAsset } from "expo-image-picker";

export type Chat = {
	id: number;
	name: string | null;
	isGroup: boolean;
	avatar: string;
	adminId: number | null;
};

type ChatUser = {
	id: number;
	userId: number;
	chatId: number;
	user: User;
};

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

export type Message = {
	id: number;
	text: string | null;
	createdAt: string;
	senderId: number;
	chatId: number;
	sender: User;
	messageImages: MessageImage[];
	messageReaders: MessageReader[];
};

export type DirectPreviewChat = Chat & {
	participant: ChatUser;
	unreadCount: number;
	messages: Message[];
	isGroup: false;
};

export type GroupPreviewChat = Chat & {
	unreadCount: number;
	messages: Message[];
	isGroup: true;
};

export type ChatWithUsers = Chat & {
	users: ChatUser[];
};

export type CreateGroupPayload = {
	name: string;
	userIds: number[];
	avatar?: string;
};

export type UpdateGroupPayload = {
	id: number;
	name?: string;
	avatar?: string;
	userIds: number[];
};

export type SendMessageImagesPayload = {
	chatId: number;
	images: ImagePickerAsset[];
	text?: string;
};

export type ReadMessagesResult = {
	readCount: number;
};
