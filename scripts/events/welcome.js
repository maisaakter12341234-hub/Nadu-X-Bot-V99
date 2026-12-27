
/**
 * NADU X BOT - WELCOME SYSTEM
 * Red Neon Anime Welcome Card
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

// GET USER AVATAR
async function getAvatar(uid, api) {
    try {
        const info = await api.getUserInfo(uid);
        const url = info[uid]?.thumbSrc;

        if (!url) return null;

        const response = await axios.get(url, {
            responseType: "arraybuffer",
            timeout: 10000
        });

        return await Canvas.loadImage(
            Buffer.from(response.data)
        );
    } catch (e) {
        return null;
    }
}

// CREATE WELCOME CARD
async function createWelcomeCard(user, group, number, api) {
    if (!Canvas) return null;

    const W = 1200;
    const H = 650;

    const canvas = Canvas.createCanvas(W, H);
    const ctx = canvas.getContext("2d");

    // Background
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#080509");
    bg.addColorStop(0.5, "#200509");
    bg.addColorStop(1, "#050307");

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Red Moon
    ctx.save();
    ctx.shadowColor = "#ff002b";
    ctx.shadowBlur = 50;
    ctx.fillStyle = "#a80020";
    ctx.beginPath();
    ctx.arc(320, 90, 115, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Moon Glow
    const moonGlow = ctx.createRadialGradient(
        320, 90, 20, 320, 90, 230
    );

    moonGlow.addColorStop(0, "rgba(255,0,40,0.25)");
    moonGlow.addColorStop(1, "rgba(255,0,40,0)");

    ctx.fillStyle = moonGlow;
    ctx.fillRect(0, 0, 650, 400);

    // Sakura Petals
    for (let i = 0; i < 90; i++) {
        const x = Math.random() * W;
        const y = Math.random() * H;

        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(Math.random() * Math.PI);

        ctx.fillStyle = `rgba(255,${Math.floor(
            30 + Math.random() * 100
        )},${Math.floor(80 + Math.random() * 100)},0.8)`;

        ctx.beginPath();
        ctx.ellipse(0, 0, 5, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    // Main Panel
    ctx.save();
    ctx.shadowColor = "#ff0033";
    ctx.shadowBlur = 30;

    ctx.fillStyle = "rgba(5,3,8,0.94)";
    ctx.beginPath();
    ctx.roundRect(45, 65, 1110, 500, 35);
    ctx.fill();

    ctx.strokeStyle = "#ff1744";
    ctx.lineWidth = 5;
    ctx.stroke();

    ctx.restore();

    // Inner Border
    ctx.strokeStyle = "rgba(255,30,70,0.5)";
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.roundRect(60, 80, 1080, 470, 25);
    ctx.stroke();

    // Corner Decorations
    ctx.save();
    ctx.shadowColor = "#ff0033";
    ctx.shadowBlur = 20;
    ctx.strokeStyle = "#ff1744";
    ctx.lineWidth = 7;

    const corners = [
        [70, 120, 1, 1],
        [1130, 120, -1, 1],
        [70, 510, 1, -1],
        [1130, 510, -1, -1]
    ];

    for (const [x, y, dx, dy] of corners) {
        ctx.beginPath();
        ctx.moveTo(x + dx * 70, y);
        ctx.lineTo(x, y);
        ctx.lineTo(x, y + dy * 55);
        ctx.stroke();
    }

    ctx.restore();

    // GET AVATAR
    const avatar = await getAvatar(user.id, api);

    // Avatar Outer Glow
    ctx.save();
    ctx.shadowColor = "#ff002b";
    ctx.shadowBlur = 35;
    ctx.strokeStyle = "#ff1744";
    ctx.lineWidth = 9;

    ctx.beginPath();
    ctx.arc(285, 310, 190, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Clock Ring
    ctx.strokeStyle = "#ffb347";
    ctx.lineWidth = 4;

    ctx.beginPath();
    ctx.arc(285, 310, 174, 0, Math.PI * 2);
    ctx.stroke();

    // Clock Ticks
    for (let i = 0; i < 60; i++) {
        const angle = (i * Math.PI) / 30;
        const outer = 169;
        const inner = i % 5 === 0 ? 154 : 161;

        ctx.strokeStyle =
            i % 5 === 0 ? "#ffcf70" : "#ff7777";

        ctx.lineWidth = i % 5 === 0 ? 3 : 1;

        ctx.beginPath();

        ctx.moveTo(
            285 + Math.cos(angle) * outer,
            310 + Math.sin(angle) * outer
        );

        ctx.lineTo(
            285 + Math.cos(angle) * inner,
            310 + Math.sin(angle) * inner
        );

        ctx.stroke();
    }

    // Avatar Image
    ctx.save();

    ctx.beginPath();
    ctx.arc(285, 310, 145, 0, Math.PI * 2);
    ctx.clip();

    if (avatar) {
        ctx.drawImage(avatar, 140, 165, 290, 290);
    } else {
        ctx.fillStyle = "#350817";
        ctx.fillRect(140, 165, 290, 290);
    }

    ctx.restore();

    // Roman Clock Numbers
    const roman = [
        "XII", "I", "II", "III", "IV", "V",
        "VI", "VII", "VIII", "IX", "X", "XI"
    ];

    ctx.textAlign = "center";
    ctx.fillStyle = "#ffd080";
    ctx.font = "bold 19px serif";

    roman.forEach((num, i) => {
        const angle = (i * Math.PI) / 6 - Math.PI / 2;

        ctx.fillText(
            num,
            285 + Math.cos(angle) * 153,
            310 + Math.sin(angle) * 153 + 7
        );
    });

    // RIGHT SIDE TEXT
    ctx.textAlign = "left";

    // Top Label
    ctx.save();
    ctx.shadowColor = "#ff0033";
    ctx.shadowBlur = 18;
    ctx.fillStyle = "#ff496b";
    ctx.font = "bold 27px sans-serif";

    ctx.fillText(
        "✦ NEW MEMBER DETECTED ✦",
        560,
        160
    );

    ctx.restore();

    // Welcome Heading
    ctx.save();
    ctx.shadowColor = "#ff002b";
    ctx.shadowBlur = 20;
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 76px sans-serif";

    ctx.fillText("WELCOME", 555, 255);
    ctx.restore();

    // User Name
    ctx.fillStyle = "#ff3158";
    ctx.font = "bold 48px sans-serif";

    let name = user.name || "New Member";

    while (ctx.measureText(name).width > 560) {
        name = name.slice(0, -1);
    }

    ctx.fillText(name, 560, 325);

    // Group Name
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 27px sans-serif";

    ctx.fillText("WELCOME TO", 560, 385);

    ctx.fillStyle = "#ff526e";
    ctx.font = "bold 36px sans-serif";

    let groupName = group || "Our Community";

    while (ctx.measureText(groupName).width > 560) {
        groupName = groupName.slice(0, -1);
    }

    ctx.fillText(groupName, 560, 435);

    // Member Badge
    ctx.save();
    ctx.shadowColor = "#ff0033";
    ctx.shadowBlur = 15;

    ctx.fillStyle = "rgba(255,0,40,0.12)";
    ctx.beginPath();
    ctx.roundRect(560, 460, 300, 55, 25);
    ctx.fill();

    ctx.strokeStyle = "#ff3158";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.restore();

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 26px sans-serif";

    ctx.fillText(`★ MEMBER #${number}`, 590, 496);

    // Bottom Divider
    ctx.strokeStyle = "#ff1744";
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.moveTo(80, 585);
    ctx.lineTo(1120, 585);
    ctx.stroke();

    // Footer
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 27px sans-serif";

    ctx.fillText("Made By", 515, 625);

    ctx.fillStyle = "#ff1744";
    ctx.font = "italic bold 30px sans-serif";

    ctx.fillText("Nadu", 635, 625);

    return canvas.toBuffer("image/png");
}

// MODULE EXPORTS
module.exports = {
    config: {
        name: "welcome",
        version: "3.0",
        author: "NADU X BOT",
        category: "events"
    },

    onStart: async ({ event, api, message, threadsData }) => {

        if (event.logMessageType !== "log:subscribe") return;

        const added =
            event.logMessageData.addedParticipants || [];

        const botID = String(api.getCurrentUserID());

        // BOT ADDED
        const botAdded = added.some(user => {
            const uid = String(user.userFbId || user.id);
            return uid === botID;
        });

        if (botAdded) {
            await message.send(
                "🤖 Thanks for adding NADU X BOT!\n" +
                "Type help to see my commands."
            );
        }

        const newUsers = added.filter(user => {
            const uid = String(user.userFbId || user.id);
            return uid !== botID;
        });

        if (!newUsers.length) return;

        const threadID = event.threadID;

        try {
            const info = await api.getThreadInfo(threadID);

            const group =
                info.threadName || "Our Community";

            const members =
                info.participantIDs?.length || 0;

            for (const user of newUsers) {

                const uid = String(
                    user.userFbId || user.id
                );

                const name =
                    user.fullName ||
                    user.name ||
                    "New Member";

                // CREATE CARD
                const card = await createWelcomeCard(
                    { id: uid, name },
                    group,
                    members,
                    api
                );

                // ENGLISH WELCOME MESSAGE
                const body =
                    `╭━━━『 ❤️ WELCOME ❤️ 』━━━╮\n\n` +
                    `   🌸 A New Member Has Joined Us!\n\n` +
                    `   👤 Name: ${name}\n` +
                    `   🏡 Group: ${group}\n` +
                    `   👥 Member: #${members}\n\n` +
                    `   💖 Make New Friends & Have Fun!\n` +
                    `   ✨ Enjoy Your Stay!\n\n` +
                    `╰━━━━━━ NADU X BOT ━━━━━━╯`;

                if (card) {
                    await fs.ensureDir(CACHE);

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
