import { useCallback, useEffect, useState } from "react";
import { RefreshControl, ScrollView } from "react-native";
import { Container } from "../container";
import {
	useGetForYouRecsQuery,
	useGetFriendsQuery,
	useGetRequestsQuery,
} from "@modules/friends/api";
import { useUserContext } from "@modules/auth/context/user.context";
import { useIsFocused } from "expo-router";

export function AllContainer() {
	const { user } = useUserContext();
	const [refreshing, setRefreshing] = useState(false);
	const {
		data: reqsData,
		isLoading: isLoadingReqs,
		refetch: refetchReqs,
	} = useGetRequestsQuery(undefined, {
		pollingInterval: 15000,
	});
	const {
		data: recsData,
		isLoading: isLoadingRecs,
		refetch: refetchRecs,
	} = useGetForYouRecsQuery(undefined, {
		pollingInterval: 15000,
	});
	const {
		data: friendsData,
		isLoading: isLoadingFriends,
		refetch: refetchFriends,
	} = useGetFriendsQuery(undefined, {
		pollingInterval: 15000,
	});

	const handleRefresh = useCallback(async () => {
		setRefreshing(true);
		try {
			await Promise.all(
				[
					refetchReqs().unwrap(),
					refetchRecs().unwrap(),
					refetchFriends().unwrap(),
				].map((request) => request.catch(() => undefined)),
			);
		} finally {
			setRefreshing(false);
		}
	}, [refetchFriends, refetchRecs, refetchReqs]);

	const isFocused = useIsFocused();

	const [onlineUserIds, setOnlineUserIds] = useState<Set<number>>(
		new Set<number>(),
	);

	function isUserOnline(userId: number) {
		return onlineUserIds.has(userId);
	}

	// useEffect(() => {
	// 	const data = [...reqsData?.map((req) => req)]
	// 	const userIds = data.map((chat) => {
	// 		return chat.participant.id;
	// 	});
	// 	ClientSocket.emit("getOnlineUsers", userIds, (response) => {
	// 		setOnlineUserIds(new Set(response.userIds));
	// 	});
	// }, [isFocused, data, isFetching]);

	return (
		<ScrollView
			contentContainerStyle={{ gap: 8 }}
			refreshControl={
				<RefreshControl
					refreshing={refreshing}
					onRefresh={handleRefresh}
				/>
			}
		>
			<Container
				name="Reqs"
				profiles={reqsData?.map((req) => req.fromUser)}
				redirectTo="/friends/requests"
				isLoading={isLoadingReqs}
			/>
			<Container
				name="Recs"
				profiles={recsData}
				redirectTo="/friends/recs"
				isLoading={isLoadingRecs}
			/>
			<Container
				name="AllF"
				profiles={friendsData?.map((friend) =>
					user?.id === friend.fromUserId
						? friend.toUser
						: friend.fromUser,
				)}
				redirectTo="/friends/all"
				isLoading={isLoadingFriends}
			/>
		</ScrollView>
	);
}
