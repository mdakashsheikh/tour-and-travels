/* eslint-disable no-console */
import PDFDocument from "pdfkit"
import AppError from "../errorHelpers/AppError"

export interface IInvoiceData {
    transactionId: string
    bookingDate: Date
    userName: string
    tourTitle: string
    guestCount: number
    totalAmount: number
}

export const generatePdf = async (
    invoiceData: IInvoiceData
): Promise<Buffer> => {
    try {
        const pdfBuffer = await new Promise<Buffer>((resolve, reject) => {
            const doc = new PDFDocument({
                size: "A4",
                margin: 0,
            })

            const chunks: Buffer[] = []

            doc.on("data", (chunk: Buffer) => {
                chunks.push(chunk)
            })

            doc.on("end", () => {
                resolve(Buffer.concat(chunks))
            })

            doc.on("error", reject)

            /*
             * ----------------------------------------
             * COLORS
             * ----------------------------------------
             */
            const colors = {
                primary: "#2563EB",
                primaryDark: "#1E40AF",
                secondary: "#7C3AED",
                success: "#16A34A",
                successLight: "#DCFCE7",
                background: "#F8FAFC",
                card: "#FFFFFF",
                text: "#0F172A",
                muted: "#64748B",
                border: "#E2E8F0",
                lightBlue: "#EFF6FF",
                lightPurple: "#F5F3FF",
                lightGray: "#F1F5F9",
                white: "#FFFFFF",
            }

            const pageWidth = doc.page.width
            const pageHeight = doc.page.height
            const margin = 45
            const contentWidth = pageWidth - margin * 2

            /*
             * ----------------------------------------
             * BACKGROUND
             * ----------------------------------------
             */
            doc
                .rect(0, 0, pageWidth, pageHeight)
                .fill(colors.background)

            /*
             * ----------------------------------------
             * HEADER
             * ----------------------------------------
             */

            // Main header
            doc
                .roundedRect(
                    margin,
                    35,
                    contentWidth,
                    125,
                    18
                )
                .fill(colors.primary)

            // Decorative purple shape
            doc
                .circle(pageWidth - 35, 45, 80)
                .fillOpacity(0.15)
                .fill(colors.white)

            doc
                .circle(pageWidth - 80, 145, 55)
                .fillOpacity(0.1)
                .fill(colors.white)

            doc.fillOpacity(1)

            // Company / brand
            doc
                .font("Helvetica-Bold")
                .fontSize(12)
                .fillColor(colors.white)
                .text("TOUR & TRAVEL", margin + 25, 58)

            // Main title
            doc
                .font("Helvetica-Bold")
                .fontSize(27)
                .fillColor(colors.white)
                .text("BOOKING INVOICE", margin + 25, 78)

            // Subtitle
            doc
                .font("Helvetica")
                .fontSize(10)
                .fillColor("#DBEAFE")
                .text(
                    "Your journey starts here",
                    margin + 27,
                    112
                )

            // Invoice label
            doc
                .font("Helvetica-Bold")
                .fontSize(10)
                .fillColor("#DBEAFE")
                .text(
                    "INVOICE",
                    pageWidth - margin - 110,
                    62,
                    {
                        width: 85,
                        align: "right",
                    }
                )

            // Booking date
            const formattedDate = new Date(
                invoiceData.bookingDate
            ).toLocaleDateString("en-GB", {
                day: "2-digit",
                month: "short",
                year: "numeric",
            })

            doc
                .font("Helvetica")
                .fontSize(9)
                .fillColor(colors.white)
                .text(
                    formattedDate,
                    pageWidth - margin - 110,
                    80,
                    {
                        width: 85,
                        align: "right",
                    }
                )

            /*
             * ----------------------------------------
             * CUSTOMER + PAYMENT SECTION
             * ----------------------------------------
             */

            let currentY = 185

            const cardGap = 15
            const cardWidth = (contentWidth - cardGap) / 2
            const cardHeight = 112

            /*
             * CUSTOMER CARD
             */

            doc
                .roundedRect(
                    margin,
                    currentY,
                    cardWidth,
                    cardHeight
                )
                .fill(colors.card)

            doc
                .roundedRect(
                    margin,
                    currentY,
                    cardWidth,
                    4
                )
                .fill(colors.primary)

            doc
                .font("Helvetica-Bold")
                .fontSize(12)
                .fillColor(colors.text)
                .text(
                    "CUSTOMER INFORMATION",
                    margin + 18,
                    currentY + 18
                )

            doc
                .font("Helvetica")
                .fontSize(9)
                .fillColor(colors.muted)
                .text(
                    "CUSTOMER NAME",
                    margin + 18,
                    currentY + 45
                )

            doc
                .font("Helvetica-Bold")
                .fontSize(11)
                .fillColor(colors.text)
                .text(
                    invoiceData.userName,
                    margin + 18,
                    currentY + 60
                )

            doc
                .font("Helvetica")
                .fontSize(9)
                .fillColor(colors.muted)
                .text(
                    "BOOKING DATE",
                    margin + 18,
                    currentY + 82
                )

            doc
                .font("Helvetica-Bold")
                .fontSize(10)
                .fillColor(colors.text)
                .text(
                    formattedDate,
                    margin + 18,
                    currentY + 95
                )

            /*
             * PAYMENT CARD
             */

            const paymentX = margin + cardWidth + cardGap

            doc
                .roundedRect(
                    paymentX,
                    currentY,
                    cardWidth,
                    cardHeight
                )
                .fill(colors.card)

            doc
                .roundedRect(
                    paymentX,
                    currentY,
                    cardWidth,
                    4
                )
                .fill(colors.secondary)

            doc
                .font("Helvetica-Bold")
                .fontSize(12)
                .fillColor(colors.text)
                .text(
                    "PAYMENT INFORMATION",
                    paymentX + 18,
                    currentY + 18
                )

            doc
                .font("Helvetica")
                .fontSize(8)
                .fillColor(colors.muted)
                .text(
                    "TRANSACTION ID",
                    paymentX + 18,
                    currentY + 45
                )

            doc
                .font("Helvetica-Bold")
                .fontSize(8.5)
                .fillColor(colors.text)
                .text(
                    invoiceData.transactionId,
                    paymentX + 18,
                    currentY + 59,
                    {
                        width: cardWidth - 36,
                        ellipsis: true,
                    }
                )

            doc
                .font("Helvetica")
                .fontSize(9)
                .fillColor(colors.muted)
                .text(
                    "PAYMENT STATUS",
                    paymentX + 18,
                    currentY + 82
                )

            // PAID badge
            doc
                .roundedRect(
                    paymentX + 18,
                    currentY + 93,
                    48,
                    15,
                    7
                )
                .fill(colors.successLight)

            doc
                .font("Helvetica-Bold")
                .fontSize(8)
                .fillColor(colors.success)
                .text(
                    "PAID",
                    paymentX + 18,
                    currentY + 97,
                    {
                        width: 48,
                        align: "center",
                    }
                )

            /*
             * ----------------------------------------
             * BOOKING DETAILS
             * ----------------------------------------
             */

            currentY += cardHeight + 25

            doc
                .font("Helvetica-Bold")
                .fontSize(14)
                .fillColor(colors.text)
                .text(
                    "BOOKING DETAILS",
                    margin,
                    currentY
                )

            doc
                .font("Helvetica")
                .fontSize(9)
                .fillColor(colors.muted)
                .text(
                    "Your booking summary",
                    margin,
                    currentY + 19
                )

            currentY += 43

            /*
             * BOOKING TABLE
             */

            const tableHeight = 115

            doc
                .roundedRect(
                    margin,
                    currentY,
                    contentWidth,
                    tableHeight,
                    12
                )
                .fill(colors.card)

            // Table header
            doc
                .roundedRect(
                    margin,
                    currentY,
                    contentWidth,
                    35,
                    12
                )
                .fill(colors.lightBlue)

            // Cover bottom rounded corners of header
            doc
                .rect(
                    margin,
                    currentY + 20,
                    contentWidth,
                    15
                )
                .fill(colors.lightBlue)

            doc
                .font("Helvetica-Bold")
                .fontSize(9)
                .fillColor(colors.primary)
                .text(
                    "TOUR",
                    margin + 18,
                    currentY + 13
                )

            doc
                .font("Helvetica-Bold")
                .fontSize(9)
                .fillColor(colors.primary)
                .text(
                    "GUESTS",
                    margin + contentWidth - 110,
                    currentY + 13,
                    {
                        width: 90,
                        align: "right",
                    }
                )

            // Tour title
            doc
                .font("Helvetica-Bold")
                .fontSize(12)
                .fillColor(colors.text)
                .text(
                    invoiceData.tourTitle,
                    margin + 18,
                    currentY + 58,
                    {
                        width: contentWidth - 150,
                    }
                )

            // Guest count
            doc
                .font("Helvetica-Bold")
                .fontSize(13)
                .fillColor(colors.primary)
                .text(
                    `${invoiceData.guestCount}`,
                    margin + contentWidth - 110,
                    currentY + 57,
                    {
                        width: 90,
                        align: "right",
                    }
                )

            doc
                .font("Helvetica")
                .fontSize(9)
                .fillColor(colors.muted)
                .text(
                    invoiceData.guestCount === 1
                        ? "Guest"
                        : "Guests",
                    margin + contentWidth - 110,
                    currentY + 76,
                    {
                        width: 90,
                        align: "right",
                    }
                )

            /*
             * ----------------------------------------
             * TOTAL SECTION
             * ----------------------------------------
             */

            currentY += tableHeight + 25

            const totalHeight = 90

            doc
                .roundedRect(
                    margin,
                    currentY,
                    contentWidth,
                    totalHeight,
                    14
                )
                .fill(colors.primaryDark)

            // Small accent
            doc
                .roundedRect(
                    margin,
                    currentY,
                    6,
                    totalHeight,
                    3
                )
                .fill(colors.secondary)

            doc
                .font("Helvetica")
                .fontSize(10)
                .fillColor("#BFDBFE")
                .text(
                    "TOTAL AMOUNT PAID",
                    margin + 25,
                    currentY + 22
                )

            doc
                .font("Helvetica-Bold")
                .fontSize(25)
                .fillColor(colors.white)
                .text(
                    `BDT ${invoiceData.totalAmount.toFixed(2)}`,
                    margin + 25,
                    currentY + 40
                )

            // Payment confirmed
            doc
                .roundedRect(
                    pageWidth - margin - 125,
                    currentY + 27,
                    100,
                    32,
                    16
                )
                .fill(colors.success)

            doc
                .font("Helvetica-Bold")
                .fontSize(9)
                .fillColor(colors.white)
                .text(
                    "PAYMENT PAID",
                    pageWidth - margin - 125,
                    currentY + 38,
                    {
                        width: 100,
                        align: "center",
                        
                    }
                )

            /*
             * ----------------------------------------
             * FOOTER
             * ----------------------------------------
             */

            const footerY = pageHeight - 100

            doc
                .moveTo(margin, footerY)
                .lineTo(
                    pageWidth - margin,
                    footerY
                )
                .lineWidth(1)
                .strokeColor(colors.border)
                .stroke()

            doc
                .font("Helvetica-Bold")
                .fontSize(11)
                .fillColor(colors.primary)
                .text(
                    "Thank you for booking with us!",
                    margin,
                    footerY + 18,
                    {
                        width: contentWidth,
                        align: "center",
                    }
                )

            doc
                .font("Helvetica")
                .fontSize(8.5)
                .fillColor(colors.muted)
                .text(
                    "We hope you have an amazing journey.",
                    margin,
                    footerY + 37,
                    {
                        width: contentWidth,
                        align: "center",
                    }
                )

            doc
                .fontSize(7.5)
                .fillColor("#94A3B8")
                .text(
                    "This is a computer-generated invoice and does not require a signature.",
                    margin,
                    footerY + 58,
                    {
                        width: contentWidth,
                        align: "center",
                    }
                )

            doc.end()
        })

        return pdfBuffer
    } catch (error: unknown) {
        console.error("PDF Creation Error:", error)

        const message =
            error instanceof Error
                ? error.message
                : "Unknown error occurred"

        throw new AppError(
            500,
            `PDF Creation Error! ${message}`
        )
    }
}