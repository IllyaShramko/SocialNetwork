import { type Prisma } from "../../../generated/prisma";

export type Message = Prisma.MessageGetPayload<{
	include: {
		sender: {
			omit: {
				password: true;
			};
			include: {
				profile: true;
			};
		};
		messageImages: true;
		messageReaders: true;
	};
}>;

type MessageImage = Prisma.MessageImageGetPayload<{}>;

export type MessageCreateData = {
	text: string | null;
	mediaUrls?: string[];
	senderId: number;
	chatId: number;
};

export type SendMessageDto = {
	text?: string | null;
	mediaUrls?: string[];
	senderId: number;
	chatId: number;
};

export type SendMessagePayload =
	| {
			text?: string | null;
			chatId: number;
			commit: true;
	  }
	| {
			text?: string | null;
			messageImages?: MessageImage[];
			chatId: number;
			commit: false;
			messageId: number;
	  };

export type ReadMessagesResult = {
	readCount: number;
};

export interface CountUnreadMessagesPayload {
	unreadCount: number;
}

export type UpdateCountUnreadMessagesDTO = {
	chatId: number;
	userId: number;
};

export type UpdateCountUnreadMessagesCallback = (
	data: CountUnreadMessagesPayload,
) => void;
