/* eslint-disable no-console */
/* eslint-disable @typescript-eslint/no-explicit-any */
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

export const generatePdf = async(invoiceData: IInvoiceData): Promise<Buffer<ArrayBuffer>> => {
    try {
        return new Promise((resolve, reject) => {
            const doc = new PDFDocument({ size: "A4", margin: 50 })
            const buffer: Uint8Array[] = [];
            
            doc.on("data", (chunk) => buffer.push(chunk))
            doc.on("end", () => resolve(Buffer.concat(buffer)))
            doc.on("error", (err) => reject(err))
            
            // PDF Content
            doc.fontSize(20).text("Invoice", { align: "center" })
            doc.moveDown()
            doc.fontSize(14).text(`Transaction Id: ${invoiceData.transactionId}`)
            doc.text(`Booking Date: ${invoiceData.bookingDate}`)
            doc.text(`Customer: ${invoiceData.userName}`)
            
            doc.moveDown()
            
            doc.text(`Tour: ${invoiceData.tourTitle}`)
            doc.text(`Guest: ${invoiceData.guestCount}`)
            doc.text(`Total Amount: ${invoiceData.totalAmount.toFixed(2)}`)
            
            doc.fontSize(20).text("Thank you for booking with us!", { align: "center" })
            
            doc.end()
        })
    } catch (error: any) {
        console.log(error)
        throw new AppError(401, `Pdf Creation Error! ${error.message}`)
    }
}