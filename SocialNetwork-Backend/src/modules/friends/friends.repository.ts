import { PrismaErrorCodes } from "@app-types/error-codes";
import { FriendsRepositoryContract } from "./types/friends.contracts";
import { PRISMA_CLIENT as Client } from "@config/client";
import {
	AppError,
	BadRequestError,
	ConflictError,
	InternalServerError,
	NotFoundError,
} from "@errors/app.errors";
import { PrismaClientKnownRequestError } from "../../generated/prisma/runtime/client";

function handleFriendError(error: unknown, resourceName: string): never {
	if (error instanceof AppError) {
		throw error;
	}

	if (error instanceof PrismaClientKnownRequestError) {
		switch (error.code) {
			case PrismaErrorCodes.NOT_EXIST:
				throw new NotFoundError(resourceName);
			case PrismaErrorCodes.UNIQUE:
				throw new ConflictError(resourceName);
			case PrismaErrorCodes.FOREIGN_KEY:
				throw new BadRequestError("Foreign key constraint Error.");
			default:
				throw new InternalServerError();
		}
	}

	throw new InternalServerError(
		error instanceof Error ? error.message : undefined,
	);
}

export const FriendsRepository: FriendsRepositoryContract = {
	async getRequestsByUserId(userId, skip, take) {
		try {
			const requests = await Client.friendShip.findMany({
				where: {
					toUserId: userId,
					status: "pending",
				},
				skip,
				take,
				include: {
					fromUser: {
						omit: {
							password: true,
						},
						include: {
							profile: true,
						},
					},
				},
			});
			return requests;
		} catch (error) {
			handleFriendError(error, "Friend requests");
		}
	},
	async getFriendsByUserId(userId, skip, take) {
		try {
			const friends = await Client.friendShip.findMany({
				where: {
					OR: [
						{ fromUserId: userId, status: "accepted" },
						{ toUserId: userId, status: "accepted" },
					],
				},
				skip,
				take,
				include: {
					fromUser: {
						omit: {
							password: true,
						},
						include: {
							profile: true,
						},
					},
					toUser: {
						omit: {
							password: true,
						},
						include: {
							profile: true,
						},
					},
				},
			});
			return friends;
		} catch (error) {
			handleFriendError(error, "Friends");
		}
	},
	async getRecs(excludeIds, skip, take) {
		try {
			const users = await Client.user.findMany({
				where: {
					id: {
						notIn: excludeIds,
					},
				},
				skip,
				take,
				omit: {
					password: true,
				},
				include: {
					profile: true,
				},
			});
			return users;
		} catch (error) {
			handleFriendError(error, "Friend recommendations");
		}
	},
	async getFriendByIds(data) {
		try {
			const friend = await Client.friendShip.findFirstOrThrow({
				where: {
					OR: [
						{
							fromUserId: data.fromUserId,
							toUserId: data.toUserId,
							status: "accepted",
						},
						{
							toUserId: data.fromUserId,
							fromUserId: data.toUserId,
							status: "accepted",
						},
					],
				},
			});
			return friend;
		} catch (error) {
			handleFriendError(
				error,
				`Friendship between users ${data.fromUserId} and ${data.toUserId}`,
			);
		}
	},
	async getFriendRequestByIds(data) {
		try {
			const request = await Client.friendShip.findFirstOrThrow({
				where: {
					OR: [
						{
							fromUserId: data.fromUserId,
							toUserId: data.toUserId,
							status: "pending",
						},
						{
							toUserId: data.fromUserId,
							fromUserId: data.toUserId,
							status: "pending",
						},
					],
				},
			});
			return request;
		} catch (error) {
			handleFriendError(
				error,
				`Friend request between users ${data.fromUserId} and ${data.toUserId}`,
			);
		}
	},
	async getShortFriendsByUserId(userId) {
		try {
			const friends = await Client.friendShip.findMany({
				where: {
					OR: [
						{ toUserId: userId, status: "accepted" },
						{ fromUserId: userId, status: "accepted" },
					],
				},
			});
			return friends;
		} catch (error) {
			handleFriendError(error, "Friends");
		}
	},
	async getShortRequestsByUserId(userId) {
		try {
			const request = await Client.friendShip.findMany({
				where: {
					OR: [
						{ toUserId: userId, status: "pending" },
						{ fromUserId: userId, status: "pending" },
					],
				},
			});
			return request;
		} catch (error) {
			handleFriendError(error, "Friend requests");
		}
	},
	async createFriendRequest(data) {
		try {
			const request = await Client.friendShip.create({
				data: {
					fromUserId: data.fromUserId,
					toUserId: data.toUserId,
					status: "pending",
					created_at: new Date(),
				},
			});
			return request;
		} catch (error) {
			handleFriendError(error, "Friend request");
		}
	},
	async updateFriendRequest(data, idRequest) {
		try {
			const friend = await Client.friendShip.update({
				where: { id: idRequest },
				data,
			});
			return friend;
		} catch (error) {
			handleFriendError(error, "Friend request with id " + idRequest);
		}
	},
	async deleteFriendRequest(id: number) {
		try {
			const request = await Client.friendShip.delete({
				where: { id },
			});
			return request;
		} catch (error) {
			handleFriendError(error, "Friend request with id " + id);
		}
	},
	async deleteFriendShip(id: number) {
		try {
			const friend = await Client.friendShip.delete({
				where: { id },
			});
			return friend;
		} catch (error) {
			handleFriendError(error, "Friendship with id " + id);
		}
	},
};
