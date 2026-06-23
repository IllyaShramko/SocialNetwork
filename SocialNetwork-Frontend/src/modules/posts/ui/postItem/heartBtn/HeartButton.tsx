import { TouchableOpacity } from "react-native";
import { useState } from "react";
import { HeartButtonProps } from "./heart-button.types";
import { Icons } from "@shared/ui/icons";
import { useHeartPostMutation } from "@modules/posts/api";
import { COLORS } from "@shared/constants/colors";

export function HeartButton(props: HeartButtonProps) {
	const { isHearted, postId, onPress } = props;

	const [heartPost, { isLoading }] = useHeartPostMutation();
	const [hearted, setHearted] = useState(isHearted);

	const handlePress = async () => {
		const previousState = hearted;
		const nextState = !hearted;
		setHearted(nextState);
		onPress(nextState);

		try {
			const response = await heartPost({ id: postId }).unwrap();
			setHearted(response.hearted);
		} catch (error) {
			console.error("Error hearting post:", error);
			setHearted(previousState);
			onPress(previousState);
		}
	};

	return (
		<TouchableOpacity
			onPress={handlePress}
			activeOpacity={0.3}
			disabled={isLoading}
		>
			<Icons.HeartIcon
				isHearted={hearted}
				color={hearted ? COLORS.red : COLORS.blue50}
			/>
		</TouchableOpacity>
	);
}
