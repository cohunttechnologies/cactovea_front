import { google } from "googleapis";
import { createServer } from "http";
import { config } from "dotenv";
import { URL } from "url";

config();

const PORT = 3000;
const REDIRECT_URI = `http://localhost:${PORT}/api/auth/callback/google`;

const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    REDIRECT_URI
);

const authUrl = oauth2Client.generateAuthUrl({
    access_type: "offline",
    scope: ["https://mail.google.com/"],
    prompt: "consent",
});

console.log("\n=== Gmail Refresh Token Generator ===\n");
console.log("Make sure your Next.js dev server is STOPPED (port 3000 must be free).\n");
console.log("Opening browser... If it doesn't open, visit this URL:\n");
console.log(authUrl);
console.log("\nWaiting for authorization...\n");

// Open browser
import("child_process").then(({ exec }) => {
    exec(`open "${authUrl}"`);
});

const server = createServer(async (req, res) => {
    const url = new URL(req.url!, `http://localhost:${PORT}`);

    if (url.pathname === "/api/auth/callback/google") {
        const code = url.searchParams.get("code");
        const error = url.searchParams.get("error");

        if (error) {
            res.writeHead(200, { "Content-Type": "text/html" });
            res.end("<h1>Authorization denied.</h1><p>You can close this tab.</p>");
            console.error("Authorization denied:", error);
            server.close();
            process.exit(1);
        }

        if (code) {
            try {
                const { tokens } = await oauth2Client.getToken(code);
                res.writeHead(200, { "Content-Type": "text/html" });
                res.end(`
                    <div style="font-family: sans-serif; max-width: 600px; margin: 80px auto; text-align: center;">
                        <h1 style="color: #5C7A65;">Success!</h1>
                        <p>Refresh token generated. Check your terminal.</p>
                        <p>You can close this tab.</p>
                    </div>
                `);

                console.log("=== SUCCESS ===\n");
                console.log("Refresh Token:\n");
                console.log(tokens.refresh_token);
                console.log(`\nAdd this to your .env file:`);
                console.log(`GMAIL_REFRESH_TOKEN="${tokens.refresh_token}"\n`);
            } catch (err) {
                res.writeHead(200, { "Content-Type": "text/html" });
                res.end("<h1>Error exchanging code.</h1><p>Check your terminal.</p>");
                console.error("Error:", err);
            }
            server.close();
            process.exit(0);
        }
    }

    res.writeHead(404);
    res.end();
});

server.listen(PORT, () => {
    console.log(`Local server running on http://localhost:${PORT}`);
});
