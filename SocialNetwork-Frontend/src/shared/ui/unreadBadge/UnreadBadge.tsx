import { Text, View } from "react-native";
import { styles } from "./unread-badge.styles";
import type { UnreadBadgeProps } from "./unread-badge.types";

function formatUnreadCount(count: number) {
	return count > 99 ? "99+" : `${count}`;
}

export function UnreadBadge(props: UnreadBadgeProps) {
	const { count } = props;

	if (count <= 0) return null;

	return (
		<View style={[styles.container]}>
			<Text numberOfLines={1} style={styles.text}>
				{formatUnreadCount(count)}
			</Text>
		</View>
	);
}
