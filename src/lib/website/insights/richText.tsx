import type { ReactNode } from "react";

function normalizeText(text: string) {
    return (text || "").replace(/\r\n/g, "\n").trim();
}

function isSafeHref(href: string) {
    const value = href.trim();
    if (!value) return false;

    return (
        /^https?:\/\//i.test(value) ||
        /^mailto:/i.test(value) ||
        /^tel:/i.test(value) ||
        value.startsWith("/") ||
        value.startsWith("#")
    );
}

function renderInline(text: string, keyPrefix: string) {
    const nodes: ReactNode[] = [];
    const tokenRegex =
        /\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*|==([^=]+)==|\*([^*\n]+)\*|<u>(.*?)<\/u>/gi;
    let lastIndex = 0;
    let matchIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = tokenRegex.exec(text)) !== null) {
        if (match.index > lastIndex) {
            nodes.push(text.slice(lastIndex, match.index));
        }

        const [
            fullMatch,
            linkLabel,
            linkHref,
            boldText,
            highlightText,
            italicText,
            underlineText,
        ] = match;
        const key = `${keyPrefix}-${matchIndex}`;

        if (linkLabel && linkHref) {
            const href = linkHref.trim();

            if (isSafeHref(href)) {
                const external = /^https?:\/\//i.test(href);
                nodes.push(
                    <a
                        key={key}
                        href={href}
                        className="font-medium text-mk-navy underline underline-offset-4"
                        target={external ? "_blank" : undefined}
                        rel={external ? "noreferrer noopener" : undefined}
                    >
                        {linkLabel}
                    </a>
                );
            } else {
                nodes.push(linkLabel);
            }
        } else if (boldText) {
            nodes.push(
                <strong key={key} className="font-semibold text-mk-navy">
                    {boldText}
                </strong>
            );
        } else if (highlightText) {
            nodes.push(
                <mark
                    key={key}
                    className="mk-marked text-mk-navy"
                >
                    {highlightText}
                </mark>
            );
        } else if (italicText) {
            nodes.push(
                <em key={key} className="italic text-mk-muted">
                    {italicText}
                </em>
            );
        } else if (underlineText) {
            nodes.push(
                <span
                    key={key}
                    className="underline underline-offset-4"
                >
                    {underlineText}
                </span>
            );
        } else {
            nodes.push(fullMatch);
        }

        lastIndex = match.index + fullMatch.length;
        matchIndex += 1;
    }

    if (lastIndex < text.length) {
        nodes.push(text.slice(lastIndex));
    }

    return nodes.length ? nodes : [text];
}

function renderLines(lines: string[], keyPrefix: string) {
    const nodes: ReactNode[] = [];

    lines.forEach((line, index) => {
        if (index > 0) nodes.push(<br key={`${keyPrefix}-br-${index}`} />);
        nodes.push(...renderInline(line, `${keyPrefix}-line-${index}`));
    });

    return nodes;
}

export type InsightHeading = { id: string; label: string };

/** Sections of an article are h2, so they follow the page title directly, whichever level its author began at. */
function renderHeading(level: number, first: number, text: string, key: string, headings?: InsightHeading[]) {
    if (level > 2) {
        const Minor = first === 1 ? "h4" : first === 2 ? "h3" : "h2";
        return (
            <Minor key={key} className="mt-8 text-lg font-medium leading-snug text-mk-navy">
                {renderInline(text, key)}
            </Minor>
        );
    }
    const id = `section-${key.replace("block-", "")}`;
    headings?.push({ id, label: stripInsightFormatting(text) });
    const Heading = level <= first ? "h2" : "h3";
    return (
        <Heading key={key} id={id} className="mt-12 scroll-mt-28 text-2xl leading-snug text-mk-navy lg:text-[1.75rem]">
            {renderInline(text, key)}
        </Heading>
    );
}

function getHeadingMatch(line: string) {
    return line.match(/^(#{1,3})\s+(.+)$/);
}

function isBulletLine(line: string) {
    return /^(-|\*|\u2022)\s+/.test(line);
}

function isOrderedListLine(line: string) {
    return /^\d+\.\s+/.test(line);
}

function isQuoteLine(line: string) {
    return /^>\s+/.test(line);
}

function isStructuredLine(line: string) {
    return Boolean(
        getHeadingMatch(line) ||
        isBulletLine(line) ||
        isOrderedListLine(line) ||
        isQuoteLine(line)
    );
}

export function stripInsightFormatting(text: string) {
    return normalizeText(text)
        .replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1")
        .replace(/<u>(.*?)<\/u>/gi, "$1")
        .replace(/\*\*(.*?)\*\*/g, "$1")
        .replace(/==(.*?)==/g, "$1")
        .replace(/\*(.*?)\*/g, "$1")
        .replace(/^#{1,3}\s+/gm, "")
        .replace(/^(-|\*|\u2022)\s+/gm, "")
        .replace(/^\d+\.\s+/gm, "")
        .replace(/^>\s+/gm, "");
}

/** Renders an article. Pass `headings` to collect its sections for a contents list. */
export function renderInsightRichText(text: string, headings?: InsightHeading[]) {
    const normalized = normalizeText(text);
    if (!normalized) return null;

    const lines = normalized.split("\n");
    const nodes: ReactNode[] = [];
    let index = 0;
    let blockIndex = 0;
    let first = 0;

    while (index < lines.length) {
        const currentLine = lines[index]?.trim() || "";

        if (!currentLine) {
            index += 1;
            continue;
        }

        const key = `block-${blockIndex}`;
        const headingMatch = getHeadingMatch(currentLine);

        if (headingMatch) {
            first ||= headingMatch[1].length;
            nodes.push(renderHeading(headingMatch[1].length, first, headingMatch[2].trim(), key, headings));
            index += 1;
            blockIndex += 1;
            continue;
        }

        if (isBulletLine(currentLine)) {
            const bulletLines: string[] = [];

            while (index < lines.length && isBulletLine(lines[index].trim())) {
                bulletLines.push(lines[index].trim());
                index += 1;
            }

            nodes.push(
                <ul key={key} className="mt-5 space-y-3">
                    {bulletLines.map((line, lineIndex) => {
                        const item = line.replace(/^(-|\*|\u2022)\s+/, "");
                        return (
                            <li key={`${key}-li-${lineIndex}`} className="flex items-start gap-3">
                                <span aria-hidden="true" className="mt-[0.7em] h-1.5 w-1.5 shrink-0 bg-mk-navy" />
                                <span>
                                    {renderInline(item, `${key}-item-${lineIndex}`)}
                                </span>
                            </li>
                        );
                    })}
                </ul>
            );
            blockIndex += 1;
            continue;
        }

        if (isOrderedListLine(currentLine)) {
            const orderedLines: string[] = [];

            while (index < lines.length && isOrderedListLine(lines[index].trim())) {
                orderedLines.push(lines[index].trim());
                index += 1;
            }

            nodes.push(
                <ol
                    key={key}
                    className="mt-6 list-decimal space-y-3 pl-6 marker:font-medium"
                >
                    {orderedLines.map((line, lineIndex) => {
                        const item = line.replace(/^\d+\.\s+/, "");
                        return (
                            <li key={`${key}-ol-${lineIndex}`} className="pl-1 text-mk-muted">
                                {renderInline(item, `${key}-ordered-${lineIndex}`)}
                            </li>
                        );
                    })}
                </ol>
            );
            blockIndex += 1;
            continue;
        }

        if (isQuoteLine(currentLine)) {
            const quoteLines: string[] = [];

            while (index < lines.length && isQuoteLine(lines[index].trim())) {
                quoteLines.push(lines[index].trim().replace(/^>\s+/, ""));
                index += 1;
            }

            nodes.push(
                <blockquote
                    key={key}
                    className="mt-8 border-l-4 border-mk-navy bg-mk-field px-6 py-5"
                >
                    <div className="leading-relaxed text-mk-muted">
                        {renderLines(quoteLines, `${key}-quote`)}
                    </div>
                </blockquote>
            );
            blockIndex += 1;
            continue;
        }

        const paragraphLines: string[] = [];

        while (index < lines.length) {
            const line = lines[index]?.trim() || "";

            if (!line) {
                index += 1;
                break;
            }

            if (paragraphLines.length > 0 && isStructuredLine(line)) {
                break;
            }

            paragraphLines.push(line);
            index += 1;
        }

        const block = paragraphLines.join("\n");
        const maybeLegacyHeading =
            paragraphLines.length === 1 &&
            block.length <= 70 &&
            block.split(" ").length <= 8;

        if (maybeLegacyHeading) {
            first ||= 1;
            nodes.push(renderHeading(1, first, block, key, headings));
            blockIndex += 1;
            continue;
        }

        nodes.push(
            <p key={key} className="mt-5 leading-relaxed text-mk-muted">
                {renderLines(paragraphLines, key)}
            </p>
        );
        blockIndex += 1;
    }

    return nodes;
}
