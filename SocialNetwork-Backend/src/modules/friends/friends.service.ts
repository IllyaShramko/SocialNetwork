import { FriendsRepository } from "./friends.repository";
import { FriendsServiceContract } from "./types/friends.contracts";
import { ChatService } from "../chats/chat.service";
import { AppError, InternalServerError } from "@errors/app.errors";

export const FriendsService: FriendsServiceContract = {
	async getRequestsByUserId(userId, skip, take) {
		const reqs = await FriendsRepository.getRequestsByUserId(
			userId,
			skip,
			take,
		);
		return reqs;
	},
	async getFriendsByUserId(userId, skip, take) {
		const friends = await FriendsRepository.getFriendsByUserId(
			userId,
			skip,
			take,
		);
		return friends;
	},
	async getRecs(userId, skip, take) {
		const friends =
			await FriendsRepository.getShortFriendsByUserId(userId);
		const reqs =
			await FriendsRepository.getShortRequestsByUserId(userId);
		const excludeIds = new Set<number>([userId]);
		friends.forEach(({ fromUserId, toUserId }) => {
			excludeIds.add(fromUserId);
			excludeIds.add(toUserId);
		});

		reqs.forEach(({ fromUserId, toUserId }) => {
			excludeIds.add(fromUserId);
			excludeIds.add(toUserId);
		});

		const recs = await FriendsRepository.getRecs(
			[...excludeIds],
			skip,
			take,
		);
		return recs;
	},
	async acceptRequest(userId, targetUserId) {
		const request = await FriendsRepository.getFriendRequestByIds({
			fromUserId: targetUserId,
			toUserId: userId,
		});
		const createdFriend = await FriendsRepository.updateFriendRequest(
			{
				status: "accepted",
			},
			request.id,
		);
		try {
			await ChatService.createChat(
				{ userIds: [userId, targetUserId] },
				userId,
			);
		} catch (error) {
			if (error instanceof AppError) {
				throw error;
			}
			throw new InternalServerError();
		}

		return createdFriend;
	},
	async sendRequest(userId, targetUserId) {
		const request = await FriendsRepository.createFriendRequest({
			fromUserId: userId,
			toUserId: targetUserId,
		});
		return request;
	},
	async declineRequest(userId, targetUserId) {
		const request = await FriendsRepository.getFriendRequestByIds({
			fromUserId: targetUserId,
			toUserId: userId,
		});
		const declinedRequest = await FriendsRepository.deleteFriendRequest(
			request.id,
		);
		return declinedRequest;
	},
	async deleteFriendShip(userId, targetUserId) {
		const friend = await FriendsRepository.getFriendByIds({
			fromUserId: targetUserId,
			toUserId: userId,
		});
		const deletedFriend = await FriendsRepository.deleteFriendShip(
			friend.id,
		);
		return deletedFriend;
	},
};
