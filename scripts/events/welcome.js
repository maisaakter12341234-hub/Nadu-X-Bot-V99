
/**
 * NADU X BOT - PREMIUM WELCOME SYSTEM
 * Glassmorphism Anime Welcome Card
 * Auto Logo Detection
 * Made By Nadu
 */

const fs = require("fs-extra");
const path = require("path");
const axios = require("axios");

let Canvas;
try {
    Canvas = require("canvas");
} catch (e) {
    console.log("Canvas module not installed!");
}

const CACHE = path.join(__dirname, "cache");

// ==============================
// HELPERS
// ==============================

async function loadImage(url) {
    try {
        if (!url) return null;

        const response = await axios.get(url, {
            responseType: "arraybuffer",
            timeout: 12000
        });

        return await Canvas.loadImage(
            Buffer.from(response.data)
        );
    } catch (e) {
        return null;
    }
}

async function getUserData(uid, api) {
    try {
        if (!uid) return {};

        const data = await api.getUserInfo(String(uid));
        return data[String(uid)] || {};
    } catch (e) {
        return {};
    }
}

async function getUserAvatar(uid, api) {
    const data = await getUserData(uid, api);

    return {
        name: data.name || data.fullName || "Unknown",
        avatar: await loadImage(data.thumbSrc || data.profileUrl)
    };
}

function roundedRect(ctx, x, y, w, h, r, fill, stroke) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);

    if (fill) {
        ctx.fillStyle = fill;
        ctx.fill();
    }

    if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 2;
        ctx.stroke();
    }
}

function fitText(ctx, text, maxWidth) {
    text = String(text || "");

    while (
        ctx.measureText(text).width > maxWidth &&
        text.length > 3
    ) {
        text = text.slice(0, -1);
    }

    if (text !== String(text || "")) {
        return text + "...";
    }

    return text;
}

function centerText(ctx, text, x, y, maxWidth) {
    ctx.textAlign = "center";
    ctx.fillText(fitText(ctx, text, maxWidth), x, y);
}

function drawCircleImage(ctx, img, x, y, radius, color = "#ffffff") {
    ctx.save();

    ctx.shadowColor = color;
    ctx.shadowBlur = 22;

    ctx.strokeStyle = color;
    ctx.lineWidth = 7;

    ctx.beginPath();
    ctx.arc(x, y, radius + 7, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();

    ctx.save();

    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.clip();

    if (img) {
        ctx.drawImage(
            img,
            x - radius,
            y - radius,
            radius * 2,
            radius * 2
        );
    } else {
        const gradient = ctx.createLinearGradient(
            x - radius, y - radius,
            x + radius, y + radius
        );

        gradient.addColorStop(0, "#29245c");
        gradient.addColorStop(1, "#080817");

        ctx.fillStyle = gradient;
        ctx.fillRect(
            x - radius,
            y - radius,
            radius * 2,
            radius * 2
        );

        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 55px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("N", x, y + 18);
    }

    ctx.restore();

    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.arc(x, y, radius + 14, 0, Math.PI * 2);
    ctx.stroke();
}

function drawGlassPanel(ctx, x, y, w, h) {
    ctx.save();

    ctx.shadowColor = "rgba(255,255,255,0.15)";
    ctx.shadowBlur = 20;

    roundedRect(
        ctx,
        x, y, w, h, 25,
        "rgba(220,220,240,0.16)",
        "rgba(255,255,255,0.45)"
    );

    ctx.restore();
}

function drawInfoBox(ctx, x, y, w, title, value) {
    drawGlassPanel(ctx, x, y, w, 85);

    ctx.textAlign = "left";

    ctx.fillStyle = "#d9d5e8";
    ctx.font = "bold 15px sans-serif";
    ctx.fillText(title, x + 22, y + 27);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 19px sans-serif";

    ctx.fillText(
        fitText(ctx, value, w - 40),
        x + 22,
        y + 60
    );
}

// ==============================
// CREATE WELCOME CARD
// ==============================

async function createWelcomeCard(data) {
    if (!Canvas) return null;

    const W = 1500;
    const H = 850;

    const canvas = Canvas.createCanvas(W, H);
    const ctx = canvas.getContext("2d");

    const {
        user,
        group,
        members,
        uid,
        addedBy,
        addedByName,
        botName,
        groupAvatar,
        userAvatar,
        addedAvatar,
        botAvatar,
        joined
    } = data;

    // BACKGROUND
    const bg = ctx.createLinearGradient(0, 0, W, H);

    bg.addColorStop(0, "#15121e");
    bg.addColorStop(0.5, "#39313e");
    bg.addColorStop(1, "#11101a");

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Background glow
    const glow = ctx.createRadialGradient(
        750, 400, 30, 750, 400, 650
    );

    glow.addColorStop(0, "rgba(210,190,255,0.22)");
    glow.addColorStop(1, "rgba(0,0,0,0)");

    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // Particles
    for (let i = 0; i < 180; i++) {
        const x = Math.random() * W;
        const y = Math.random() * H;

        ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.65})`;

        ctx.beginPath();
        ctx.arc(
            x, y,
            Math.random() * 2 + 0.5,
            0,
            Math.PI * 2
        );
        ctx.fill();
    }

    // Main border
    ctx.strokeStyle = "rgba(255,255,255,0.65)";
    ctx.lineWidth = 2;

    roundedRect(
        ctx, 15, 15, W - 30, H - 30, 28,
        null,
        "rgba(255,255,255,0.65)"
    );

    // Side panels
    drawGlassPanel(ctx, 75, 70, 300, 710);
    drawGlassPanel(ctx, 1125, 70, 300, 710);

    // Decorative glass strips
    ctx.fillStyle = "rgba(255,255,255,0.08)";

    ctx.beginPath();
    ctx.moveTo(75, 100);
    ctx.lineTo(160, 70);
    ctx.lineTo(375, 70);
    ctx.lineTo(375, 780);
    ctx.lineTo(75, 780);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(1125, 70);
    ctx.lineTo(1425, 70);
    ctx.lineTo(1425, 780);
    ctx.lineTo(1280, 780);
    ctx.closePath();
    ctx.fill();

    // ==============================
    // LEFT PANEL - GROUP
    // ==============================

    drawCircleImage(
        ctx,
        groupAvatar,
        225,
        225,
        92
    );

    ctx.textAlign = "center";

    ctx.fillStyle = "#dcd7ec";
    ctx.font = "bold 19px sans-serif";
    centerText(ctx, "GROUP", 225, 365, 250);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 23px sans-serif";

    const groupText = group || "Our Community";
    centerText(ctx, groupText, 225, 420, 245);

    ctx.strokeStyle = "rgba(255,255,255,0.45)";
    ctx.beginPath();
    ctx.moveTo(125, 470);
    ctx.lineTo(325, 470);
    ctx.stroke();

    ctx.fillStyle = "#dcd7ec";
    ctx.font = "bold 19px sans-serif";
    centerText(ctx, "TOTAL MEMBERS", 225, 525, 250);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 95px sans-serif";
    centerText(ctx, members, 225, 640, 250);

    ctx.strokeStyle = "rgba(255,255,255,0.4)";
    ctx.beginPath();
    ctx.moveTo(150, 710);
    ctx.lineTo(300, 710);
    ctx.stroke();

    // ==============================
    // CENTER - NEW MEMBER
    // ==============================

    drawCircleImage(
        ctx,
        userAvatar,
        750,
        190,
        105
    );

    ctx.textAlign = "center";

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 19px sans-serif";
    ctx.fillText("N E W    M E M B E R", 750, 320);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 43px sans-serif";

    centerText(ctx, user, 750, 370, 680);

    ctx.fillStyle = "#e3e0ec";
    ctx.font = "bold 22px sans-serif";

    centerText(ctx, uid, 750, 410, 680);

    // WELCOME
    ctx.save();

    ctx.shadowColor = "rgba(255,255,255,0.45)";
    ctx.shadowBlur = 20;

    const welcomeGradient = ctx.createLinearGradient(
        450, 430, 1050, 530
    );

    welcomeGradient.addColorStop(0, "#a7a5b9");
    welcomeGradient.addColorStop(0.5, "#ffffff");
    welcomeGradient.addColorStop(1, "#a5a2b7");

    ctx.fillStyle = welcomeGradient;
    ctx.font = "bold 105px sans-serif";

    centerText(ctx, "WELCOME", 750, 525, 700);

    ctx.restore();

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 20px sans-serif";

    centerText(
        ctx,
        "W E L C O M E   T O   O U R   G R O U P",
        750,
        575,
        680
    );

    // Information boxes
    drawInfoBox(
        ctx, 410, 605, 210,
        "ADDED BY",
        addedByName
    );

    drawInfoBox(
        ctx, 630, 605, 240,
        "JOINED ON",
        joined
    );

    drawInfoBox(
        ctx, 880, 605, 210,
        "USER ID",
        uid
    );

    // Bottom message
    drawGlassPanel(ctx, 440, 730, 620, 55);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 19px sans-serif";

    centerText(
        ctx,
        "WE'RE HAPPY TO HAVE YOU HERE",
        750,
        765,
        580
    );

    // ==============================
    // RIGHT PANEL - ADDED BY
    // ==============================

    drawCircleImage(
        ctx,
        addedAvatar,
        1275,
        220,
        92
    );

    ctx.fillStyle = "#ded9ec";
    ctx.font = "bold 19px sans-serif";

    centerText(ctx, "A D D E D   B Y", 1275, 365, 250);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 24px sans-serif";

    centerText(
        ctx,
        addedByName,
        1275,
        410,
        255
    );

    ctx.strokeStyle = "rgba(255,255,255,0.4)";
    ctx.beginPath();
    ctx.moveTo(1170, 450);
    ctx.lineTo(1380, 450);
    ctx.stroke();

    // Bot Logo
    drawCircleImage(
        ctx,
        botAvatar,
        1275,
        575,
        65
    );

    ctx.fillStyle = "#ded9ec";
    ctx.font = "bold 18px sans-serif";

    centerText(ctx, "P O W E R E D   B Y", 1275, 690, 250);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 26px sans-serif";

    centerText(
        ctx,
        botName,
        1275,
        730,
        255
    );

    return canvas.toBuffer("image/png");
}

// ==============================
// MODULE EXPORTS
// ==============================

module.exports = {
    config: {
        name: "welcome",
        version: "4.0",
        author: "NADU X BOT",
        category: "events"
    },

    onStart: async ({ event, api, message }) => {

        if (event.logMessageType !== "log:subscribe") {
            return;
        }

        const added =
            event.logMessageData.addedParticipants || [];

        const botID = String(api.getCurrentUserID());

        // Check bot added
        const botAdded = added.some(user =>
            String(user.userFbId || user.id) === botID
        );

        if (botAdded) {
            await message.send(
                "🤖 Thanks for adding NADU X BOT!\n" +
                "Type help to see my commands."
            );
        }

        const newUsers = added.filter(user =>
            String(user.userFbId || user.id) !== botID
        );

        if (!newUsers.length) return;

        try {
            await fs.ensureDir(CACHE);

            // Group information
            const info = await api.getThreadInfo(event.threadID);

            const group =
                info.threadName || "Our Community";

            const members =
                info.participantIDs?.length || 0;

            // Auto-detect group logo
            const groupImageURL =
                info.imageSrc ||
                info.thumbSrc ||
                info.threadPic ||
                info.photoUrl ||
                null;

            const groupAvatar = await loadImage(groupImageURL);

            // Auto-detect bot logo
            const botData = await getUserAvatar(botID, api);

            const botAvatar = botData.avatar;
            const botName = "NADU X BOT";

            // Auto-detect inviter
            const addedBy = String(
                event.author ||
                event.senderID ||
                botID
            );

            const inviterData = await getUserAvatar(
                addedBy,
                api
            );

            const addedByName =
                inviterData.name || "Group Admin";

            const addedAvatar = inviterData.avatar;

            // Date
            const joined = new Date().toLocaleString(
                "en-GB",
                {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                    hour12: false
                }
            );

            // Process new members
            for (const user of newUsers) {

                const uid = String(
                    user.userFbId || user.id
                );

                const name =
                    user.fullName ||
                    user.name ||
                    "New Member";

                const userData = await getUserAvatar(
                    uid,
                    api
                );

                // Create image
                const card = await createWelcomeCard({
                    user: name,
                    group,
                    members,
                    uid,
                    addedBy,
                    addedByName,
                    botName,
                    groupAvatar,
                    userAvatar: userData.avatar,
                    addedAvatar,
                    botAvatar,
                    joined
                });

                // English message above image
                const body =
                    `╭━━━『 ❤️ WELCOME ❤️ 』━━━╮\n\n` +
                    `🌸 A New Member Has Joined Us!\n\n` +
                    `👤 Name: ${name}\n` +
                    `🏡 Group: ${group}\n` +
                    `👥 Member: #${members}\n` +
                    `👑 Added By: ${addedByName}\n\n` +
                    `💖 Make New Friends & Have Fun!\n` +
                    `✨ Enjoy Your Stay!\n\n` +
                    `╰━━━━━━ NADU X BOT ━━━━━━╯`;

                if (card) {
                    const file = path.join(
                        CACHE,
                        `welcome_${uid}_${Date.now()}.png`
                    );

                    await fs.writeFile(file, card);

                    try {
                        await message.send({
                            body,
                            attachment: fs.createReadStream(file)
                        });
                    } finally {
                        setTimeout(() => {
                            fs.unlink(file).catch(() => {});
                        }, 30000);
                    }

                } else {
                    await message.send(body);
                }
            }

        } catch (error) {
            console.log("WELCOME ERROR:", error);
        }
    }
};
