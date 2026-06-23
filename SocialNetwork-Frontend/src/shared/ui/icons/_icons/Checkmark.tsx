import { COLORS } from "@shared/constants";
import Svg, { Path, SvgProps } from "react-native-svg";

export function CheckmarkIcon(props: SvgProps) {
	return (
		<Svg
			width={10}
			height={9}
			viewBox="0 0 10 9"
			fill="none"
			{...props}
		>
			<Path
				d="M8.5 1L3.25 7.25 1 4.75"
				stroke={props.stroke || props.color || COLORS.blue50}
				strokeWidth={2}
				strokeLinecap="round"
				strokeLinejoin="round"
				strokeOpacity={1}
			/>
		</Svg>
	);
}
