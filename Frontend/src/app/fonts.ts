import { Bricolage_Grotesque, Cairo, Nunito } from "next/font/google";

export const display = Bricolage_Grotesque({ subsets: ["latin"], weight: ["700", "800"], variable: "--font-display", display: "swap" });
export const body = Nunito({ subsets: ["latin"], weight: ["500", "700", "800"], variable: "--font-body", display: "swap" });
export const arabic = Cairo({ subsets: ["arabic"], weight: ["500", "700", "800"], variable: "--font-arabic", display: "swap" });
