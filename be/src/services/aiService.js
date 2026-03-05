import OpenAI from "openai";

// const openai = new OpenAI({
//     apiKey: process.env.OPENAI_API_KEY,
// });

let openai = null;

if (process.env.OPENAI_API_KEY) {
    openai = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY,
    });
} else {
    console.warn("OPEN_AI_KEY not found. AI features disabled");
}

export async function recommendSongs(song) {
    if (!openai) {
        return [];
    }

    const prompt = `
        Bạn là chuyên gia âm nhạc.
        Hãy gợi ý 5 bài hát tương tự với bài sau:

        Tên bài: ${song.title}
        Ca sĩ: ${song.artist}
        Thể loại: ${song.genre}

        Chỉ trả về danh sách JSON:
        [
            { "title": "", "artist": "" }
        ]
    `;

    const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
    });

    return JSON.parse(completion.choices[0].message.content);
}

