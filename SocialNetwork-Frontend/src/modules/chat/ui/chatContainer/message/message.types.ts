import type { Message as ChatMessage } from "@modules/chat/api";

export type MessageProps = {
	message: ChatMessage;
	isMine: boolean;
	time: string;
};
