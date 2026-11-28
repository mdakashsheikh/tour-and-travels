"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generatePdf = void 0;
/* eslint-disable no-console */
const pdfkit_1 = __importDefault(require("pdfkit"));
const AppError_1 = __importDefault(require("../errorHelpers/AppError"));
// Same palette as the frontend (globals.css / Tailwind emerald + amber).
const colors = {
    ink: "#0B2B2C",
    inkSoft: "#12403F",
    emerald: "#059669",
    emeraldLight: "#D1FAE5",
    amber: "#FBBF24",
    sand: "#FAF8F3",
    text: "#0F172A",
    muted: "#64748B",
    subtle: "#94A3B8",
    border: "#E2E8F0",
    white: "#FFFFFF",
};
const formatMoney = (value) => `BDT ${value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
})}`;
const formatDate = (value) => new Date(value).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
});
const generatePdf = (invoiceData) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        return yield new Promise((resolve, reject) => {
            const doc = new pdfkit_1.default({
                size: "A4",
                margin: 0,
                info: {
                    Title: `Invoice ${invoiceData.transactionId}`,
                    Author: "Tour & Travel",
                },
            });
            const chunks = [];
            doc.on("data", (chunk) => chunks.push(chunk));
            doc.on("end", () => resolve(Buffer.concat(chunks)));
            doc.on("error", reject);
            const pageWidth = doc.page.width;
            const pageHeight = doc.page.height;
            const margin = 50;
            const contentWidth = pageWidth - margin * 2;
            const right = pageWidth - margin;
            const bookingDate = formatDate(invoiceData.bookingDate);
            const guests = Math.max(1, invoiceData.guestCount);
            const unitPrice = invoiceData.totalAmount / guests;
            const label = (text, x, y, options = {}) => doc
                .font("Helvetica-Bold")
                .fontSize(7.5)
                .fillColor(colors.subtle)
                .text(text.toUpperCase(), x, y, Object.assign({ characterSpacing: 1 }, options));
            const value = (text, x, y, options = {}, size = 10.5) => doc
                .font("Helvetica-Bold")
                .fontSize(size)
                .fillColor(colors.text)
                .text(text, x, y, options);
            /*
             * HEADER BAND
             */
            const headerHeight = 150;
            doc.rect(0, 0, pageWidth, headerHeight).fill(colors.ink);
            // Soft decorative circles
            doc.save();
            doc.rect(0, 0, pageWidth, headerHeight).clip();
            doc.circle(pageWidth - 40, -10, 120).fillOpacity(0.08).fill(colors.emerald);
            doc.circle(pageWidth - 150, headerHeight + 10, 60).fillOpacity(0.06).fill(colors.amber);
            doc.restore();
            // Amber accent stripe
            doc.rect(0, headerHeight, pageWidth, 4).fill(colors.amber);
            // Brand mark: tilted emerald tile with a small plane glyph
            doc.save();
            doc.rotate(-8, { origin: [margin + 17, 62] });
            doc.roundedRect(margin, 45, 34, 34, 9).fill(colors.emerald);
            doc.restore();
            doc
                .save()
                .translate(margin + 9, 53)
                .scale(0.7)
                .path("M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z")
                .fill(colors.white)
                .restore();
            doc
                .font("Helvetica-Bold")
                .fontSize(16)
                .fillColor(colors.white)
                .text("Tour ", margin + 46, 48, { continued: true })
                .fillColor(colors.amber)
                .text("& ", { continued: true })
                .fillColor(colors.white)
                .text("Travel");
            doc
                .font("Helvetica")
                .fontSize(8.5)
                .fillColor("#A7F3D0")
                .text("Guided tours across Bangladesh", margin + 46, 68);
            // Invoice title (right)
            doc
                .font("Helvetica-Bold")
                .fontSize(30)
                .fillColor(colors.white)
                .text("INVOICE", margin, 42, { width: contentWidth, align: "right", characterSpacing: 2 });
            doc
                .font("Helvetica")
                .fontSize(9)
                .fillColor("#CBD5E1")
                .text(`Issued ${bookingDate}`, margin, 80, { width: contentWidth, align: "right" });
            // Paid pill
            const pillWidth = 62;
            doc.roundedRect(right - pillWidth, 100, pillWidth, 20, 10).fill(colors.emerald);
            doc
                .font("Helvetica-Bold")
                .fontSize(8.5)
                .fillColor(colors.white)
                .text("PAID", right - pillWidth, 106, { width: pillWidth, align: "center", characterSpacing: 1.5 });
            /*
             * BILLED TO / INVOICE DETAILS
             */
            let y = headerHeight + 40;
            const colWidth = (contentWidth - 30) / 2;
            const col2 = margin + colWidth + 30;
            label("Billed to", margin, y);
            value(invoiceData.userName, margin, y + 15, { width: colWidth }, 13);
            doc
                .font("Helvetica")
                .fontSize(9)
                .fillColor(colors.muted)
                .text("Thank you for travelling with us.", margin, doc.y + 4, { width: colWidth });
            const leftBottom = doc.y;
            label("Transaction ID", col2, y);
            value(invoiceData.transactionId, col2, y + 15, { width: colWidth }, 9.5);
            label("Booking date", col2, doc.y + 12);
            value(bookingDate, col2, doc.y + 4, { width: colWidth });
            label("Payment method", col2, doc.y + 12);
            value("SSLCommerz", col2, doc.y + 4, { width: colWidth });
            y = Math.max(leftBottom, doc.y) + 35;
            /*
             * LINE ITEMS TABLE
             */
            const amountCol = { x: right - 16 - 110, w: 110 };
            const unitCol = { x: amountCol.x - 120, w: 110 };
            const qtyCol = { x: unitCol.x - 60, w: 50 };
            const cols = {
                desc: { x: margin + 16, w: qtyCol.x - margin - 16 - 12 },
                qty: qtyCol,
                unit: unitCol,
                amount: amountCol,
            };
            doc.roundedRect(margin, y, contentWidth, 30, 8).fill(colors.sand);
            const headY = y + 11;
            label("Description", cols.desc.x, headY);
            label("Guests", cols.qty.x, headY, { width: cols.qty.w, align: "center" });
            label("Price / person", cols.unit.x, headY, { width: cols.unit.w, align: "right" });
            label("Amount", cols.amount.x, headY, { width: cols.amount.w, align: "right" });
            y += 46;
            doc.font("Helvetica-Bold").fontSize(11);
            const titleHeight = doc.heightOfString(invoiceData.tourTitle, { width: cols.desc.w });
            value(invoiceData.tourTitle, cols.desc.x, y, { width: cols.desc.w }, 11);
            doc
                .font("Helvetica")
                .fontSize(8.5)
                .fillColor(colors.muted)
                .text("Guided tour package", cols.desc.x, y + titleHeight + 3, { width: cols.desc.w });
            doc.font("Helvetica").fontSize(10.5).fillColor(colors.text);
            doc.text(`${guests}`, cols.qty.x, y, { width: cols.qty.w, align: "center" });
            doc.text(formatMoney(unitPrice), cols.unit.x, y, { width: cols.unit.w, align: "right" });
            value(formatMoney(invoiceData.totalAmount), cols.amount.x, y, { width: cols.amount.w, align: "right" });
            y = Math.max(doc.y, y + titleHeight + 16) + 18;
            doc.moveTo(margin, y).lineTo(right, y).lineWidth(0.8).strokeColor(colors.border).stroke();
            /*
             * TOTALS
             */
            y += 18;
            const totalsX = right - 230;
            const totalsW = 230;
            const totalsRow = (name, amount) => {
                doc.font("Helvetica").fontSize(9.5).fillColor(colors.muted).text(name, totalsX, y);
                doc.font("Helvetica").fontSize(9.5).fillColor(colors.text).text(amount, totalsX, y, { width: totalsW, align: "right" });
                y += 20;
            };
            totalsRow("Subtotal", formatMoney(invoiceData.totalAmount));
            totalsRow("Taxes & fees", formatMoney(0));
            y += 6;
            doc.roundedRect(totalsX - 14, y, totalsW + 14, 52, 10).fill(colors.ink);
            doc.rect(totalsX - 14, y + 10, 4, 32).fill(colors.amber);
            doc
                .font("Helvetica-Bold")
                .fontSize(7.5)
                .fillColor("#A7F3D0")
                .text("TOTAL PAID", totalsX + 4, y + 13, { characterSpacing: 1 });
            doc
                .font("Helvetica-Bold")
                .fontSize(17)
                .fillColor(colors.white)
                .text(formatMoney(invoiceData.totalAmount), totalsX, y + 18, { width: totalsW - 14, align: "right" });
            // "PAID" stamp on the left of the totals block
            const stampX = margin + 70;
            const stampY = y - 10;
            doc.save();
            doc.rotate(-12, { origin: [stampX, stampY] });
            doc.roundedRect(stampX - 58, stampY - 22, 116, 44, 8).lineWidth(2).strokeOpacity(0.55).strokeColor(colors.emerald).stroke();
            doc
                .font("Helvetica-Bold")
                .fontSize(22)
                .fillOpacity(0.55)
                .fillColor(colors.emerald)
                .text("PAID", stampX - 58, stampY - 11, { width: 116, align: "center", characterSpacing: 4 });
            doc.restore();
            /*
             * NOTE
             */
            y += 90;
            doc.roundedRect(margin, y, contentWidth, 58, 10).fill(colors.emeraldLight);
            doc
                .font("Helvetica-Bold")
                .fontSize(10)
                .fillColor("#065F46")
                .text("Your booking is confirmed", margin + 18, y + 14);
            doc
                .font("Helvetica")
                .fontSize(8.5)
                .fillColor("#047857")
                .text("Please keep this invoice and show it to your tour guide on the day of departure. Your transaction ID is your booking reference.", margin + 18, y + 29, { width: contentWidth - 36 });
            /*
             * FOOTER
             */
            const footerY = pageHeight - 80;
            doc.moveTo(margin, footerY).lineTo(right, footerY).lineWidth(0.8).strokeColor(colors.border).stroke();
            doc
                .font("Helvetica-Bold")
                .fontSize(10)
                .fillColor(colors.ink)
                .text("Thank you for booking with us!", margin, footerY + 16, { width: contentWidth, align: "center" });
            doc
                .font("Helvetica")
                .fontSize(7.5)
                .fillColor(colors.subtle)
                .text("This is a computer-generated invoice and does not require a signature.", margin, footerY + 33, { width: contentWidth, align: "center" });
            doc.rect(0, pageHeight - 8, pageWidth, 8).fill(colors.ink);
            doc.rect(0, pageHeight - 8, pageWidth * 0.3, 8).fill(colors.emerald);
            doc.end();
        });
    }
    catch (error) {
        console.error("PDF Creation Error:", error);
        const message = error instanceof Error
            ? error.message
            : "Unknown error occurred";
        throw new AppError_1.default(500, `PDF Creation Error! ${message}`);
    }
});
exports.generatePdf = generatePdf;
