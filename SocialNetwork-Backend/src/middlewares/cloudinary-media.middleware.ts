import type { NextFunction, Request, Response } from "express";
import { access } from "node:fs/promises";
import { join, posix } from "node:path";
import {
	getCloudinaryImageUrl,
	isCloudinaryConfigured,
} from "@config/cloudinary";

function getSafeMediaPath(requestPath: string) {
	const mediaPath = requestPath.replace(/^\/+/, "");
	const segments = mediaPath.split("/");
	const normalized = posix.normalize(mediaPath);

	if (
		!normalized ||
		normalized === "." ||
		normalized.startsWith("../") ||
		segments.includes("..") ||
		normalized.includes("\\")
	) {
		return null;
	}

	return normalized;
}

export function cloudinaryMediaMiddleware(localDirs: string | string[]) {
	const dirs = Array.isArray(localDirs) ? localDirs : [localDirs];

	return async function (req: Request, res: Response, next: NextFunction) {
		try {
			const mediaPath = getSafeMediaPath(req.path);

			if (!mediaPath) {
				return next();
			}

			try {
				await Promise.any(
					dirs.map((localDir) =>
						access(join(localDir, ...mediaPath.split("/"))),
					),
				);
				return next();
			} catch {
				if (!isCloudinaryConfigured()) return next();
				return res.redirect(302, getCloudinaryImageUrl(mediaPath));
			}
		} catch (error) {
			next(error);
		}
	};
}
