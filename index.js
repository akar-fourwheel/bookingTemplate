
import puppeteer from 'puppeteer';
import path from 'path';
import fs from 'fs/promises';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const generateSimplePDF = async () => {
    const htmlPath = path.join(__dirname, 'template.html');
    const html = await fs.readFile(htmlPath, 'utf8');

    const browser = await puppeteer.launch({
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'networkidle0' });

    await page.pdf({
        path: 'output.pdf', // <- PDF will be saved in project root
        format: 'A4',
        printBackground: true,
        scale : 0.82,
        margin: {
            top:'5mm',
            bottom: '5mm',
            left: '5mm',
            right: '5mm'
        }
    });

    console.log('✅ PDF generated: output.pdf');

    await browser.close();
};

generateSimplePDF();
















// import puppeteer from "puppeteer";
// import os from "os";
// import path from "path";
// import { fileURLToPath } from "url";
// import { serviceAccountAuth } from "../services/googleSecurityHeader.js";
// import { google } from "googleapis";
// import randomID from '../mixins/randomID.js';
// import { Readable } from "stream";
// import fs from "fs/promises";
// import sendWhatsapp from "./sendWhatsApp.js";
// import Handlebars from "handlebars";
// import pool from '../config/db.js';

// // Register ifCond helper globally
// Handlebars.registerHelper("ifCond", function (v1, operator, v2, options) {
//     switch (operator) {
//         case "==": return v1 == v2 ? options.fn(this) : options.inverse(this);
//         case "===": return v1 === v2 ? options.fn(this) : options.inverse(this);
//         case "!=": return v1 != v2 ? options.fn(this) : options.inverse(this);
//         case "!==": return v1 !== v2 ? options.fn(this) : options.inverse(this);
//         case "<": return v1 < v2 ? options.fn(this) : options.inverse(this);
//         case "<=": return v1 <= v2 ? options.fn(this) : options.inverse(this);
//         case ">": return v1 > v2 ? options.fn(this) : options.inverse(this);
//         case ">=": return v1 >= v2 ? options.fn(this) : options.inverse(this);
//         case "&&": return v1 && v2 ? options.fn(this) : options.inverse(this);
//         case "||": return v1 || v2 ? options.fn(this) : options.inverse(this);
//         default: return options.inverse(this);
//     }
// });

// let browserInstance;

// const getBrowser = async () => {
//     if (!browserInstance) {
//         let launchOptions = {
//             headless: true,
//             args: [],
//         };

//         // Use minimal args on Windows, full args on Linux/Render
//         if (os.platform() === "win32") {
//             launchOptions.args = [];
//         } else {
//             launchOptions.args = [
//                 "--no-sandbox",
//                 "--disable-setuid-sandbox",
//                 "--disable-dev-shm-usage",
//                 "--disable-accelerated-2d-canvas",
//                 "--no-first-run",
//                 "--no-zygote",
//                 "--single-process",
//                 "--disable-gpu"
//             ];
//         }

//         // Try different Chrome paths for Render
//         if (process.env.PUPPETEER_EXECUTABLE_PATH) {
//             launchOptions.executablePath = process.env.PUPPETEER_EXECUTABLE_PATH;
//         } else if (process.env.RENDER) {
//             // For Render platform, try multiple possible paths
//             const possiblePaths = [
//                 "/opt/render/project/node_modules/puppeteer/.local-chromium/linux-*/chrome-linux/chrome",
//                 "/opt/render/project/.cache/puppeteer/chrome/linux-*/chrome-linux64/chrome",
//                 "/opt/render/project/.cache/puppeteer/chrome/linux-*/chrome-linux/chrome",
//                 "/usr/bin/chromium-browser",
//                 "/usr/bin/chromium",
//                 "/usr/bin/google-chrome",
//                 "/usr/bin/google-chrome-stable"
//             ];

//             let chromePath = null;
//             const { execSync } = await import('child_process');

//             // Try to find Chrome using 'which' command
//             try {
//                 chromePath = execSync('which google-chrome-stable').toString().trim();
//             } catch (e) {
//                 try {
//                     chromePath = execSync('which chromium').toString().trim();
//                 } catch (e2) {
//                     try {
//                         chromePath = execSync('which chromium-browser').toString().trim();
//                     } catch (e3) {
//                         console.log('Could not find Chrome with which command');
//                     }
//                 }
//             }

//             // If 'which' didn't work, try the glob pattern
//             if (!chromePath) {
//                 try {
//                     const glob = await import('glob');
//                     for (const pattern of possiblePaths) {
//                         const matches = glob.sync(pattern);
//                         if (matches.length > 0) {
//                             chromePath = matches[0];
//                             break;
//                         }
//                     }
//                 } catch (e) {
//                     console.log('Glob search failed');
//                 }
//             }

//             if (chromePath) {
//                 launchOptions.executablePath = chromePath;
//                 console.log('Using Chrome path:', chromePath);
//             } else {
//                 console.log('No Chrome executable found, using default Puppeteer');
//             }
//         }

//         try {
//             browserInstance = await puppeteer.launch(launchOptions);
//         } catch (error) {
//             console.error('Failed to launch browser:', error);
//             // Fallback: try without executablePath
//             delete launchOptions.executablePath;
//             browserInstance = await puppeteer.launch(launchOptions);
//         }
//     }

//     return browserInstance;
// };

// const createNewPage = async () => {
//     const browser = await getBrowser();
//     return await browser.newPage();
// };

// // ES Module-compatible __dirname
// const __filename = fileURLToPath(import.meta.url);
// const __dirname = path.dirname(__filename);

// // Read HTML template
// const htmlTemplate = await fs.readFile(path.join(__dirname, "template.html"), "utf8");

// // Google Drive setup
// const drive = google.drive({ version: "v3", auth: serviceAccountAuth });
// const QUOTATION_FOLDER_ID = process.env.QUOTATION_FOLDER_ID;

// const appendToQuotationTable = async (sqlData) => {
//     try {
//         const columns = Object.keys(sqlData);
//         const values = Object.values(sqlData);
//         const placeholders = columns.map(() => '?').join(', ');
//         const query = `INSERT INTO quotation_sheet (${columns.join(', ')}) VALUES (${placeholders})`;
//         await pool.query(query, values);
//     } catch (err) {
//         console.error("Error adding to quotation table:", err);
//         throw err;
//     }
// };

// const uploadToDrive = async (pdfBuffer, filename, folderId) => {
//     const fileMetadata = {
//         name: filename,
//         parents: [folderId],
//     };

//     const media = {
//         mimeType: "application/pdf",
//         body: Readable.from(pdfBuffer instanceof Buffer ? [pdfBuffer] : [Buffer.from(pdfBuffer)]),
//     };

//     const response = await drive.files.create({
//         requestBody: fileMetadata,
//         media,
//         fields: "id",
//     });

//     return response.data.id;
// };

// const makeFilePublic = async (fileId) => {
//     await drive.permissions.create({
//         fileId,
//         requestBody: { role: "reader", type: "anyone" },
//     });
//     return `https://drive.google.com/file/d/${fileId}/view`;
// };

// const generatePDFBuffer = async (htmlContent) => {
//     const page = await createNewPage();

//     try {
//         await page.setContent(htmlContent, {
//             waitUntil: 'networkidle0',
//             timeout: 30000
//         });

//         const buffer = await page.pdf({
//             format: "A3",
//             printBackground: true,
//             scale:0.75,
//             margin: { top: "10mm", bottom: "10mm", left: "10mm", right: "10mm" },
//         });

//         return buffer;
//     } finally {
//         // Always close the page to prevent memory leaks and detached frame issues
//         await page.close();
//     }
// };


// const currDate = () => {

//     const now = new Date();
//     now.setMinutes(now.getMinutes() + 330);
//     const formattedDateTime = now.toISOString().slice(0, 19).replace('T', ' ');
//     return formattedDateTime;
// }


// const generatePDF = async (req, res) => {
//     try {
//         const Qname = req.body.userInfo.name;
//         const Qmobile = req.body.userInfo.mobile;
//         const Qdate = currDate();
//         const Qbody = req.body.sheetData;

//         const randomId = randomID(Qname, Qmobile, Qdate);

//         // Build Qdata for template
//         const Qdata = {
//             quotationID: randomId,
//             date: Qdate,
//             name: req.body.userInfo.name,
//             mobile: req.body.userInfo.mobile,
//             email: req.body.userInfo.email,
//             address: req.body.userInfo.address,
//             salesPerson: req.body.userInfo.salesPerson,
//             HPN: Qbody.HPN,
//             year: Qbody.year,
//             model: Qbody.model,
//             fuel: Qbody.fuel,
//             varient: Qbody.varient,
//             color: Qbody.color,
//             ESP: Qbody.ESP,
//             consumerDisc: Qbody.consumerDisc,
//             interventionDisc: Qbody.interventionDisc,
//             exchangeScrap: Qbody.exchangeScrap,
//             mdmrDisc: Qbody.mdmrDisc,
//             addExcDisc: Qbody.addExcDisc,
//             corpTop10Disc: Qbody.corpTop10Disc,
//             corpTop20Disc: Qbody.corpTop20Disc,
//             corpOfferToggle: Qbody.corpOfferToggle,
//             solarDisc: Qbody.solarDisc,
//             MSMEDisc: Qbody.MSMEDisc,
//             gridDisc: Qbody.gridDisc,
//             addDisc: Qbody.addDisc,
//             SSS: Qbody.SSS,
//             loyalty: Qbody.loyalty,
//             ICEtoEV: Qbody.ICEtoEV,
//             EVtoEV: Qbody.EVtoEV,
//             totalDisc: Qbody.totalDisc,
//             billingPrice: Qbody.billingPrice,
//             tcs: Qbody.tcs,
//             rtoType: Qbody.rtoType,
//             rtoAmt: Qbody.rtoAmt,
//             scrapBy: Qbody.scrapBy,
//             cod: Qbody.cod,
//             mudflap: Qbody.mudflap,
//             uniMatting: Qbody.uniMatting,
//             seatCover: Qbody.seatCover,
//             doorVisor: Qbody.doorVisor,
//             doorEdge: Qbody.doorEdge,
//             bsm: Qbody.bsm,
//             scuffPlate: Qbody.scuffPlate,
//             sideStep: Qbody.sideStep,
//             mat7D: Qbody.mat7D,
//             trunkMat: Qbody.trunkMat,
//             perfume: Qbody.perfume,
//             ganeshji: Qbody.ganeshji,
//             camera: Qbody.camera,
//             cameraVal: Qbody.cameraVal,
//             bodyCover: Qbody.bodyCover,
//             accTotal: Qbody.accTotal,
//             inc: Qbody.inc,
//             rsa: Qbody.rsa,
//             keyRep: Qbody.keyRep,
//             engineProtect: Qbody.engineProtect,
//             rti: Qbody.rti,
//             tyreNcover: Qbody.tyreNcover,
//             consumables: Qbody.consumables,
//             personalBelong: Qbody.personalBelong,
//             batteryP: Qbody.batteryP,
//             incTotal: Qbody.incTotal,
//             ewType: Qbody.ewType,
//             ew: Qbody.ew,
//             vasType: Qbody.vasType,
//             vas: Qbody.vas,
//             fasttag: Qbody.fasttag,
//             grandTotal: Qbody.grandTotal,
//         };

//         // Build sqlData for DB insert
//         const sqlData = {
//             quotation_id: randomId,
//             date: Qdate,
//             CX_ID: Qbody.cx_id,
//             ALOT_ID: Qbody.alot_id,
//             hpn: Qbody.HPN,
//             year: Qbody.year,
//             ppl: Qbody.model,
//             fuel: Qbody.fuel,
//             variant: Qbody.varient,
//             color: Qbody.color,
//             esp: Qbody.ESP,
//             consumer_discount: Qbody.consumerDisc,
//             intervention: Qbody.interventionDisc,
//             exchange: Qbody.exchangeScrap,
//             additional_exchange: Qbody.addExcDisc,
//             loyalty: Qbody.loyalty,
//             ice_to_ev: Qbody.ICEtoEV,
//             ev_to_ev: Qbody.EVtoEV,
//             corporate_top_10: Qbody.corpTop10Disc,
//             corporate_top_20: Qbody.corpTop20Disc,
//             corporate_offer: Qbody.corpOfferToggle,
//             solar: Qbody.solarDisc,
//             msme: Qbody.MSMEDisc,
//             grid: Qbody.gridDisc,
//             additional_discount: Qbody.addDisc,
//             mdmr_discount: Qbody.mdmrDisc,
//             sss: Qbody.SSS,
//             total_discount: Qbody.totalDisc,
//             billing_price: Qbody.billingPrice,
//             tcs: Qbody.tcs,
//             rto_type: Qbody.rtoType,
//             rto_amount: Qbody.rtoAmt,
//             scrap_by: Qbody.scrapBy,
//             cod: Qbody.cod,
//             mudflap: Qbody.mudflap,
//             universal_matting: Qbody.uniMatting,
//             seat_cover: Qbody.seatCover,
//             door_visor: Qbody.doorVisor,
//             door_edge_guard: Qbody.doorEdge,
//             bsm: Qbody.bsm,
//             scuff_plate: Qbody.scuffPlate,
//             side_step: Qbody.sideStep,
//             matting_7d: Qbody.mat7D,
//             trunk_matting: Qbody.trunkMat,
//             perfume: Qbody.perfume,
//             ganesh_ji: Qbody.ganeshji,
//             camera_type: Qbody.camera,
//             camera_price: Qbody.cameraVal,
//             body_cover: Qbody.bodyCover,
//             accessories_total: Qbody.accTotal,
//             insurance_amount: Qbody.inc,
//             rsa: Qbody.rsa,
//             key_replacement: Qbody.keyRep,
//             engine_protection: Qbody.engineProtect,
//             rti: Qbody.rti,
//             tyre_alloy_cover: Qbody.tyreNcover,
//             consumables: Qbody.consumables,
//             personal_belongings: Qbody.personalBelong,
//             battery_protection: Qbody.batteryP,
//             insurance_total: Qbody.incTotal,
//             ew_type: Qbody.ewType,
//             ew_amount: Qbody.ew,
//             vas_type: Qbody.vasType,
//             vas_amount: Qbody.vas,
//             fasttag: Qbody.fasttag,
//             grand_total: Qbody.grandTotal,
//             file_url: '',
//             whatsapp_link: '',
//         };

//         // Generate logo and seal
//         const logoPath = path.join(__dirname, 'logo.jpg');
//         const logoBuffer = await fs.readFile(logoPath);
//         const logoBase64 = logoBuffer.toString('base64');
//         const logoSrc = `data:image/png;base64,${logoBase64}`;

//         const sealPath = path.join(__dirname, 'seal.png');
//         const sealBuffer = await fs.readFile(sealPath);
//         const sealBase64 = sealBuffer.toString('base64');
//         const sealSrc = `data:image/png;base64,${sealBase64}`;

//         // Compile and fill HTML template using Handlebars
//         const template = Handlebars.compile(htmlTemplate);
//         const filledHtml = template({ Qdata, logoSrc, sealSrc });

//         // Generate PDF
//         const pdfBuffer = await generatePDFBuffer(filledHtml);

//         // Upload to Google Drive
//         const filename = `${Qname}_${randomId}.pdf`;
//         const fileId = await uploadToDrive(pdfBuffer, filename, QUOTATION_FOLDER_ID);
//         const publicUrl = await makeFilePublic(fileId);

//         // Generate WhatsApp URL
//         // Save data to database
//         sqlData.file_url = publicUrl;
//         Qdata.fileUrl = publicUrl;
//         const whatsAppUrl = sendWhatsapp(Qdata);

//         sqlData.whatsapp_link = whatsAppUrl;
//         await appendToQuotationTable(sqlData);

//         res.status(200).send({ whatsAppUrl, publicUrl });

//     } catch (error) {
//         console.error("Error generating or uploading PDF:", error);
//         res.status(500).send("Error generating or uploading PDF");
//     }
// };

// export default generatePDF;
