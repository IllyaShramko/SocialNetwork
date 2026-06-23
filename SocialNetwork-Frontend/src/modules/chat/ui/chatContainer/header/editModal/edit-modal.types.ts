import type { ChatWithUsers } from "@modules/chat/api/api.types";

export type EditModalProps = {
	visible: boolean;
	chat: ChatWithUsers;
	onClose: () => void;
	onSaved?: () => unknown | Promise<unknown>;
};
