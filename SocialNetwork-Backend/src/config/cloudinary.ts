import { v2 as cloudinary } from "cloudinary";
import { env } from "./env";

cloudinary.config({
	cloud_name: env.CLOUDINARY_CLOUD_NAME,
	api_key: env.CLOUDINARY_API_KEY,
	api_secret: env.CLOUDINARY_API_SECRET,
	secure: true,
});

export { cloudinary };

export function isCloudinaryConfigured() {
	return Boolean(
		env.CLOUDINARY_CLOUD_NAME &&
		env.CLOUDINARY_API_KEY &&
		env.CLOUDINARY_API_SECRET,
	);
}

export function getCloudinaryPublicId(mediaPath: string) {
	return mediaPath.replace(/\.[^.]+$/, "");
}

export function getCloudinaryImageUrl(
	mediaPath: string,
	options: Record<string, unknown> = {},
) {
	const publicId = getCloudinaryPublicId(mediaPath);

	return cloudinary.url(publicId, {
		format: "jpg",
		resource_type: "image",
		secure: true,
		type: "upload",
		...options,
	});
}
