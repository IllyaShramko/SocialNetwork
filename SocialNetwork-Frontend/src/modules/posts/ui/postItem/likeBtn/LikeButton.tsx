import { TouchableOpacity } from "react-native";
import { LikeButtonProps } from "./like-button.types";
import { Icons } from "@shared/ui/icons";
import { useLikePostMutation } from "@modules/posts/api";
import { useState } from "react";
import { COLORS } from "@shared/constants/colors";

export function LikeButton(props: LikeButtonProps) {
	const { isLiked, postId, onPress } = props;

	const [likePost, { isLoading }] = useLikePostMutation();
	const [liked, setLiked] = useState(isLiked);

	const handlePress = async () => {
		const nextState = !liked;
		setLiked(nextState);
		onPress(nextState);

		try {
			const response = await likePost({ id: postId }).unwrap();
			setLiked(response.liked);
		} catch (error) {
			console.error("Error liking post:", error);
			setLiked(liked);
			onPress(liked);
		}
	};

	return (
		<TouchableOpacity
			onPress={handlePress}
			activeOpacity={0.3}
			disabled={isLoading}
		>
			<Icons.LikeIcon
				isLiked={liked}
				color={liked ? COLORS.blue50 : COLORS.blue50}
			/>
		</TouchableOpacity>
	);
}
