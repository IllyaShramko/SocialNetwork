import { User } from "@shared/api/types";

export type UserSelectProps = {
	users: User[];
	selectedIds: number[];
	onToggleUser: (userId: number) => void;
	searchValue: string;
};

export type UserSelectSection = {
	title: string;
	data: User[];
};
