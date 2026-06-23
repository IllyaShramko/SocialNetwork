import { useMemo, useState } from "react";
import {
	ActivityIndicator,
	Modal,
	Text,
	TextInput,
	TouchableOpacity,
	View,
	ScrollView,
} from "react-native";
import { Image } from "expo-image";
import { ImagePickerAsset } from "expo-image-picker";
import { useUserContext } from "@modules/auth/context/user.context";
import { useGetFriendsQuery } from "@modules/friends/api";
import { Friend, User } from "@shared/api/types";
import { COLORS } from "@shared/constants/colors";
import { getAvatarUrl } from "@shared/constants";
import { pickImage } from "@shared/tools/pick-image";
import { Button } from "@shared/ui/button";
import { Icons } from "@shared/ui/icons";
import { Input } from "@shared/ui/input";
import { UserSelect } from "./userSelect";
import { styles } from "./create-group-modal.styles";
import { CreateGroupModalProps } from "./create-group-modal.types";
import { usePostCreateChatMutation } from "@modules/chat/api";
import { useRouter } from "expo-router";

type Step = "select" | "details";

function getDisplayName(user: User) {
	return user.profile?.pseudonym || "Невідомий користувач";
}

function getInitialsFromText(value: string) {
	const parts = value.trim().split(/\s+/).filter(Boolean);

	if (parts.length >= 2) {
		return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
	}

	return (value.trim()[0] || "?").toUpperCase();
}

function getUserInitials(user: User) {
	return getInitialsFromText(getDisplayName(user));
}

function getUserAvatarSource(user: User) {
	if (!user.profile?.avatar) return undefined;

	return {
		uri: getAvatarUrl(user.profile.avatar),
	};
}

function getFriendUser(friend: Friend, currentUserId?: number) {
	return friend.fromUserId === currentUserId
		? friend.toUser
		: friend.fromUser;
}

export function CreateGroupModal(props: CreateGroupModalProps) {
	const { visible, onClose } = props;
	const { user } = useUserContext();
	const [createChat, { data: createdChat, isLoading: isCreatingChat }] =
		usePostCreateChatMutation();
	const { data: friends, isLoading, isFetching } = useGetFriendsQuery();
	const [step, setStep] = useState<Step>("select");
	const [searchValue, setSearchValue] = useState("");
	const [selectedIds, setSelectedIds] = useState<number[]>([]);
	const [groupName, setGroupName] = useState("");
	const [avatar, setAvatar] = useState<ImagePickerAsset | undefined>();
	const router = useRouter();
	const users = useMemo(() => {
		if (!friends) return [];

		const nextUsers = friends.map((friend) =>
			getFriendUser(friend, user?.id),
		);
		const uniqueUsers = new Map<number, User>();

		nextUsers.forEach((friendUser) => {
			uniqueUsers.set(friendUser.id, friendUser);
		});

		return Array.from(uniqueUsers.values());
	}, [friends, user?.id]);

	const selectedUsers = useMemo(
		() => users.filter((item) => selectedIds.includes(item.id)),
		[users, selectedIds],
	);

	function resetState() {
		setStep("select");
		setSearchValue("");
		setSelectedIds([]);
		setGroupName("");
		setAvatar(undefined);
	}

	function handleClose() {
		resetState();
		onClose();
	}

	function handleToggleUser(userId: number) {
		setSelectedIds((current) =>
			current.includes(userId)
				? current.filter((id) => id !== userId)
				: [...current, userId],
		);
	}

	function handleRemoveUser(userId: number) {
		setSelectedIds((current) => current.filter((id) => id !== userId));
	}

	async function handlePickPhoto() {
		const result = await pickImage(false, {
			selectionLimit: 1,
			allowsMultipleSelection: false,
			allowsEditing: true,
			aspect: [1, 1],
			mediaTypes: ["images"],
		});

		if (result.status === "ok") {
			setAvatar(result.assets[0]);
		}
	}

	async function handleCreateGroup() {
		if (!groupName.trim() || selectedUsers.length === 0) return;

		try {
			const response = await createChat({
				name: groupName.trim(),
				userIds: selectedIds,
				avatar: avatar?.uri,
			}).unwrap();
			handleClose();
			router.push("/chats/chat/" + response.id);
		} catch (error) {
			console.log("error:", error);
		}
	}

	const groupInitials = getInitialsFromText(groupName || "Нова група");
	const isNextDisabled = selectedIds.length === 0;
	const isCreateDisabled =
		isCreatingChat || !groupName.trim() || selectedUsers.length === 0;

	return (
		<Modal
			visible={visible}
			transparent
			animationType="fade"
			onRequestClose={handleClose}
			statusBarTranslucent
		>
			<View style={styles.overlay}>
				<View style={styles.modal}>
					<TouchableOpacity
						style={styles.closeButton}
						onPress={handleClose}
						activeOpacity={0.75}
					>
						<Icons.CloseIcon width={16} height={16} />
					</TouchableOpacity>

					<Text style={styles.title}>Нова група</Text>

					{step === "select" ? (
						<View style={styles.body}>
							<Input
								accessable={true}
								iconLeft={
									<Icons.SearchIcon
										width={20}
										height={20}
										color={COLORS.blue50}
									/>
								}
								placeholder="Пошук"
								value={searchValue}
								onChangeText={setSearchValue}
								inputContainerStyle={styles.searchInput}
							/>
							<Text style={styles.selectedCount}>
								Вибрано: {selectedIds.length}
							</Text>
							{isLoading || isFetching ? (
								<ActivityIndicator color={COLORS.plum} />
							) : (
								<UserSelect
									users={users}
									selectedIds={selectedIds}
									onToggleUser={handleToggleUser}
									searchValue={searchValue}
								/>
							)}
							<View style={styles.footer}>
								<Button
									variant="outline"
									text="Скасувати"
									onPress={handleClose}
								/>
								<Button
									variant="fill"
									text="Далі"
									disabled={isNextDisabled}
									onPress={() => setStep("details")}
								/>
							</View>
						</View>
					) : (
						<View style={styles.body}>
							<View style={styles.field}>
								<Text style={styles.label}>Назва</Text>
								<TextInput
									style={styles.nameInput}
									placeholder="Введіть назву"
									placeholderTextColor={COLORS.blue50}
									value={groupName}
									onChangeText={setGroupName}
								/>
							</View>

							<View style={styles.avatarArea}>
								<View style={styles.groupAvatar}>
									{avatar ? (
										<Image
											source={{ uri: avatar.uri }}
											style={styles.groupAvatarImage}
											contentFit="cover"
										/>
									) : (
										<Text style={styles.groupAvatarText}>
											{groupInitials}
										</Text>
									)}
								</View>
								<View style={styles.photoActions}>
									<TouchableOpacity
										style={styles.photoAction}
										onPress={handlePickPhoto}
										activeOpacity={0.75}
									>
										<Icons.PlusIcon
											width={16}
											height={16}
											color={COLORS.plum}
										/>
										<Text style={styles.photoActionText}>
											Додайте фото
										</Text>
									</TouchableOpacity>
									<TouchableOpacity
										style={styles.photoAction}
										onPress={handlePickPhoto}
										activeOpacity={0.75}
									>
										<Icons.GalaryIcon
											width={16}
											height={16}
											color={COLORS.plum}
										/>
										<Text style={styles.photoActionText}>
											Оберіть фото
										</Text>
									</TouchableOpacity>
								</View>
							</View>

							<View style={styles.participants}>
								<Text style={styles.label}>Учасники</Text>
								<ScrollView
									style={styles.participantsList}
									keyboardShouldPersistTaps="handled"
								>
									{selectedUsers.map((selectedUser) => {
										const avatarSource =
											getUserAvatarSource(selectedUser);

										return (
											<View
												key={selectedUser.id}
												style={styles.participantRow}
											>
												<View
													style={
														styles.participantAvatar
													}
												>
													{avatarSource ? (
														<Image
															source={
																avatarSource
															}
															style={
																styles.participantAvatarImage
															}
															contentFit="cover"
														/>
													) : (
														<Text
															style={
																styles.participantInitials
															}
														>
															{getUserInitials(
																selectedUser,
															)}
														</Text>
													)}
												</View>
												<Text
													style={
														styles.participantName
													}
													numberOfLines={1}
												>
													{getDisplayName(
														selectedUser,
													)}
												</Text>
												<TouchableOpacity
													style={styles.deleteButton}
													onPress={() =>
														handleRemoveUser(
															selectedUser.id,
														)
													}
													activeOpacity={0.75}
												>
													<Icons.DeleteIcon
														width={15}
														height={17}
														color={COLORS.blue}
													/>
												</TouchableOpacity>
											</View>
										);
									})}
								</ScrollView>
							</View>

							<View style={styles.footer}>
								<Button
									variant="outline"
									text="Назад"
									onPress={() => setStep("select")}
								/>
								<Button
									variant="fill"
									text={
										isCreatingChat
											? "Створення..."
											: "Створити групу"
									}
									disabled={isCreateDisabled}
									onPress={handleCreateGroup}
								/>
							</View>
						</View>
					)}
				</View>
			</View>
		</Modal>
	);
}
