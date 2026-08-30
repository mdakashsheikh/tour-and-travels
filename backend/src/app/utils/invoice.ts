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
                margin: 50,
            })

            const chunks: Buffer[] = []

            doc.on("data", (chunk: Buffer) => {
                chunks.push(chunk)
            })

            doc.on("end", () => {
                resolve(Buffer.concat(chunks))
            })

            doc.on("error", reject)

            const formattedDate = new Date(
                invoiceData.bookingDate
            ).toLocaleDateString("en-GB", {
                day: "2-digit",
                month: "long",
                year: "numeric",
            })

            /*
            * Header
            */
            doc
                .font("Helvetica-Bold")
                .fontSize(24)
                .text("BOOKING INVOICE", {
                    align: "center",
                })

            doc.moveDown(2)

            /*
            * Customer Information
            */
            doc
                .font("Helvetica-Bold")
                .fontSize(13)
                .text("Customer Information")

            doc.moveDown(0.5)

            doc
                .font("Helvetica")
                .fontSize(11)
                .text(`Name: ${invoiceData.userName}`)
                .text(`Booking Date: ${formattedDate}`)

            doc.moveDown(1.5)

            /*
            * Payment Information
            */
            doc
                .font("Helvetica-Bold")
                .fontSize(13)
                .text("Payment Information")

            doc.moveDown(0.5)

            doc
                .font("Helvetica")
                .fontSize(11)
                .text(`Transaction ID: ${invoiceData.transactionId}`)
                .text("Payment Status: PAID")

            doc.moveDown(1.5)

            /*
            * Booking Information
            */
            doc
                .font("Helvetica-Bold")
                .fontSize(13)
                .text("Booking Details")

            doc.moveDown(0.5)

            doc
                .font("Helvetica")
                .fontSize(11)
                .text(`Tour: ${invoiceData.tourTitle}`)
                .text(`Number of Guests: ${invoiceData.guestCount}`)

            doc.moveDown(1.5)

            /*
            * Total Amount
            */
            doc
                .font("Helvetica-Bold")
                .fontSize(15)
                .text(
                    `Total Amount: BDT ${invoiceData.totalAmount.toFixed(2)}`,
                    {
                        align: "right",
                    }
                )

            doc.moveDown(3)

            /*
            * Footer
            */
            doc
                .font("Helvetica")
                .fontSize(11)
                .text(
                    "Thank you for booking with us!",
                    {
                        align: "center",
                    }
                )

            doc.moveDown(0.5)

            doc
                .fontSize(9)
                .text(
                    "This is a computer-generated invoice and does not require a signature.",
                    {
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
