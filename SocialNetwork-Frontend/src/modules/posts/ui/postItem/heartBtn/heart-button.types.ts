export interface HeartButtonProps {
	postId: number;
	isHearted: boolean;
	onPress: (isHearted: boolean) => void;
}
