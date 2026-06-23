import { COLORS } from "@shared/constants/colors";
import Svg, { Path, SvgProps } from "react-native-svg";

interface HeartIconProps extends SvgProps {
	isHearted?: boolean;
	isLiked?: boolean;
}

export function HeartIcon({
	isHearted,
	isLiked,
	color,
	...props
}: HeartIconProps) {
	const active = isHearted ?? isLiked;
	const activeColor = color || COLORS.blue50;

	return (
		<Svg width={20} height={20} viewBox="0 0 20 20" fill="none" {...props}>
			{active ? (
				<Path
					d="M10 17.692l-1.208-1.1C4.5 12.7 1.667 10.125 1.667 6.983 1.667 4.408 3.683 2.4 6.25 2.4c1.45 0 2.842.675 3.75 1.733.908-1.058 2.3-1.733 3.75-1.733 2.567 0 4.583 2.008 4.583 4.583 0 3.142-2.833 5.717-7.125 9.608L10 17.692z"
					fill={activeColor}
				/>
			) : (
				<Path
					d="M10.084 15.458l-.084.084-.091-.084C5.95 11.867 3.334 9.492 3.334 7.083c0-1.666 1.25-2.916 2.916-2.916 1.284 0 2.534.833 2.975 1.966h1.55C11.217 5 12.467 4.167 13.75 4.167c1.667 0 2.917 1.25 2.917 2.916 0 2.409-2.617 4.784-6.583 8.375zM13.75 2.5c-1.45 0-2.841.675-3.75 1.733A5.011 5.011 0 006.25 2.5c-2.566 0-4.583 2.008-4.583 4.583 0 3.142 2.833 5.717 7.125 9.609l1.208 1.1 1.209-1.1c4.291-3.892 7.125-6.467 7.125-9.609 0-2.575-2.017-4.583-4.584-4.583z"
					fill={activeColor}
				/>
			)}
		</Svg>
	);
}
