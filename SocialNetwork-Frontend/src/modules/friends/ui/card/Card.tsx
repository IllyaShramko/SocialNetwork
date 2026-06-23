import { ActivityIndicator, Text, View } from "react-native";
import { CardProps } from "./card.types";
import { styles } from "./card.styles";
import { Image } from "expo-image";
import { useState } from "react";
import { COLORS, defaultAvatarUrl, getAvatarUrl } from "@shared/constants";

export function Card(props: CardProps) {
	const { children, user } = props;

	const [isLoading, setIsLoading] = useState(false);
	const avatarUrl = getAvatarUrl(user.profile?.avatar);
	return (
		<View style={styles.card}>
			<View style={styles.body}>
				<View style={styles.avatar}>
					<Image
						source={avatarUrl}
						placeholder={defaultAvatarUrl}
						style={styles.avatarImg}
						onLoadStart={() => setIsLoading(true)}
						onLoadEnd={() => setIsLoading(false)}
					/>
					{isLoading && (
						<View style={styles.loaderAbsolute}>
							<ActivityIndicator
								size="large"
								color={COLORS.plum}
							/>
						</View>
					)}
					<View style={[styles.indicator, styles.inactive]} />
				</View>
				<View style={styles.textsInfo}>
					<Text style={styles.pseudonym}>
						{user.profile ? user.profile.pseudonym : `@${user.username}`}
					</Text>
					<Text style={styles.username}>@{user.username}</Text>
				</View>
			</View>
			{children}
		</View>
	);
}
