"use client";

import type { CSSProperties } from "react";
import { getAssetPath } from "@/utils/paths";
import DesignStage from "./shared/DesignStage";
import shared from "./shared/designShared.module.css";
import styles from "./Probe.module.css";

import type { DesignCardProps } from "@/interfaces/portfolio";

/* ------------------------------------------------------------------ *
 * Probe.des: hero case-study window, same format as Recall.des.
 * iPhone app that guides a blind or low-vision user's hand to an
 * object (HopHacks 2026). A fixed 684x540 hero: a centered wordmark,
 * tagline and the two in-app modes over a full-width render of the
 * four app screens, with a role card and a design-language card
 * beneath. Window chrome is supplied by the desktop shell.
 * ------------------------------------------------------------------ */

const CREAM = "#FFF8EC";

const STAGE_BG =
    "radial-gradient(440px 400px at 2% -10%, rgba(238,121,72,.66) 0%, rgba(238,121,72,.66) 22%, transparent 56%)," +
    "radial-gradient(380px 340px at 100% 106%, rgba(116,181,243,.78) 0%, rgba(116,181,243,.78) 20%, transparent 54%)," +
    "radial-gradient(280px 260px at 85% 6%, rgba(250,226,76,.6) 0%, transparent 58%)," +
    "radial-gradient(320px 280px at -8% 96%, rgba(253,225,206,.85) 0%, transparent 54%)," +
    "radial-gradient(260px 240px at 55% 45%, rgba(116,181,243,.16) 0%, transparent 60%)," +
    CREAM;

const v = (props: Record<string, string | number>) => props as CSSProperties;

const EyesIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <ellipse cx="7.5" cy="12" rx="5" ry="4.2" fill="#fff" />
        <ellipse cx="16.5" cy="12" rx="5" ry="4.2" fill="#fff" />
        <circle cx="9" cy="12.4" r="2" fill="#0B1B2A" />
        <circle cx="18" cy="12.4" r="2" fill="#0B1B2A" />
    </svg>
);

const MagnifierIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="10.5" cy="10.5" r="5.5" stroke="#fff" strokeWidth={2} />
        <path d="M15 15l5 5" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" />
    </svg>
);

export default function Probe({ roleCard, designLanguageCard }: DesignCardProps) {
    return (
        <DesignStage
            width={684}
            height={540}
            className={shared.root}
            style={v({ "--accent": "#EE7948", "--ink": "#2A211E", "--navy": "#0C1A99" })}
            stageStyle={{ background: STAGE_BG }}
            letterbox={CREAM}
        >
            {/* wordmark + tagline */}
            <div
                className={shared.enter}
                style={{ position: "absolute", top: 18, left: "50%", transform: "translateX(-50%)", zIndex: 6, animationDelay: "0s" }}
            >
                <div className={shared.float} style={v({ "--amp": "-6px", "--dur": "9s", "--delay": ".2s" })}>
                    <h1 className={shared.wordmark} style={{ color: "var(--navy)", lineHeight: 1 }}>
                        PROBE
                    </h1>
                    <p className={styles.tagline}>Reach with confidence.</p>
                </div>
            </div>

            {/* in-app modes */}
            <div
                className={shared.enter}
                style={{ position: "absolute", top: 104, left: "50%", transform: "translateX(-50%)", zIndex: 6, display: "flex", gap: 10, animationDelay: ".1s" }}
            >
                <div className={shared.float} style={v({ "--amp": "-7px", "--dur": "8.4s", "--delay": ".4s" })}>
                    <div style={{ display: "flex", gap: 10 }}>
                        <button type="button" className={styles.appBtn} style={{ transform: "rotate(-1deg)" }}>
                            <span className={styles.badge}>
                                <EyesIcon />
                            </span>
                            Find
                        </button>
                        <button type="button" className={styles.appBtn} style={{ transform: "rotate(1deg)" }}>
                            <span className={styles.badge}>
                                <MagnifierIcon />
                            </span>
                            Analyze
                        </button>
                    </div>
                </div>
            </div>

            {/* full-width hero render */}
            <div
                className={shared.enter}
                style={{ position: "absolute", left: 2, top: 124, zIndex: 4, animationDelay: ".2s" }}
            >
                <div className={shared.float} style={v({ "--amp": "-10px", "--dur": "10s", "--delay": ".3s" })}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        className={styles.hero}
                        src={getAssetPath("/DesignAssets/probe-screens.png")}
                        alt="Probe app screens: home, the Find and Analyze menu, hand guidance toward a can, and holding the can steady"
                        style={{ width: 680 }}
                    />
                </div>
            </div>

            {/* role card */}
            <div
                className={shared.enter}
                style={{ position: "absolute", top: 380, left: 39, width: 301, minHeight: 132, zIndex: 6, animationDelay: ".3s" }}
            >
                <div className={shared.float} style={v({ "--amp": "-8px", "--dur": "9.6s", "--delay": ".5s" })}>
                    <div
                        className={shared.card}
                        style={{ transform: "rotate(-1deg)" }}
                    >
                        <div className={shared.meta}>
                            <div className={shared.k}>role</div>
                            <div>{roleCard.role}</div>
                            <div className={shared.k}>year</div>
                            <div>{roleCard.year}</div>
                            <div className={shared.k}>stack</div>
                            <div>{roleCard.stack}</div>
                        </div>
                        <div className={shared.tags}>
                            {roleCard.tags.map((tag) => (
                                <span key={tag} className={shared.tag}>
                                    {tag}
                                </span>
                            ))}
                        </div>
                        <div className={shared.links}>
                            {roleCard.linkHref ? (
                                <a
                                    className={shared.link}
                                    href={roleCard.linkHref}
                                    target="_blank"
                                    rel="noreferrer"
                                >
                                    {roleCard.linkText}
                                </a>
                            ) : roleCard.linkText ? (
                                <span className={shared.link}>{roleCard.linkText}</span>
                            ) : null}
                            {roleCard.figmaLinkHref ? (
                                <a
                                    className={shared.link}
                                    href={roleCard.figmaLinkHref}
                                    target="_blank"
                                    rel="noreferrer"
                                >
                                    {roleCard.figmaLinkText || "Figma →"}
                                </a>
                            ) : roleCard.figmaLinkText ? (
                                <span className={shared.link}>{roleCard.figmaLinkText}</span>
                            ) : null}
                        </div>
                    </div>
                </div>
            </div>

            {/* design-language card */}
            <div
                className={shared.enter}
                style={{ position: "absolute", top: 420, left: 359, width: 301, minHeight: 101, zIndex: 5, animationDelay: ".4s" }}
            >
                <div className={shared.float} style={v({ "--amp": "-7px", "--dur": "10.5s", "--delay": ".7s" })}>
                    <div
                        className={shared.langCard}
                        style={{ transform: "rotate(1deg)" }}
                    >
                        <div className={shared.langSwatches}>
                            {designLanguageCard.swatches.map((color, idx) => (
                                <span key={idx} style={{ background: color }} />
                            ))}
                        </div>
                        <div>
                            <div className={shared.k} style={{ marginBottom: 3 }}>
                                design language
                            </div>
                            <div>{designLanguageCard.description}</div>
                        </div>
                    </div>
                </div>
            </div>
        </DesignStage>
    );
}
