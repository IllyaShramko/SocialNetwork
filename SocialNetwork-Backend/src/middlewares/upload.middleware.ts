import { NextFunction, Request, Response } from "express";
import multer, { memoryStorage } from "multer";
import { BadRequestError } from "../errors";
import sharp from "sharp";
import {
	cloudinary,
	getCloudinaryPublicId,
	isCloudinaryConfigured,
} from "@config/cloudinary";
import type { UploadApiResponse } from "cloudinary";
import { env } from "@config/env";

export const uploadMiddleware = multer({ storage: memoryStorage() });

type ImageUploadDestination =
	| string
	| {
			originalFolder: string;
			compressedFolder: string;
	  };

export type ProcessedImageFile = Express.Multer.File & {
	filename: string;
	originalPath: string;
	compressedPath?: string;
};

function buildMediaPath(folder: string, filename: string) {
	const root = env.CLOUDINARY_FOLDER.replace(/\/+$/, "");
	const subFolder = folder.replace(/^\/+|\/+$/g, "");
	return `${root}/${subFolder}/${filename}`;
}

function uploadBufferToCloudinary(
	buffer: Buffer,
	mediaPath: string,
): Promise<UploadApiResponse> {
	return new Promise((resolve, reject) => {
		const publicId = getCloudinaryPublicId(mediaPath);

		const lastSlash = publicId.lastIndexOf("/");
		const assetFolder =
			lastSlash !== -1 ? publicId.substring(0, lastSlash) : undefined;

		const stream = cloudinary.uploader.upload_stream(
			{
				public_id: publicId,
				overwrite: true,
				resource_type: "image",
				...(assetFolder && { asset_folder: assetFolder }),
			},
			(error, result) => {
				if (error) return reject(error);
				if (!result)
					return reject(new Error("Cloudinary upload failed"));
				resolve(result);
			},
		);

		stream.end(buffer);
	});
}

export function processImageMiddleware(
	size: number,
	quality: number = 50,
	isOptional: boolean = false,
	isMany: boolean = false,
	destination: ImageUploadDestination = "profile_app/albums",
) {
	return async function (req: Request, res: Response, next: NextFunction) {
		try {
			const files = isMany
				? (req.files as Express.Multer.File[])
				: req.file
					? [req.file]
					: [];

			if (files.length === 0) {
				if (isOptional) return next();
				return next(new BadRequestError("Files were not loaded"));
			}

			if (!isCloudinaryConfigured()) {
				return next(
					new BadRequestError("Cloudinary is not configured"),
				);
			}

			await Promise.all(
				files.map(async (file) => {
					const filename = `${Date.now()}-${Math.round(Math.random() * 1e9)}.jpg`;

					const image = sharp(file.buffer);

					const [originalBuffer, thumbnailBuffer] = await Promise.all(
						[
							image
								.clone()
								.flatten({
									background: { r: 255, g: 255, b: 255 },
								})
								.jpeg({ quality: 100 })
								.toBuffer(),
							image
								.clone()
								.resize({
									width: size,
									height: size,
									fit: "inside",
								})
								.flatten({
									background: { r: 255, g: 255, b: 255 },
								})
								.jpeg({ quality })
								.toBuffer(),
						],
					);

					const processedFile = file as ProcessedImageFile;

					if (typeof destination === "string") {
						const mediaPath = buildMediaPath(destination, filename);
						await uploadBufferToCloudinary(
							originalBuffer,
							mediaPath,
						);
						processedFile.filename = mediaPath;
						processedFile.originalPath = mediaPath;
						return;
					}

					const originalPath = buildMediaPath(
						destination.originalFolder,
						filename,
					);
					const compressedPath = buildMediaPath(
						destination.compressedFolder,
						filename,
					);

					await Promise.all([
						uploadBufferToCloudinary(originalBuffer, originalPath),
						uploadBufferToCloudinary(
							thumbnailBuffer,
							compressedPath,
						),
					]);

					processedFile.filename = originalPath;
					processedFile.originalPath = originalPath;
					processedFile.compressedPath = compressedPath;
				}),
			);

			next();
		} catch (error) {
			next(error);
		}
	};
}
