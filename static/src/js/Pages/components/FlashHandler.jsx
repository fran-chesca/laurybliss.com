// resources/js/Components/FlashHandler.jsx
import React, { useEffect, useRef } from "react";
import { usePage } from "@inertiajs/react";
import toast, { Toaster } from "react-hot-toast";

const normalize = (maybeArr) => {
    if (!maybeArr) return [];
    if (Array.isArray(maybeArr)) return maybeArr.filter(Boolean);
    if (typeof maybeArr === "string") return [maybeArr];
    return [];
};

const LOGIN_SUCCESS_TEXTS = ["Login successful!"];
const LOGOUT_SUCCESS_TEXTS = ["Logout successful!", "Logged out successfully", "You are now logged out"];

const isHomepage = (pageUrl) => {
    try {
        const url = new URL(pageUrl, window.location.origin);
        return url.pathname === "/" || url.pathname === "";
    } catch {
        return window.location.pathname === "/" || window.location.pathname === "";
    }
};

function matchWhitelist(msg) {
    if (!msg || typeof msg !== "string") return false;
    const normalized = msg.trim().toLowerCase();
    return LOGIN_SUCCESS_TEXTS.some(s => normalized === s.toLowerCase())
        || LOGOUT_SUCCESS_TEXTS.some(s => normalized === s.toLowerCase());
}

export default function FlashHandler() {
    const page = usePage();
    const flash = page.props?.flash;
    const shownRef = useRef(false);

    useEffect(() => {
        if (shownRef.current) return;
        if (!isHomepage(page.url)) return;

        const successes = normalize(flash?.success);
        const infos = normalize(flash?.info);
        const candidates = [...successes, ...infos];

        candidates.forEach((msg) => {
            if (matchWhitelist(msg)) toast.success(msg);
        });

        shownRef.current = true;
    }, [page.url, flash]);

    return <Toaster position="top-center" />;
}
