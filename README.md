# YT API (ytdl-core + Vercel)

## Endpoints
    GET /mp3?url=https://youtu.be/VIDEO_ID
    GET /mp4?url=https://youtu.be/VIDEO_ID

Response:

    {
      "Thumbnail": "https://i.ytimg.com/...",
      "downlodeurl": "https://YOUR-APP.vercel.app/download?type=mp3&url=...",
      "Tital": "Video title"
    }

## Deploy
1. GitHub par nayi repo banayein aur ye saari files upload karein
   (`api/`, `lib/`, `public/` folders ke saath; `package.json` repo ke root mein ho).
2. vercel.com > Add New > Project > repo Import > Framework Preset: Other > Deploy.

## Zaroori baatein
- `@distube/ytdl-core` archive ho chuka hai. YouTube ke badlaav se ye band ho sakta hai.
- "Sign in to confirm you're not a bot" error: Vercel ke IP block ho sakte hain.
  Vercel > Settings > Environment Variables mein `YT_COOKIES` (cookies JSON array) add karke
  redeploy karein. Alag (faltu) Google account use karein; account block ho sakta hai.
  Cookies kabhi GitHub par upload na karein.
- mp4 sirf woh quality deta hai jis mein audio aur video ek saath ho (aam taur par 360p).
- Ek download 300 second se lamba nahi chal sakta; bohat lambi videos kat sakti hain.
- API public hai: koi bhi use karke aapki Vercel limit kharch kar sakta hai.
- Sirf apni ya ijazat wali videos download karein (YouTube Terms of Service).
