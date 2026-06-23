import { PRISMA_CLIENT as Client } from "@config/client";
import { PostRepositoryContract } from "./types/post.contracts";
import { Prisma } from "../../generated/prisma";
import { PrismaErrorCodes } from "@app-types/error-codes";
import {
	BadRequestError,
	ConflictError,
	InternalServerError,
	NotFoundError,
} from "@errors/app.errors";

export const PostRepository: PostRepositoryContract = {
	async getAllPosts(skip, take, userId) {
		const posts = await Client.post.findMany({
			where:
				userId !== undefined
					? {
							authorId: userId,
						}
					: {},
			skip,
			take,
			include: {
				images: true,
				links: true,
				tags: {
					include: {
						tag: true,
					},
				},
				author: {
					omit: {
						password: true,
					},
					include: {
						profile: {
							select: {
								pseudonym: true,
								signature: true,
								avatar: true,
								is_image_signature: true,
								is_text_signature: true,
							},
						},
					},
				},
				likes: true,
				hearts: true,
				views: true,
			},
			orderBy: {
				id: "desc",
			},
		});
		return posts;
	},
	async getAllTags() {
		const tags = await Client.tag.findMany();
		return tags;
	},
	async getUserPosts(userId, skip, take) {
		const posts = await Client.post.findMany({
			where: {
				authorId: userId,
			},
			skip,
			take,
			include: {
				images: true,
				links: true,
				tags: {
					include: {
						tag: true,
					},
				},
				author: {
					omit: {
						password: true,
					},
					include: {
						profile: {
							select: {
								pseudonym: true,
								signature: true,
								avatar: true,
								is_image_signature: true,
								is_text_signature: true,
							},
						},
					},
				},
				likes: true,
				hearts: true,
				views: true,
			},
			orderBy: {
				id: "desc",
			},
		});
		return posts;
	},
	async createPost(data, images, tagIds, links) {
		try {
			const post = await Client.post.create({
				data: {
					title: data.title,
					topic: data.topic,
					content: data.content,
					authorId: data.authorId,
					tags: {
						create: tagIds.map((id) => ({
							tag: { connect: { id } },
						})),
					},
					links: {
						create: links.map((url) => ({
							url,
						})),
					},
					images: {
						create: images.map((image) => ({
							originalImage: image.originalImage,
							compressedImage: image.compressedImage,
						})),
					},
					createdAt: new Date(),
				},
				include: {
					tags: {
						include: {
							tag: true,
						},
					},
					links: true,
					images: true,
					author: {
						omit: {
							password: true,
						},
						include: {
							profile: {
								select: {
									pseudonym: true,
									signature: true,
									avatar: true,
									is_image_signature: true,
									is_text_signature: true,
								},
							},
						},
					},
					likes: true,
					hearts: true,
					views: true,
				},
			});
			return post;
		} catch (error) {
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				switch (error.code) {
					case PrismaErrorCodes.UNIQUE:
						throw new ConflictError("this post");
					case PrismaErrorCodes.NOT_EXIST:
						throw new NotFoundError(`Tags with ids [${tagIds}]`);
					case PrismaErrorCodes.FOREIGN_KEY:
						throw new BadRequestError(
							"Foreign key constraint Error.",
						);
					default:
						throw new InternalServerError();
				}
			}
			throw new InternalServerError();
		}
	},
	async findLikeByPostAndUserId(postId, userId) {
		const like = await Client.postLike.findUnique({
			where: {
				"userId_postId": {
					postId,
					userId,
				},
			},
		});
		return like;
	},
	async findHeartByPostAndUserId(postId, userId) {
		const heart = await Client.postHeart.findUnique({
			where: {
				"userId_postId": {
					postId,
					userId,
				},
			},
		});
		return heart;
	},
	async createPostLike(postId, userId) {
		try {
			await Client.postLike.create({
				data: {
					postId,
					userId,
				},
			});
		} catch (error) {
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				switch (error.code) {
					case PrismaErrorCodes.UNIQUE:
						throw new ConflictError("Like already exists");
					case PrismaErrorCodes.FOREIGN_KEY:
						throw new BadRequestError(
							"Foreign key constraint Error.",
						);
					default:
						throw new InternalServerError();
				}
			}
			throw new InternalServerError();
		}
	},
	async deletePostLike(postId, userId) {
		try {
			await Client.postLike.delete({
				where: {
					"userId_postId": {
						postId,
						userId,
					},
				},
			});
		} catch (error) {
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === PrismaErrorCodes.NOT_EXIST) {
					throw new NotFoundError("Like not found");
				}
			}
			throw new InternalServerError();
		}
	},
	async createPostHeart(postId, userId) {
		try {
			await Client.postHeart.create({
				data: {
					postId,
					userId,
				},
			});
		} catch (error) {
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				switch (error.code) {
					case PrismaErrorCodes.UNIQUE:
						throw new ConflictError("Heart already exists");
					case PrismaErrorCodes.FOREIGN_KEY:
						throw new BadRequestError(
							"Foreign key constraint Error.",
						);
					default:
						throw new InternalServerError();
				}
			}
			throw new InternalServerError();
		}
	},
	async deletePostHeart(postId, userId) {
		try {
			await Client.postHeart.delete({
				where: {
					"userId_postId": {
						postId,
						userId,
					},
				},
			});
		} catch (error) {
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === PrismaErrorCodes.NOT_EXIST) {
					throw new NotFoundError("Heart not found");
				}
			}
			throw new InternalServerError();
		}
	},
};
