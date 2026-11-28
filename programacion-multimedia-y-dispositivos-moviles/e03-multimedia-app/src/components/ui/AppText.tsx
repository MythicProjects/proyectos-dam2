import { theme, type TypographyKey } from "@/theme";
import { StyleSheet, Text, type TextProps } from "react-native";

export type AppTextTone = "primary" | "secondary" | "accent" | "danger";

type Props = TextProps & {
	variant?: TypographyKey;
	tone?: AppTextTone;
};

export default function AppText({ variant = "body", tone = "primary", style, ...rest }: Props) {
	return <Text {...rest} style={[variantStyles[variant], toneStyles[tone], style]} />;
}

const variantStyles = StyleSheet.create({
	title: theme.typography.title,
	subtitle: theme.typography.subtitle,
	body: theme.typography.body,
	caption: theme.typography.caption,
});

const toneStyles = StyleSheet.create({
	primary: { color: theme.colors.textPrimary },
	secondary: { color: theme.colors.textSecondary },
	accent: { color: theme.colors.accent },
	danger: { color: theme.colors.danger },
});
