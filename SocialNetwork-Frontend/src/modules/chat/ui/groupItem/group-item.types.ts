import { DirectPreviewChat, GroupPreviewChat } from "../../api/api.types";

export interface GroupItemProps {
	chat: DirectPreviewChat | GroupPreviewChat;
	isActive?: (userId: number) => boolean; 
}
