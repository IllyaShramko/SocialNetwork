import { AuthenticatedUser } from "@app-types/token";
import type { PaginationLocals } from "@middlewares/pagination.middleware";
import type {
	PostCreate,
	PostCreateDto,
	PostFullInfoDTO,
	PostImageCreateDto,
	PostToShow,
	Tag,
	UserHeartPost,
	UserLikePost,
} from "./post.types";
import type { Request, Response, NextFunction } from "express";

export type PostRepositoryContract = {
	createPost: (
		data: PostCreate,
		images: PostImageCreateDto[],
		tagIds: number[],
		links: string[],
	) => Promise<PostFullInfoDTO>;
	//
	getUserPosts: (
		userId: number,
		skip: number,
		take: number,
	) => Promise<PostFullInfoDTO[]>;

	getAllPosts: (
		skip: number,
		take: number,
		userId?: number,
	) => Promise<PostFullInfoDTO[]>;

	getAllTags: () => Promise<Tag[]>;

	findLikeByPostAndUserId: (
		postId: number,
		userId: number,
	) => Promise<UserLikePost | null>;

	findHeartByPostAndUserId: (
		postId: number,
		userId: number,
	) => Promise<UserHeartPost | null>;

	createPostLike: (postId: number, userId: number) => Promise<void>;

	deletePostLike: (postId: number, userId: number) => Promise<void>;

	createPostHeart: (postId: number, userId: number) => Promise<void>;

	deletePostHeart: (postId: number, userId: number) => Promise<void>;
};

export type PostServiceContract = {
	createPost: (data: PostCreateDto, userId: number) => Promise<PostToShow>;

	getUserPosts: (
		userId: number,
		skip: number,
		take: number,
	) => Promise<PostToShow[]>;

	getAllPosts: (
		skip: number,
		take: number,
		userId: number,
		targetUserId?: number,
	) => Promise<PostToShow[]>;

	getAllTags: () => Promise<Tag[]>;

	setLike: (postId: number, userId: number) => Promise<boolean>;
	setHeart: (postId: number, userId: number) => Promise<boolean>;
};

export type PostControllerContract = {
	createPost: (
		req: Request<
			object,
			PostToShow,
			PostCreateDto,
			object,
			AuthenticatedUser
		>,
		res: Response<PostToShow, AuthenticatedUser>,
		next: NextFunction,
	) => Promise<void>;
	getUserPosts: (
		req: Request<
			object,
			PostToShow[],
			object,
			{ userId?: string; limit: string; pageNumber: string },
			AuthenticatedUser & PaginationLocals
		>,
		res: Response<PostToShow[], AuthenticatedUser & PaginationLocals>,
		next: NextFunction,
	) => Promise<void>;
	getAllPosts: (
		req: Request<
			object,
			PostToShow[],
			object,
			{ userId?: string; limit: string; pageNumber: string },
			AuthenticatedUser & PaginationLocals
		>,
		res: Response<PostToShow[], AuthenticatedUser & PaginationLocals>,
		next: NextFunction,
	) => Promise<void>;
	getAllTags: (
		req: Request<object, Tag[]>,
		res: Response<Tag[]>,
		next: NextFunction,
	) => Promise<void>;
	setLike: (
		req: Request<
			{ id: string },
			{ liked: boolean },
			object,
			object,
			AuthenticatedUser
		>,
		res: Response<{ liked: boolean }, AuthenticatedUser>,
		next: NextFunction,
	) => Promise<void>;
	setHeart: (
		req: Request<
			{ id: string },
			{ hearted: boolean },
			object,
			object,
			AuthenticatedUser
		>,
		res: Response<{ hearted: boolean }, AuthenticatedUser>,
		next: NextFunction,
	) => Promise<void>;
};
