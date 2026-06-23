import type { ChatWithUsers } from "@modules/chat/api/api.types";

export type HeaderProps = {
	chat: ChatWithUsers;
	currentUserId?: number;
	onlineUserIds: Set<number>;
	onBack: () => void;
	onRefetchChat?: () => unknown | Promise<unknown>;
};
