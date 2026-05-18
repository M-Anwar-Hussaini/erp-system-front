// @ts-nocheck
import { useEffect, useMemo, useRef } from "react";

/* --------------------------------
   Utils
-------------------------------- */

const normalizeInput = (input = "") =>
  String(input)
    .trim()
    .replace(/[۰-۹]/g, d => "۰۱۲۳۴۵۶۷۸۹".indexOf(d))
    .replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d))
    .replace(/\s+/g, "");

const BARCODE_PATTERNS = [
  /^\d{8}$/,          // EAN-8
  /^\d{12}$/,         // UPC-A
  /^\d{13}$/,         // EAN-13
  /^\d{14}$/,         // ITF-14
  /^\d{15,18}$/,      // GS1 / logistics
  /^[A-Z0-9\-\. ]{4,}$/i, // Code 39
  /^[\x20-\x7E]{4,}$/ // Code 128 (ASCII)
];

const isBarcodeValue = (v) =>
  BARCODE_PATTERNS.some(r => r.test(v));

const isQRCodeValue = (v) => {
  if (v.startsWith("http://") || v.startsWith("https://")) return true;
  if (v.startsWith("{") && v.endsWith("}")) return true; // JSON
  if (v.length > 20 && !/^\d+$/.test(v)) return true;
  return false;
};

/* --------------------------------
   Component
-------------------------------- */

export default function ChooseProductService({
  products,
  query,
  setSelected,
  setQuery,
  setIsOpen,
  setActiveIndex,
  setshowSellAmountModel,
  autoSelectRef,
  isOpen,
  activeIndex,
  setselectCustomerflg,
  inputRef,
}) {
  /* --------------------------------
     Scanner detection (FAST)
  -------------------------------- */
  const lastKeyTime = useRef(0);
  const scanSpeed = useRef([]);

  useEffect(() => {
    const handler = (e) => {
      const now = performance.now();
      const delta = now - lastKeyTime.current;
      lastKeyTime.current = now;

      if (delta < 35) scanSpeed.current.push(delta);
      else scanSpeed.current = [];

      if (e.key === "Enter") scanSpeed.current = [];
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const isScannerInput = () =>
    scanSpeed.current.length >= 5;

  /* --------------------------------
     Input classification
  -------------------------------- */
  const inputType = useMemo(() => {
    const v = normalizeInput(query);
    if (!v) return "empty";
    if (isBarcodeValue(v)) return "barcode";
    if (isQRCodeValue(v)) return "qrcode";
    return "manual";
  }, [query]);

  /* --------------------------------
     Filtering
  -------------------------------- */
  const filtered = useMemo(() => {
    if (!query) return products.slice(0, 10);

    const v = normalizeInput(query).toLowerCase();

    return products.filter(p =>
      p.barcode === v ||
      String(p.id) === v ||
      p.name.toLowerCase().includes(v)
    );
  }, [query, products]);

  /* --------------------------------
     Ranking
  -------------------------------- */
  const results = useMemo(() => {
    if (!query) return filtered;

    const v = normalizeInput(query);

    return filtered
      .map(p => ({
        ...p,
        _score:
          (p.barcode === v ? 100 : 0) +
          (String(p.id) === v ? 90 : 0) +
          (p.name.toLowerCase() === v.toLowerCase() ? 80 : 0) +
          (p.name.toLowerCase().startsWith(v.toLowerCase()) ? 50 : 0),
      }))
      .sort((a, b) => b._score - a._score)
      .slice(0, 10);
  }, [filtered, query]);

  /* --------------------------------
     Auto-select (barcode only)
  -------------------------------- */
  useEffect(() => {
    clearTimeout(autoSelectRef.current);

    if (
      inputType !== "barcode" ||
      !isScannerInput() ||
      filtered.length !== 1
    )
      return;

    autoSelectRef.current = setTimeout(() => {
      setSelected(filtered[0]);
      setQuery("");
      setIsOpen(false);
      setActiveIndex(-1);
      setshowSellAmountModel(true);
    }, 40); // ultra-fast

    return () => clearTimeout(autoSelectRef.current);
  }, [inputType, filtered]);

  /* --------------------------------
     Keyboard navigation
  -------------------------------- */
  const handleKeyDown = (e) => {
    if (!isOpen) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex(i => (i + 1) % results.length);
    }

    if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex(i =>
        i <= 0 ? results.length - 1 : i - 1
      );
    }

    if (e.key === "Enter" && activeIndex >= 0) {
      const item = results[activeIndex];
      setSelected(item);
      setQuery("");
      setIsOpen(false);
      setselectCustomerflg(true);
      setActiveIndex(-1);
      setshowSellAmountModel(true);
    }

    if (["Escape", "Delete"].includes(e.key)) {
      setIsOpen(false);
      setQuery("");
      setActiveIndex(-1);
    }
  };


const escapeRegExp = (s) =>
  s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const highlightMatch = (text, query) => {
  if (!query) return text;

  const safe = escapeRegExp(query);
  const regex = new RegExp(`(${safe})`, "ig");

  return text.split(regex).map((p, i) =>
    p.toLowerCase() === query.toLowerCase() ? (
      <span key={i} className="font-semibold text-sky-500">
        {p}
      </span>
    ) : (
      p
    )
  );
};



  /* --------------------------------
     Global focus (/)
  -------------------------------- */
  useEffect(() => {
    const h = (e) => {
      if (
        ["INPUT", "TEXTAREA"].includes(
          document.activeElement.tagName
        )
      )
        return;

      if (e.key === "/") {
        e.preventDefault();
        inputRef.current?.focus();
        setIsOpen(true);
      }
    };

    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, []);

  return {
    handleKeyDown,
    results,
    highlightMatch,
    inputType, // barcode | qrcode | manual
  };
}
