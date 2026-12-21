"use client";

import { useEffect, useRef } from "react";
import { claudeBioStream, niceTryJokes } from "@/stores/abirOsContent";
import { getAssetPath } from "@/utils/paths";
import styles from "./DesktopSection.module.css";

import type { StreamOptions } from "@/interfaces/terminal";

interface TerminalWindowProps {
    /** True while the terminal is the focused window on the desktop. */
    active?: boolean;
}

/** Thrown inside the session to unwind it once the component has been torn down. */
class TerminalCancelled extends Error {}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const escapeHtml = (value: string) =>
    value.replace(/[&<>"']/g, (c) =>
        ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] as string)
    );

// New output only follows the bottom while the reader is already there, so scrolling up to reread is not undone.
const STICK_TO_BOTTOM_PX = 28;
const isNearBottom = (el: HTMLElement) => el.scrollHeight - el.scrollTop - el.clientHeight <= STICK_TO_BOTTOM_PX;
const scrollToBottom = (el: HTMLElement) => {
    el.scrollTop = el.scrollHeight;
};

/** Focus the prompt with the caret at the end, without scrolling the page to it. */
const focusPrompt = (input: HTMLElement) => {
    if (!input.isConnected) return;
    input.focus({ preventScroll: true });
    const range = document.createRange();
    range.selectNodeContents(input);
    range.collapse(false);
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
};

async function streamHTML(target: HTMLElement, html: string, { cancelled, cps, scrollEl }: StreamOptions) {
    const tokens: Array<{ tag?: string; ch?: string }> = [];
    const tokenRe = /(<[^>]+>)|([^<]+)/g;
    let match: RegExpExecArray | null;
    while ((match = tokenRe.exec(html))) {
        if (match[1]) {
            tokens.push({ tag: match[1] });
        } else {
            for (const ch of match[2]) tokens.push({ ch });
        }
    }

    let buf = "";
    for (const token of tokens) {
        if (cancelled()) return;
        buf += token.tag ?? token.ch ?? "";
        const follow = isNearBottom(scrollEl);
        target.innerHTML = `${buf}<span class="${styles.ccCursor}"></span>`;
        if (follow) scrollToBottom(scrollEl);
        if (token.ch) await sleep((1000 / cps) * (0.5 + Math.random()));
    }
    if (cancelled()) return;
    const follow = isNearBottom(scrollEl);
    target.innerHTML = buf;
    if (follow) scrollToBottom(scrollEl);
}

async function runThinking(target: HTMLElement, label: string, ms: number, cancelled: () => boolean) {
    const frames = ["✻", "✺", "✹", "✸", "✷", "✶"];
    const start = Date.now();
    let i = 0;
    while (Date.now() - start < ms) {
        if (cancelled()) return;
        target.textContent = `${frames[i % frames.length]} ${label}`;
        i += 1;
        await sleep(120);
    }
}

const TerminalWindow = ({ active = true }: TerminalWindowProps) => {
    const scrollRef = useRef<HTMLDivElement>(null);
    const termRef = useRef<HTMLDivElement>(null);
    const lastJokeIdxRef = useRef<number>(-1);
    const promptRef = useRef<HTMLElement | null>(null);
    const activeRef = useRef(active);

    // Put the caret back in the prompt whenever the terminal becomes the focused window.
    useEffect(() => {
        activeRef.current = active;
        if (active && promptRef.current) focusPrompt(promptRef.current);
    }, [active]);

    useEffect(() => {
        const scrollEl = scrollRef.current;
        const termEl = termRef.current;
        if (!scrollEl || !termEl) return;

        let cancelled = false;
        const isCancelled = () => cancelled;
        // Every await in the session is followed by one of these, so nothing is written after teardown.
        const guard = () => {
            if (cancelled) throw new TerminalCancelled();
        };
        const pause = async (ms: number) => {
            await sleep(ms);
            guard();
        };
        const stream = async (target: HTMLElement, html: string, cps: number) => {
            await streamHTML(target, html, { cancelled: isCancelled, cps, scrollEl });
            guard();
        };
        const think = async (target: HTMLElement, label: string, ms: number) => {
            await runThinking(target, label, ms, isCancelled);
            guard();
        };
        const ignoreCancel = (error: unknown) => {
            if (!(error instanceof TerminalCancelled)) throw error;
        };

        const appendEl = (el: HTMLElement) => {
            const follow = isNearBottom(scrollEl);
            scrollEl.appendChild(el);
            if (follow) scrollToBottom(scrollEl);
            return el;
        };

        const append = (className: string) => {
            const el = document.createElement("div");
            el.className = className;
            return appendEl(el);
        };

        const appendResponse = () => {
            const resp = document.createElement("div");
            resp.className = styles.ccResp;
            resp.innerHTML = `<span class="${styles.ccRespDot}">⏺</span><span class="${styles.ccRespText}"></span>`;
            appendEl(resp);
            return resp.querySelector(`.${styles.ccRespText}`) as HTMLElement;
        };

        const pickJoke = () => {
            let idx = Math.floor(Math.random() * niceTryJokes.length);
            if (idx === lastJokeIdxRef.current) {
                idx = (idx + 1) % niceTryJokes.length;
            }
            lastJokeIdxRef.current = idx;
            return niceTryJokes[idx];
        };

        // Clicking anywhere in the terminal body puts the caret in the live prompt. This runs on click, not
        // mousedown: the browser's own mousedown handling moves focus to whatever was pressed, which would
        // take it straight back out of the prompt.
        const handleTermClick = (event: MouseEvent) => {
            const target = event.target as HTMLElement | null;
            if (target?.closest("a, button")) return;
            // Leave a drag selection alone so text can still be copied.
            const selection = window.getSelection();
            if (selection && !selection.isCollapsed) return;
            const input = promptRef.current;
            if (input && document.activeElement !== input) focusPrompt(input);
        };
        termEl.addEventListener("click", handleTermClick);

        const mountPrompt = () => {
            const line = document.createElement("div");
            line.className = `${styles.ccPromptLine} ${styles.ccInputLine}`;
            line.innerHTML = `<span class="${styles.ccArrow}">&gt;</span> <span class="${styles.ccInput}" contenteditable="true" spellcheck="false" data-empty="1"></span><span class="${styles.ccCursor} ${styles.ccCursorBlock}"></span>`;
            appendEl(line);

            const input = line.querySelector(`.${styles.ccInput}`) as HTMLElement | null;
            const cursor = line.querySelector(`.${styles.ccCursor}`) as HTMLElement | null;
            if (!input) return;
            promptRef.current = input;

            // Only take the keyboard if the terminal is the window in front and nothing else is being typed into.
            setTimeout(() => {
                if (cancelled || promptRef.current !== input || !activeRef.current) return;
                const focused = document.activeElement;
                if (focused && focused !== document.body && !termEl.contains(focused)) return;
                focusPrompt(input);
            }, 50);

            input.addEventListener("focus", () => {
                if (cursor) cursor.style.display = "none";
            });
            input.addEventListener("blur", () => {
                if (cursor) cursor.style.display = "";
            });

            const updateEmpty = () => {
                const isEmpty = (input.textContent || "").length === 0;
                if (isEmpty) input.setAttribute("data-empty", "1");
                else input.removeAttribute("data-empty");
            };

            input.addEventListener("input", updateEmpty);

            // Paste as plain single-line text; a contenteditable would otherwise keep the clipboard's markup.
            input.addEventListener("paste", (event) => {
                event.preventDefault();
                const text = (event.clipboardData?.getData("text/plain") ?? "").replace(/\s*[\r\n]+\s*/g, " ");
                const selection = window.getSelection();
                if (!text || !selection || selection.rangeCount === 0) return;
                const range = selection.getRangeAt(0);
                range.deleteContents();
                range.insertNode(document.createTextNode(text));
                range.collapse(false);
                selection.removeAllRanges();
                selection.addRange(range);
                updateEmpty();
            });
            input.addEventListener("drop", (event) => event.preventDefault());

            input.addEventListener("keydown", (event) => {
                // Enter that confirms an IME composition is not a submit.
                if (event.key !== "Enter" || event.isComposing) return;
                event.preventDefault();
                const value = (input.textContent || "").trim();
                if (!value) return;
                promptRef.current = null;
                line.className = styles.ccPromptLine;
                line.innerHTML = `<span class="${styles.ccArrow}">&gt;</span> ${escapeHtml(value)}`;
                // Sending a prompt always brings the view back to the bottom.
                scrollToBottom(scrollEl);
                void respond(value).catch(ignoreCancel);
            });
        };

        const respond = async (value: string) => {
            await pause(260);
            const isSlash = value.startsWith("/");
            const thinkEl = append(styles.ccThink);
            await think(thinkEl, "Pretending to think…", 900);
            thinkEl.remove();

            const respText = appendResponse();
            const joke = isSlash
                ? `nice try, but <span class="${styles.ccPath}">${escapeHtml(value)}</span> isn't wired up. nothing here is.`
                : pickJoke();

            await stream(respText, `<b>Nice try.</b> ${joke}`, 280);
            await pause(180);

            const tip = append(styles.ccCont);
            tip.style.color = "#8a857c";
            await stream(
                tip,
                `(want the real thing? <span class="${styles.ccPath}">open a folder on the desktop</span>. that's all true.)`,
                300
            );
            await pause(280);
            mountPrompt();
        };

        const run = async () => {
            // welcome banner
            const banner = document.createElement("div");
            banner.className = styles.ccBanner;
            const burstSrc = getAssetPath("/Personal Website/assets/claude-burst.png");
            banner.innerHTML = `
                <div class="${styles.ccBannerTop}"><img src="${burstSrc}" alt=""> Welcome to Claude Code</div>
                <div class="${styles.ccBannerSub}"><b>/help</b> for help &nbsp;·&nbsp; <b>/status</b> for your setup</div>
                <div class="${styles.ccBannerSub}">cwd: /home/abir</div>
            `;
            appendEl(banner);
            await pause(550);

            const userLine = append(`${styles.ccLine} ${styles.ccUser}`);
            userLine.innerHTML = `<span class="${styles.ccArrow}">&gt;</span> `;
            const userTxt = document.createElement("span");
            userLine.appendChild(userTxt);
            await stream(userTxt, claudeBioStream.question, 26);
            await pause(420);

            const thinkEl = append(styles.ccThink);
            await think(thinkEl, "Thinking…", 1250);
            thinkEl.remove();

            const tool = append(styles.ccTool);
            tool.innerHTML = `<span class="${styles.ccToolDot}">⏺</span> ${claudeBioStream.toolCall.tool}(<span class="${styles.ccPath}">${claudeBioStream.toolCall.arg}</span>)`;
            await pause(300);

            const toolRes = append(styles.ccToolRes);
            toolRes.textContent = `  ⎿  Read ${claudeBioStream.toolCall.lines} lines`;
            await pause(650);

            // streamed paragraphs
            for (let i = 0; i < claudeBioStream.paragraphs.length; i += 1) {
                const target = i === 0 ? appendResponse() : append(styles.ccCont);
                await stream(target, claudeBioStream.paragraphs[i], 260);
                await pause(260);
            }
            await pause(140);
            mountPrompt();
        };

        void run().catch(ignoreCancel);

        return () => {
            cancelled = true;
            termEl.removeEventListener("click", handleTermClick);
            promptRef.current = null;
            // Clear out content so a remount starts fresh
            scrollEl.innerHTML = "";
        };
    }, []);

    return (
        <div ref={termRef} className={styles.term}>
            <div ref={scrollRef} className={styles.termScroll} />
        </div>
    );
};

export default TerminalWindow;
