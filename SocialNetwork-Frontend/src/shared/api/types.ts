export type ApiError = {
	data: {
		message: string;
		status: "error";
	};
	status: number;
};

export function isApiError(error: unknown): error is ApiError {
	return (
		typeof error === "object" &&
		error != null &&
		"status" in error &&
		"data" in error
	);
}

export interface SmthWithIdInPath {
	id: number;
}

export interface PaginationWithIdParams extends SmthWithIdInPath {
	page?: number;
	limit?: number;
}

export interface PaginationParams {
	page?: number;
	limit?: number;
}

export type PaginatedResponse<T> = {
	data: T;
	meta: {
		page: number;
		take: number;
		totalPages: number;
	};
};

export type User = {
	id: number;
	email: string;
	username: string | null;
	firstName: string | null;
	lastName: string | null;
	dateJoined: Date;
	lastLogin: Date;
	isSuperuser: boolean;
	isStaff: boolean;
	isActive: boolean;
	profile: Profile;
};

export type Profile = {
	id: number;
	signature: string | null;
	userId: number;
	birthDate: Date | null;
	pseudonym: string | null;
	avatar: string | null;
	is_image_signature: boolean;
	is_text_signature: boolean;
};

export type UserWithoutProfile = {
	id: number;
	email: string;
	username: string | null;
	firstName: string | null;
	lastName: string | null;
	dateJoined: Date;
	lastLogin: Date;
	isSuperuser: boolean;
	isStaff: boolean;
	isActive: boolean;
};

export type ProfileWithUser = {
	id: number;
	signature: string | null;
	userId: number;
	birthDate: Date | null;
	pseudonym: string | null;
	avatar: string | null;
	is_image_signature: boolean;
	is_text_signature: boolean;
	user: UserWithoutProfile;
};

export type ProfileWithFullInfo = {
	albums: Album[];
} & ProfileWithUser;

export type Album = {
	id: number;
	year: number;
	name: string;
	images: AlbumImage[];
	theme: string;
	userId: number;
};

export type AlbumImage = {
	id: number;
	image: string;
	isShown: boolean;
	albumId: number;
};

export type PostImage = {
	id: number;
	originalImage: string;
	compressedImage: string;
	postId: number;
};

export type Post = {
	id: number;
	title: string;
	topic: string;
	content: string;
	author: User;
	authorId: number;
	createdAt: Date;
	links: Link[];
	images: PostImage[];
	tags: TagPost[];
	// will be determined on the backend
	likes: number;
	hearts: number;
	views: number;
	isLiked: boolean;
	isHearted: boolean;
	isViewed: boolean;
};

export type Link = {
	id: number;
	postId: number;
	url: string;
};

export type TagPost = {
	id: number;
	tag: Tag;
	postId: number;
	tagId: number;
};

export type Tag = {
	id: number;
	name: string;
};

export type Friend = {
	id: number;
	fromUserId: number;
	toUserId: number;
	toUser: User;
	fromUser: User;
};
