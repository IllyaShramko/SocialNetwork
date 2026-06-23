import { UserRepository } from "../user/user.repository";
import { PostRepository } from "./post.repository";
import type { PostServiceContract } from "./types/post.contracts";
import { PostCreate, PostToShow } from "./types/post.types";

export const PostService: PostServiceContract = {
	async createPost(data, userId) {
		const profile = await UserRepository.findById(userId);
		const mainData: PostCreate = {
			title: data.title,
			topic: data.topic,
			content: data.content,
			authorId: profile.id,
		};
		const tagsId = data.tagIds;
		const images = data.images;
		const links = data.links;
		const post = await PostRepository.createPost(
			mainData,
			images,
			tagsId,
			links,
		);
		const { hearts, likes, views, ...cleanPost } = post;
		
		const finalPost: PostToShow = {
			...cleanPost,
			views: views.length,
			hearts: hearts.length,
			likes: likes.length,
			isViewed: views.some((view) => view.userId === userId),
			isHearted: hearts.some((view) => view.userId === userId),
			isLiked: likes.some((view) => view.userId === userId),
		};
		return finalPost;
	},
	async getAllPosts(skip, take, userId, targetUserId) {
		const posts = await PostRepository.getAllPosts(
			skip,
			take,
			targetUserId,
		);
		const cleanPosts = posts.map((post) => {
			const { hearts, likes, views, ...cleanPost } = post;

			const finalPost: PostToShow = {
				...cleanPost,
				views: views.length,
				hearts: hearts.length,
				likes: likes.length,
				isViewed: views.some((view) => view.userId === userId),
				isHearted: hearts.some((view) => view.userId === userId),
				isLiked: likes.some((view) => view.userId === userId),
			};
			return finalPost;
		});
		return cleanPosts;
	},
	async getUserPosts(userId, skip, take) {
		const posts = await PostRepository.getUserPosts(
			userId,
			skip,
			take,
		);
		const cleanPosts = posts.map((post) => {
			const { hearts, likes, views, ...cleanPost } = post;

			const finalPost: PostToShow = {
				...cleanPost,
				views: views.length,
				hearts: hearts.length,
				likes: likes.length,
				isViewed: views.some((view) => view.userId === userId),
				isHearted: hearts.some((view) => view.userId === userId),
				isLiked: likes.some((view) => view.userId === userId),
			};
			return finalPost;
		});
		return cleanPosts;
	},
	async getAllTags() {
		return PostRepository.getAllTags();
	},
	async setLike(postId, userId) {
		const like = await PostRepository.findLikeByPostAndUserId(
			postId,
			userId,
		);
		if (like) {
			await PostRepository.deletePostLike(postId, userId);
			return false;
		}
		await PostRepository.createPostLike(postId, userId);
		return true;
	},
	async setHeart(postId, userId) {
		const heart = await PostRepository.findHeartByPostAndUserId(
			postId,
			userId,
		);
		if (heart) {
			await PostRepository.deletePostHeart(postId, userId);
			return false;
		}
		await PostRepository.createPostHeart(postId, userId);
		return true;
	},
};
