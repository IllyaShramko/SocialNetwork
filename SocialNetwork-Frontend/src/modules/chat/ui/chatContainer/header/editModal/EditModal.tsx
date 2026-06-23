import { useEffect, useMemo, useState } from "react";
import {
	ActivityIndicator,
	Modal,
	ScrollView,
	Text,
	TextInput,
	TouchableOpacity,
	View,
} from "react-native";
import { Image } from "expo-image";
import { ImagePickerAsset } from "expo-image-picker";
import { useUserContext } from "@modules/auth/context/user.context";
import { useEditGroupMutation } from "@modules/chat/api";
import { useGetFriendsQuery } from "@modules/friends/api";
import { Friend, User } from "@shared/api/types";
import { COLORS } from "@shared/constants/colors";
import { getAvatarUrl } from "@shared/constants";
import { pickImage } from "@shared/tools/pick-image";
import { Button } from "@shared/ui/button";
import { Icons } from "@shared/ui/icons";
import { Input } from "@shared/ui/input";
import { UserSelect } from "../../../createGroupModal/userSelect";
import { EditModalProps } from "./edit-modal.types";
import { styles } from "./edit-modal.styles";

type Step = "details" | "select";

function getDisplayName(user: User) {
	return user.profile?.pseudonym || user.username || "Невідомий користувач";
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

function getExistingAvatarUri(avatar?: string | null) {
	if (!avatar || avatar === "default-avatar.jpg") return undefined;

	return getAvatarUrl(avatar);
}

export function EditModal(props: EditModalProps) {
	const { visible, chat, onClose, onSaved } = props;
	const { user } = useUserContext();
	const { data: friends, isLoading, isFetching } = useGetFriendsQuery();
	const [editGroup, { isLoading: isSaving }] = useEditGroupMutation();
	const [step, setStep] = useState<Step>("details");
	const [groupName, setGroupName] = useState(chat.name || "");
	const [avatar, setAvatar] = useState<ImagePickerAsset | undefined>();
	const [selectedIds, setSelectedIds] = useState<number[]>([]);
	const [searchValue, setSearchValue] = useState("");

	useEffect(() => {
		if (!visible) return;

		setStep("details");
		setGroupName(chat.name || "");
		setAvatar(undefined);
		setSelectedIds(chat.users.map((chatUser) => chatUser.userId));
		setSearchValue("");
	}, [chat.id, visible]);

	const users = useMemo(() => {
		const uniqueUsers = new Map<number, User>();

		chat.users.forEach((chatUser) => {
			if (chatUser.user.id === user?.id) return;
			uniqueUsers.set(chatUser.user.id, chatUser.user);
		});

		if (friends) {
			friends.forEach((friend) => {
				const friendUser = getFriendUser(friend, user?.id);
				if (friendUser.id === user?.id) return;
				uniqueUsers.set(friendUser.id, friendUser);
			});
		}

		return Array.from(uniqueUsers.values());
	}, [chat.users, friends, user?.id]);

	const usersById = useMemo(() => {
		const map = new Map<number, User>();
		users.forEach((item) => map.set(item.id, item));
		chat.users.forEach((chatUser) => {
			map.set(chatUser.user.id, chatUser.user);
		});
		return map;
	}, [chat.users, users]);

	const selectedUsers = useMemo(
		() =>
			selectedIds
				.map((id) => usersById.get(id))
				.filter(
					(item): item is User =>
						Boolean(item) && item?.id !== user?.id,
				),
		[selectedIds, user?.id, usersById],
	);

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

	function handleReturnToDetails() {
		setSearchValue("");
		setStep("details");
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

	async function handleSave() {
		if (isSaving || !groupName.trim() || selectedIds.length === 0) return;

		try {
			await editGroup({
				id: chat.id,
				name: groupName.trim(),
				avatar: avatar?.uri,
				userIds: selectedIds,
			}).unwrap();
			await onSaved?.();
			onClose();
		} catch (error) {
			console.log("edit group error:", error);
		}
	}

	const avatarUri = avatar?.uri || getExistingAvatarUri(chat.avatar);
	const groupInitials = getInitialsFromText(groupName || "Група");
	const isSaveDisabled =
		isSaving || !groupName.trim() || selectedIds.length === 0;

	return (
		<Modal
			visible={visible}
			transparent
			animationType="fade"
			onRequestClose={onClose}
			statusBarTranslucent
		>
			<View style={styles.overlay}>
				<View style={styles.modal}>
					<TouchableOpacity
						style={styles.closeButton}
						onPress={onClose}
						activeOpacity={0.75}
					>
						<Icons.CloseIcon width={16} height={16} />
					</TouchableOpacity>

					<Text style={styles.title}>
						{step === "details"
							? "Редагування групи"
							: "Додати учасника"}
					</Text>

					{step === "details" ? (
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
									{avatarUri ? (
										<Image
											source={{ uri: avatarUri }}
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
								<View style={styles.labelRow}>
									<Text style={styles.label}>Учасники</Text>
									<TouchableOpacity
										style={styles.addButton}
										onPress={() => setStep("select")}
										activeOpacity={0.75}
									>
										<Icons.PlusIcon
											width={16}
											height={16}
											color={COLORS.plum}
										/>
										<Text style={styles.addButtonText}>
											Додайте учасника
										</Text>
									</TouchableOpacity>
								</View>

								<ScrollView
									style={styles.participantsList}
									keyboardShouldPersistTaps="handled"
								>
									{selectedUsers.length === 0 ? (
										<Text style={styles.emptyText}>
											Немає учасників
										</Text>
									) : (
										selectedUsers.map((selectedUser) => {
											const avatarSource =
												getUserAvatarSource(
													selectedUser,
												);

											return (
												<View
													key={selectedUser.id}
													style={
														styles.participantRow
													}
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
														style={
															styles.deleteButton
														}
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
										})
									)}
								</ScrollView>
							</View>

							<View style={styles.footer}>
								<Button
									variant="outline"
									text="Назад"
									onPress={onClose}
								/>
								<Button
									variant="fill"
									text={
										isSaving ? "Збереження..." : "Зберегти"
									}
									disabled={isSaveDisabled}
									onPress={handleSave}
								/>
							</View>
						</View>
					) : (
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
							<View style={styles.selectList}>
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
							</View>
							<View style={styles.footer}>
								<Button
									variant="outline"
									text="Скасувати"
									onPress={handleReturnToDetails}
								/>
								<Button
									variant="fill"
									text="Зберегти"
									disabled={selectedIds.length === 0}
									onPress={handleReturnToDetails}
								/>
							</View>
						</View>
					)}
				</View>
			</View>
		</Modal>
	);
}
