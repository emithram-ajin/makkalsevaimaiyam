// utils/sendWelcome.js
import fs from "fs";
import path from "path";
import nodemailer from "nodemailer";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import User from "../models/user.js";
import { fileURLToPath } from 'url';

// Temporary 2-day pause for welcome kit emails.
// Set to false to re-enable welcome kit emails.
const PAUSE_WELCOME_KIT = true;

let transporter;
function getTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
    transporter.verify((err, success) => {
      if (err) {
        console.error("SMTP transporter initialization failed:", err);
      } else {
        console.log("SMTP transporter ready");
      }
    });
  }
  return transporter;
}

export async function sendWelcomeEmail(userId) {
  if (PAUSE_WELCOME_KIT) {
    console.log("Welcome kit sending is temporarily paused for user:", userId);
    return { success: true, paused: true };
  }

  try {
    // 1. Fetch user
    const user = await User.findById(userId);
    if (!user) throw new Error("User not found");

    const { name, centre_id, expiry_date, email } = user;

    // 2. Load template PDF
    const templatePath = path.join(process.cwd(), "templates", "welcome.pdf");
    const existingPdfBytes = fs.readFileSync(templatePath);

    // 3. Create new PDF
    const pdfDoc = await PDFDocument.load(existingPdfBytes);
    const pages = pdfDoc.getPages();
    const firstPage = pages[0];
    const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

    // 4. Insert fields
    firstPage.drawText(`${name || "Partner"},`, { x: 330, y: 2033, size: 40, font: boldFont, color: rgb(0, 0, 0) });
    firstPage.drawText(centre_id || "Pending", { x: 215, y: 1777, size: 40, font: boldFont, color: rgb(0, 0, 0) });

    const options = { year: "numeric", month: "long", day: "numeric" };
    const formattedDate = expiry_date ? new Date(expiry_date).toLocaleDateString("en-US", options) : "Pending";

    firstPage.drawText(`${formattedDate}`, { x: 800, y: 1777, size: 40, font: boldFont, color: rgb(0, 0, 0) });

    // 5. Save PDF
    const pdfBytes = await pdfDoc.save();

    // 6. Get mail transporter
    const mailTransporter = getTransporter();



    const __filename = fileURLToPath(import.meta.url);
    const __dirname = path.dirname(__filename);
    const customLogoPath = path.join(__dirname, "../uploads/makkalsevaimaiyamlogo.png");
    const legacyLogoPath = path.join(__dirname, "../uploads/digimithramlogo.png");
    const logoPath = fs.existsSync(customLogoPath) ? customLogoPath : legacyLogoPath;
    const hero = path.join(__dirname, "../uploads/hero.png")
    const phone = path.join(__dirname, "../uploads/phone.png")
    const facebook = path.join(__dirname, "../uploads/facebook.png")
    const instagram = path.join(__dirname, "../uploads/instagram.png")
    const youtube = path.join(__dirname, "../uploads/youtube.png")
    const dashboard = path.join(__dirname, "../uploads/dashboard.png")





    // 7. Email content
    const htmlContent = `
 <body style="margin:0; padding:0; background-color:#F8FAFD; font-family: Arial, Helvetica, sans-serif; color:#1f2a37;">

  <!-- Preheader (hidden) -->
  <div style="display:none; max-height:0; overflow:hidden; opacity:0; font-size:1px; line-height:1px; color:#f3f5f7;">
    Welcome to Makkal Sevai Maiyam — Empowering Digital Tamil Nadu
  </div>

  <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color:#ffffff; max-width:1024px; margin:0 auto;">
    
    <!-- Logo + Socials -->
    <tr>
      <td style="padding:10px 18px; background:#FFFFF;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
          <tr>
            <!-- Left: Logo -->
            <td align="left" style="vertical-align:middle;">
              <img src="cid:makkalsevaimaiyamlogo"
               alt="Makkal Sevai Maiyam"
               style="display:block; border:0; outline:none; text-decoration:none; width:76px; height:76px;">
            </td>

            <!-- Right: Social Icons -->
            <td align="right" style="vertical-align:middle;">
              <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td style="padding-left:3px;">
                    <a href="#" target="_blank">
                      <img src="cid:facebook" width="60" height="60" style="display:block; border:0; max-width:100%; height:auto;">
                    </a>
                  </td>
                  <td style="padding-left:3px;">
                    <a href="#" target="_blank">
                      <img src="cid:instagram" width="60" height="60" style="display:block; border:0; max-width:100%; height:auto;">
                    </a>
                  </td>
                  <td style="padding-left:3px;">
                    <a href="#" target="_blank">
                      <img src="cid:youtube" width="60" height="60" style="display:block; border:0; max-width:100%; height:auto;">
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </td>
    </tr>

    <!-- Hero -->
    <tr>
      <td align="center" style="padding:0 24px;">
        <img src="cid:hero" width="100%" style="display:block; max-width:100%; height:auto; border-radius:8px;" alt="Hero Image">
      </td>
    </tr>

    <!-- Greeting -->
    <tr>
      <td style="padding:24px;">
        <p style="margin:0 0 10px; font-size:18px; line-height:24px; color:#727E8E; font-weight:700;">Dear ${name || 'Partner'},</p>
        <p style="margin:0; font-size:16px; line-height:24px; color:#9BA5AF;">
          Congratulations and a warm welcome to the Makkal Sevai Maiyam Customer Service Point network! We're delighted to have you join us as a franchise partner. By becoming part of the Makkal Sevai Maiyam family, you're stepping into a mission that brings essential digital, financial, and government services closer to citizens across Tamil Nadu right where they live.
        </p>
      </td>
    </tr>

    <!-- Benefits card -->
    <tr>
      <td style="padding:0 24px 24px;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#f3f6f9; border-radius:12px;">
          <tr>
            <td style="padding:24px;">
              <p style="margin:0 0 12px; font-size:20px; font-weight:800; color:#727E8E;">
                As a part of the Makkal Sevai Maiyam family, you will benefit from:
              </p>

              <!-- Benefits List -->
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
              <tr>
                <td width="26" valign="middle" style="vertical-align:middle;">
                  <span style="display:inline-block; width:20px; height:20px; background:#E2F1EC; color:#10b981; border-radius:50%; text-align:center; line-height:20px; font-size:13px;">✓</span>
                </td>
                <td style="color:#4b5563; font-size:15px; line-height:24px; vertical-align:middle;">
                  Exclusive training programs to help you maximize your potential
                </td>
              </tr>
              <tr>
                <td width="26" valign="middle" style="vertical-align:middle; padding-top:8px;">
                  <span style="display:inline-block; width:20px; height:20px; background:#E2F1EC; color:#10b981; border-radius:50%; text-align:center; line-height:20px; font-size:13px;">✓</span>
                </td>
                <td style="color:#4b5563; font-size:15px; line-height:24px; vertical-align:middle; padding-top:8px;">
                  Dedicated backend support to ensure smooth operations
                </td>
              </tr>
              <tr>
                <td width="26" valign="middle" style="vertical-align:middle; padding-top:8px;">
                  <span style="display:inline-block; width:20px; height:20px; background:#E2F1EC; color:#10b981; border-radius:50%; text-align:center; line-height:20px; font-size:13px;">✓</span>
                </td>
                <td style="color:#4b5563; font-size:15px; line-height:24px; vertical-align:middle; padding-top:8px;">
                  Continuous updates and resources to stay ahead in the industry
                </td>
              </tr>
            </table>
            </td>
          </tr>
        </table>
      </td>
    </tr>

    <!-- Additional Info -->
    <tr>
      <td style="padding:0 24px 24px;">
        <p style="margin:0; font-size:16px; line-height:24px; color:#9BA5AF;">
          Our team is here to support you every step of the way. If you have any questions or need assistance, please don’t hesitate to reach out. We are excited to embark on this journey together and look forward to achieving great success with you.
        </p>
      </td>
    </tr>
    <!-- App + Training card -->
    <tr>
    <td style="padding:0 24px 24px;">
    <table
      role="presentation"
      width="100%"
      cellspacing="0"
      cellpadding="0"
      border="0"
      style="
        background:#f8fafc;
        border-radius:12px;
      "
    >
      <tr>
        <td style="padding:24px;">

          <table
            role="presentation"
            width="100%"
            cellspacing="0"
            cellpadding="0"
            border="0"
          >
            <tr>

              <!-- Dashboard Image -->
              <td
                width="48%"
                valign="middle"
                align="center"
                style="padding-right:20px;"
              >
                <img
                  src="cid:dashboard"
                  alt="Makkal Sevai Maiyam Dashboard"
                  width="340"
                  style="
                    display:block;
                    width:100%;
                    max-width:340px;
                    height:auto;
                    border:0;
                    border-radius:12px;
                  "
                >
              </td>

              <!-- Content -->
              <td
                width="52%"
                valign="top"
                style="
                  font-family:Arial,sans-serif;
                  color:#4b5563;
                "
              >

                <h2
                  style="
                    margin:0 0 10px;
                    font-size:28px;
                    line-height:34px;
                    color:#111827;
                    font-weight:700;
                  "
                >
                  Welcome to Makkal Sevai Maiyam
                </h2>

                <div
                  style="
                    width:60px;
                    height:3px;
                    background:#2563eb;
                    margin-bottom:16px;
                  "
                ></div>

                <p
                  style="
                    margin:0 0 18px;
                    font-size:15px;
                    line-height:24px;
                    color:#6b7280;
                  "
                >
                  Your franchise is active and ready to begin.
                </p>

                <p style="margin:0 0 10px;font-size:15px;color:#374151;">
                  • Access the Training Portal
                </p>

                <p style="margin:0 0 10px;font-size:15px;color:#374151;">
                  • Complete Your Onboarding
                </p>

                <p style="margin:0 0 10px;font-size:15px;color:#374151;">
                  • Explore Available Services
                </p>

                <p style="margin:0 0 20px;font-size:15px;color:#374151;">
                  • Start Serving Customers
                </p>

                <table
                  cellpadding="0"
                  cellspacing="0"
                  border="0"
                >
                  <tr>
                    <td
                      bgcolor="#2563eb"
                      style="border-radius:8px;"
                    >
                      <a
                        href="https://makkalsevaimaiyam.online/"
                        target="_blank"
                        style="
                          display:inline-block;
                          padding:12px 22px;
                          color:#ffffff;
                          text-decoration:none;
                          font-size:14px;
                          font-weight:600;
                        "
                      >
                        Access Training Portal
                      </a>
                    </td>
                  </tr>
                </table>

              </td>

            </tr>
          </table>

          <!-- Stats Bar -->
          <table
            role="presentation"
            width="100%"
            cellspacing="0"
            cellpadding="0"
            border="0"
            style="
              margin-top:24px;
              background:#ffffff;
              border-radius:10px;
            "
          >
            <tr>

              <td
                align="center"
                style="padding:16px;"
              >
                <div
                  style="
                    font-size:24px;
                    font-weight:700;
                    color:#2563eb;
                  "
                >
                  100+
                </div>

                <div
                  style="
                    font-size:13px;
                    color:#6b7280;
                  "
                >
                  Digital Services
                </div>
              </td>

              <td
                align="center"
                style="
                  padding:16px;
                  border-left:1px solid #e5e7eb;
                "
              >
                <div
                  style="
                    font-size:24px;
                    font-weight:700;
                    color:#10b981;
                  "
                >
                  Expert
                </div>

                <div
                  style="
                    font-size:13px;
                    color:#6b7280;
                  "
                >
                  Training
                </div>
              </td>

              <td
                align="center"
                style="
                  padding:16px;
                  border-left:1px solid #e5e7eb;
                "
              >
                <div
                  style="
                    font-size:24px;
                    font-weight:700;
                    color:#2563eb;
                  "
                >
                  Dedicated
                </div>

                <div
                  style="
                    font-size:13px;
                    color:#6b7280;
                  "
                >
                  Support
                </div>
              </td>

            </tr>
          </table>

        </td>
      </tr>
    </table>
  </td>
</tr>

    <!-- What Happens Next -->
    <tr>
      <td style="padding:0 24px 24px;">
        <p style="margin:0 0 10px; font-size:20px; font-weight:800; color:#727E8E;">What Happens Next?</p>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin-bottom:8px;">
          <tr>
            <td width="26" valign="top" style="padding-top:2px;">
              <span style="display:inline-block; width:20px; height:20px; background:#F8F8F9; color:#517BBE; border-radius:50%; text-align:center; line-height:20px; font-size:13px;">1</span>
            </td>
            <td style="color:#4b5563; font-size:16px; line-height:30px;">Portal Access and Login Credentials</td>
          </tr>
          <tr>
            <td width="26" valign="top" style="padding-top:8px;">
              <span style="display:inline-block; width:20px; height:20px; background:#F8F8F9; color:#517BBE; border-radius:50%; text-align:center; line-height:20px; font-size:13px;">2</span>
            </td>
            <td style="color:#4b5563; font-size:16px; line-height:30px;">Service Activation and Training</td>
          </tr>
          <tr>
            <td width="26" valign="top" style="padding-top:8px;">
              <span style="display:inline-block; width:20px; height:20px; background:#F8F8F9; color:#517BBE; border-radius:50%; text-align:center; line-height:20px; font-size:13px;">3</span>
            </td>
            <td style="color:#4b5563; font-size:16px; line-height:30px;">Helpline Assistance for Daily Operations</td>
          </tr>
        </table>
      </td>
    </tr>

    <!-- Download Brand Kit Button -->
    <tr>
      <td align="center" style="padding:16px 24px 24px;">
        <a href="https://drive.google.com/drive/folders/1GftqY8zzmioSjiq2ChS77jl2kgaQE7b9?usp=drive_link" target="_blank" style="display:inline-block; padding:12px 18px; background:#517BBE; color:#ffffff; text-decoration:none; border-radius:999px; font-weight:600; font-size:16px;">Download Brand Kit</a>
      </td>
    </tr>

    <!-- Support card -->
    <tr>
      <td style="padding:24px;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#f3f6f9; border-radius:12px;">
          <tr>
            <td style="padding:18px; text-align:center;">
              <p style="margin:20px 0 8px; font-size:18px; font-weight:700; color:#727E8E;">We're With You All the Way</p>
              <p style="margin:0 0 14px; font-size:16px; color:#6b7280; font-weight:500;">For immediate support:</p>

              <table role="presentation" align="center" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td align="center" style="padding:10px; font-size:14px; color:#2563eb;">
                    <a href="mailto:${process.env.EMAIL_USER}" style="color:#2563eb; text-decoration:none;">${process.env.EMAIL_USER}</a>
                  </td>
                  <td align="center" style="padding:10px; font-size:14px; color:#6b7280;">|</td>
                  <td align="center" style="padding:10px; font-size:14px; color:#2563eb;">
                    <a href="tel:+919539270444" style="color:#2563eb; text-decoration:none;">+91 9539270444</a>
                  </td>
                </tr>
              </table>

              <div style="height:1px; background:#D5DEEC; margin:16px 0;"></div>

              <p style="margin:0; font-size:14px; color:#4b5563; line-height:30px;">
                Warm regards,<br>
                <strong style="font-size:22px; color:#727E8E;">Team Makkal Sevai Maiyam</strong><br>
                <a href="https://makkalsevaimaiyam.online" target="_blank" style="color:#4b5563; text-decoration:none;">makkalsevaimaiyam.online</a>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>

  </table>

</body>
`

    // 8. Send email with attachment
    await mailTransporter.sendMail({
      from: `"Makkal Sevai Maiyam" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: "🎉 Welcome Kit",
      html: htmlContent,
      attachments: [
        {
          filename: `welcome-${name}.pdf`,
          content: pdfBytes,
          contentType: "application/pdf",
        },
        {
          filename: 'makkalsevaimaiyamlogo.png',
          path: logoPath,
          cid: 'makkalsevaimaiyamlogo',
        },
        {
          filename: 'emailer.png',
          path: hero,
          cid: 'hero',
        },
        {
          filename: 'dashboard.png',
          path: dashboard,
          cid: 'dashboard',
        },
        {
          filename: 'facebook.png',
          path: facebook,
          cid: 'facebook',
        }, {
          filename: 'instagram.png',
          path: instagram,
          cid: 'instagram',
        }, {
          filename: 'youtube.png',
          path: youtube,
          cid: 'youtube',
        },
      ],
    });

    return { success: true, message: `Welcome kit sent to ${email}` };
  } catch (error) {
    console.error("Send Welcome Error:", error);
    return { success: false, error: error.message };
  }
}
