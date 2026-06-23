import { Router } from "express";
import {
	UserRouter,
	AlbumRouter,
	PostRouter,
	FriendsRouter,
	ChatRouter,
	MessageRouter,
} from "../modules";

export const router = Router();

router.get("/health", (req, res) => {
	res.json({ status: "OK", timestamp: Date.now().toLocaleString() });
});

router.use("/users/", UserRouter);

router.use("/album/", AlbumRouter);

router.use("/posts/", PostRouter);

router.use("/friends/", FriendsRouter);

router.use("/chats/", ChatRouter);

router.use("/messages/", MessageRouter);
