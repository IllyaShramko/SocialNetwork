import type { Profile, User } from "@shared/api/types";
export type { Profile };

export type FriendRequest = {
	id: number;
	fromUser: User;
	fromUserId: number;
	toUserId: number;
	createdAt: Date;
};

export type ShortFriendShip = {
	id: number;
	status: "pending" | "accepted";
	fromUserId: number;
	toUserId: number;
	createdAt: Date;
};
