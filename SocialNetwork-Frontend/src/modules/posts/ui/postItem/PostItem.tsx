import { Text, TouchableOpacity, View } from "react-native";
import { PostItemProps } from "./post-item.types";
import { Image } from "expo-image";
import { styles } from "./post-item.styles";
import { Icons } from "@shared/ui/icons";
import { LikeButton } from "./likeBtn/LikeButton";
import { HeartButton } from "./heartBtn";
import { useState } from "react";
import { defaultAvatarUrl, getAvatarUrl, getMediaUrl } from "@shared/constants";
import { PostLink } from "./Link";
export function PostItem(props: PostItemProps) {
	const { post } = props;

	const [likes, setLikes] = useState<number>(post.likes);
	const [hearts, setHearts] = useState<number>(post.hearts);

	const tempImages = [...post.images];

	const row1 = tempImages.splice(0, 2);
	const row2 = tempImages.splice(0, 3);
	const row3 = tempImages.splice(0, 2);

	const layout = [row1, row2, row3].filter((row) => row.length > 0);

	return (
		<View style={styles.container}>
			<View style={styles.header}>
				<View style={styles.head}>
					<View style={styles.avatarContainer}>
						<Image
							source={getAvatarUrl(post.author.profile?.avatar)}
							placeholder={defaultAvatarUrl}
							style={styles.avatar}
						/>
					</View>
					<Text style={styles.username}>
						{post.author.profile?.pseudonym}
					</Text>
				</View>
				{post.author.profile?.signature && (
					<View>
						<Image
							source={getMediaUrl(post.author.profile.signature)}
						/>
					</View>
				)}
			</View>
			<View style={styles.body}>
				<View style={styles.texts}>
					<Text style={styles.topic}>{post.title}</Text>
					<Text style={styles.description}>{post.content}</Text>
					<Text style={styles.tags}>
						{post.tags.map(({ tag }) => `#${tag.name} `)}
					</Text>
					{post.links.length !== 0 && (
						<View style={styles.links}>
							{post.links.map((link) => (
								<PostLink
									url={link.url}
									key={`link${link.id}`}
								/>
							))}
						</View>
					)}
				</View>
				{layout.length !== 0 && (
					<View style={styles.images}>
						{layout.map((row, index) => (
							<View
								key={`post${index}`}
								style={styles.lineOfImages}
							>
								{row.map((image, index) => (
									<View
										key={`img${index}`}
										style={{ flex: 1 }}
									>
										<Image
											style={{
												flex: 1,
												borderRadius: 16,
											}}
											source={getMediaUrl(
												image.compressedImage,
											)}
										/>
									</View>
								))}
							</View>
						))}
					</View>
				)}
				<View style={styles.footer}>
					<View style={styles.containerBtn}>
						<HeartButton
							postId={post.id}
							isHearted={post.isHearted}
							onPress={(state) =>
								setHearts(hearts + (state ? 1 : -1))
							}
						/>
						<Text style={styles.textBtn}>{hearts} Вподобань</Text>
					</View>
					<View style={[styles.containerBtn, { marginRight: 16 }]}>
						<LikeButton
							postId={post.id}
							isLiked={post.isLiked}
							onPress={(state) =>
								setLikes(likes + (state ? 1 : -1))
							}
						/>
						<Text style={styles.textBtn}>{likes} Вподобань</Text>
					</View>
					<View style={styles.containerBtn}>
						<TouchableOpacity>
							<Icons.EyeOpenedIcon />
						</TouchableOpacity>
						<Text style={styles.textBtn}>
							{post.views} Переглядів
						</Text>
					</View>
				</View>
			</View>
		</View>
	);
}
