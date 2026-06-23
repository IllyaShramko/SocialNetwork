import { Image } from "expo-image";
import { Text, View, Linking } from "react-native";
import { styles } from "./message.styles";
import type { MessageProps } from "./message.types";
import { getAvatarUrl, getMediaUrl } from "@shared/constants";
import { Icons } from "@shared/ui/icons";

const isImageUrl = (url: string) => {
	return (
		/\.(jpeg|jpg|gif|png|webp|bmp)$/i.test(url) ||
		url.startsWith("data:image/")
	);
};

function getMessageMediaUri(image?: string | null) {
	if (!image) {
		return getAvatarUrl();
	}

	return getMediaUrl(image);
}

function parseMessageTextAndLinks(text: string) {
	if (!text) return { elements: null, imageUrls: [] as string[] };

	const urlRegex = /(https?:\/\/[^\s]+)/g;
	const parts = text.split(urlRegex);
	const imageUrls: string[] = [];
	const elements = parts.map((part, index) => {
		if (part.match(urlRegex)) {
			if (isImageUrl(part)) {
				imageUrls.push(part);
			}
			return (
				<Text
					key={`link-${index}`}
					style={{
						color: "#2f343d",
						textDecorationLine: "underline",
					}}
					onPress={() => {
						Linking.openURL(part).catch(() =>
							console.log("Error opening link", part),
						);
					}}
				>
					{part.length > 45 ? `${part.slice(0, 42)}...` : part}
				</Text>
			);
		}
		return part;
	});

	return { elements, imageUrls };
}

function getSenderName(message: MessageProps["message"]) {
	return message.sender.profile.pseudonym || message.sender.email;
}

export function Message({ message, isMine, time }: MessageProps) {
	const { elements, imageUrls } = parseMessageTextAndLinks(
		message.text || "",
	);

	const imageUris = [
		...message.messageImages.map((mi) => getMessageMediaUri(mi.image)),
		...imageUrls,
	];

	const tempImages = [...imageUris];
	const row1 = tempImages.splice(0, 2);
	const row2 = tempImages.splice(0, 3);
	const row3 = tempImages.splice(0, 2);
	const layout = [row1, row2, row3].filter((row) => row.length > 0);
	if (!isMine || layout.length !== 0) {
		console.log(layout);
	}
	return (
		<View style={[styles.messageRow, isMine && styles.myMessageRow]}>
			{!isMine && (
				<Image
					style={styles.messageAvatar}
					source={getAvatarUrl(message.sender.profile.avatar)}
				/>
			)}

			<View
				style={[
					styles.messageBubble,
					isMine ? styles.myMessageBubble : styles.theirMessageBubble,
				]}
			>
				{!isMine && (
					<Text style={styles.senderName} numberOfLines={1}>
						{getSenderName(message)}
					</Text>
				)}

				{message.text && (
					<Text style={styles.messageText}>{elements}</Text>
				)}

				{layout.length > 0 ? (
					<View style={styles.imagesContainer}>
						{layout.map((row, rowIndex) => (
							<View
								key={`message-images-row-${rowIndex}`}
								style={styles.lineOfImages}
							>
								{row.map((uri, imgIndex) => (
									<View
										key={`message-image-${rowIndex}-${imgIndex}`}
										style={styles.imageCell}
									>
										<Image
											style={styles.messageImage}
											source={uri}
											contentFit="cover"
										/>
									</View>
								))}
							</View>
						))}
					</View>
				) : null}

				<View style={styles.messageMeta}>
					<Text style={styles.messageTime}>{time}</Text>
					{isMine && (
						<View style={styles.statusIcon}>
							<Icons.CheckmarkIcon />
							{message.messageReaders.length > 0 && (
								<Icons.CheckmarkIcon
									style={{ position: "relative", left: -3 }}
								/>
							)}
						</View>
					)}
				</View>
			</View>
		</View>
	);
}
