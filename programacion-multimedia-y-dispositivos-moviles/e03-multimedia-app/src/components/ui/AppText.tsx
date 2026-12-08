import { theme, type TypographyKey } from "@/theme";
import { StyleSheet, Text, type TextProps } from "react-native";

// ─── Types ───────────────────────────────────────────────────────────────────
export type AppTextTone = "primary" | "secondary" | "accent" | "danger";

type Props = TextProps & {
	variant?: TypographyKey;
	tone?: AppTextTone;
	// Space Mono for file names, times and technical values. It is a flag and not
	// a tone, so a monospaced text can still be an error (tone "danger").
	mono?: boolean;
};

// ─── Component ───────────────────────────────────────────────────────────────
export default function AppText({ variant = "body", tone = "primary", mono = false, style, ...rest }: Props) {
	return <Text {...rest} style={[variantStyles[variant], toneStyles[tone], mono && styles.mono, style]} />;
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const variantStyles = StyleSheet.create({
	title: theme.typography.title,
	subtitle: theme.typography.subtitle,
	body: theme.typography.body,
	caption: theme.typography.caption,
	label: theme.typography.label,
});

const toneStyles = StyleSheet.create({
	primary: { color: theme.colors.ink },
	secondary: { color: theme.colors.inkSoft },
	accent: { color: theme.colors.teal },
	danger: { color: theme.colors.danger },
});

const styles = StyleSheet.create({
	mono: { fontFamily: theme.fonts.mono },
});
