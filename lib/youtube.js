// Serverless par filesystem read-only hota hai, is liye debug files/update check band.
process.env.YTDL_NO_DEBUG_FILE = '1';
process.env.YTDL_NO_UPDATE = '1';

const ytdl = require('@distube/ytdl-core');

// Optional: YT_COOKIES env var (cookies ka JSON array) bot-check kam karne ke liye.
let agent;
function getAgent() {
  if (!agent && process.env.YT_COOKIES) {
    agent = ytdl.createAgent(JSON.parse(process.env.YT_COOKIES));
  }
  return agent;
}

class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

async function getVideo(url) {
  if (typeof url !== 'string' || !ytdl.validateURL(url)) {
    throw new ApiError(400, 'Sahi YouTube link dein: ?url=https://youtu.be/VIDEO_ID');
  }
  const agent = getAgent();
  return ytdl.getInfo(url, agent ? { agent } : {});
}

function pickFormat(info, type) {
  const list = info.formats.filter((f) =>
    type === 'mp3'
      ? f.hasAudio && !f.isHLS && !f.isDashMPD
      : f.hasAudio && f.hasVideo && f.container === 'mp4' && !f.isHLS && !f.isDashMPD
  );
  // mp3: audio-only ko tarjeeh, phir zyada bitrate. mp4: zyada resolution.
  list.sort((a, b) =>
    type === 'mp3'
      ? Number(a.hasVideo) - Number(b.hasVideo) || (b.audioBitrate || 0) - (a.audioBitrate || 0)
      : (b.height || 0) - (a.height || 0)
  );
  if (!list.length) throw new ApiError(404, `Is video ke liye ${type} format nahi mila`);
  return list[0];
}

function download(info, format) {
  const agent = getAgent();
  return ytdl.downloadFromInfo(info, {
    format,
    highWaterMark: 1 << 25,
    ...(agent ? { agent } : {}),
  });
}

function sendError(res, err) {
  console.error(err);
  res.status(err.status || 502).json({ status: false, error: err.message });
}

module.exports = { ApiError, getVideo, pickFormat, download, sendError };
