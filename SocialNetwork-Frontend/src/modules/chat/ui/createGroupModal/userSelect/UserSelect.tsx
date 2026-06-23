import { Text, TouchableOpacity, View, SectionList } from "react-native";
import { Image } from "expo-image";
import { getAvatarUrl } from "@shared/constants";
import { Icons } from "@shared/ui/icons";
import { COLORS } from "@shared/constants/colors";
import { User } from "@shared/api/types";
import { styles } from "./user-select.styles";
import { UserSelectProps, UserSelectSection } from "./user-select.types";

function getDisplayName(user: User) {
	return user.profile?.pseudonym || user.username || "Невідомий користувач";
}

function getInitials(user: User) {
	const name = getDisplayName(user).trim();
	const parts = name.split(/\s+/).filter(Boolean);

	if (parts.length >= 2) {
		return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
	}

	return (name[0] || "?").toUpperCase();
}

function getAvatarSource(user: User) {
	if (!user.profile?.avatar) return undefined;

	return {
		uri: getAvatarUrl(user.profile.avatar),
	};
}

function getSections(users: User[], searchValue: string): UserSelectSection[] {
	const normalizedSearch = searchValue.trim().toLocaleLowerCase();
	const filteredUsers = users.filter((user) => {
		const pseudonym = user.profile?.pseudonym || "";
		const username = user.username || "";
		const value = `${pseudonym} ${username}`.toLocaleLowerCase();

		return value.includes(normalizedSearch);
	});

	const sortedUsers = [...filteredUsers].sort((a, b) =>
		getDisplayName(a).localeCompare(getDisplayName(b), "uk", {
			sensitivity: "base",
		}),
	);

	const sectionsMap = sortedUsers.reduce<Record<string, User[]>>(
		(acc, user) => {
			const title = (getDisplayName(user)[0] || "#").toLocaleUpperCase();
			acc[title] = acc[title] || [];
			acc[title].push(user);
			return acc;
		},
		{},
	);

	return Object.entries(sectionsMap).map(([title, data]) => ({
		title,
		data,
	}));
}

export function UserSelect(props: UserSelectProps) {
	const { users, selectedIds, onToggleUser, searchValue } = props;
	const sections = getSections(users, searchValue);

	return (
		<SectionList
			style={styles.list}
			contentContainerStyle={styles.listContent}
			sections={sections}
			keyExtractor={(item) => item.id.toString()}
			stickySectionHeadersEnabled={false}
			keyboardShouldPersistTaps="handled"
			ListEmptyComponent={
				<View style={styles.empty}>
					<Text style={styles.emptyText}>Нічого не знайдено</Text>
				</View>
			}
			renderSectionHeader={({ section }) => (
				<View style={styles.sectionHeader}>
					<Text style={styles.sectionTitle}>{section.title}</Text>
				</View>
			)}
			renderItem={({ item }) => {
				const selected = selectedIds.includes(item.id);
				const avatarSource = getAvatarSource(item);

				return (
					<TouchableOpacity
						style={styles.row}
						activeOpacity={0.75}
						onPress={() => onToggleUser(item.id)}
					>
						<View style={styles.avatarWrap}>
							{avatarSource ? (
								<Image
									source={avatarSource}
									style={styles.avatar}
									contentFit="cover"
								/>
							) : (
								<Text style={styles.initials}>
									{getInitials(item)}
								</Text>
							)}
						</View>
						<Text style={styles.name} numberOfLines={1}>
							{getDisplayName(item)}
						</Text>
						<View style={styles.checkbox}>
							{selected ? (
								<Icons.CheckBoxIcon
									width={18}
									height={18}
									color={COLORS.plum}
								/>
							) : (
								<View style={styles.checkboxEmpty} />
							)}
						</View>
					</TouchableOpacity>
				);
			}}
		/>
	);
}
