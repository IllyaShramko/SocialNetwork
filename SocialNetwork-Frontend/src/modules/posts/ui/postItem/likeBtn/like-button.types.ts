export interface LikeButtonProps {
	postId: number;
	isLiked: boolean;
	onPress: (isLiked: boolean) => void;
}
