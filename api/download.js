const { spawn } = require('child_process');
const { pipeline } = require('stream');
const ffmpegPath = require('ffmpeg-static');
const { ApiError, getVideo, pickFormat, download, sendError } = require('../lib/youtube');

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  try {
    const { type, url } = req.query;
    if (type !== 'mp3' && type !== 'mp4') throw new ApiError(400, 'type mp3 ya mp4 hona chahiye');

    const info = await getVideo(url);
    const source = download(info, pickFormat(info, type));
    const name = `${info.videoDetails.videoId}.${type}`;
    let output = source;
    let ffmpeg;
    let failed = false;

    const fail = (err) => {
      if (failed) return;
      failed = true;
      source.destroy();
      if (ffmpeg) ffmpeg.kill('SIGKILL');
      if (!res.headersSent) sendError(res, err);
      else {
        console.error(err);
        res.destroy(); // adhoori file ko kamyab download na samjha jaye
      }
    };

    source.on('error', fail);

    if (type === 'mp3') {
      ffmpeg = spawn(ffmpegPath, [
        '-hide_banner', '-loglevel', 'error',
        '-i', 'pipe:0', '-vn', '-b:a', '128k', '-f', 'mp3', 'pipe:1',
      ]);
      ffmpeg.on('error', fail);
      ffmpeg.stderr.on('data', (d) => console.error(String(d)));
      ffmpeg.stdin.on('error', () => {}); // ffmpeg band ho to EPIPE
      source.pipe(ffmpeg.stdin);
      output = ffmpeg.stdout;
    }

    res.on('close', () => {
      source.destroy();
      if (ffmpeg) ffmpeg.kill('SIGKILL');
    });

    // Headers pehla data aane par, taake shuru ki error JSON mein ja sake
    const start = (first) => {
      if (failed) return;
      res.statusCode = 200;
      res.setHeader('Content-Type', type === 'mp3' ? 'audio/mpeg' : 'video/mp4');
      res.setHeader('Content-Disposition', `attachment; filename="${name}"`);
      res.write(first);
      if (type === 'mp4') pipeline(output, res, (err) => err && fail(err));
      else {
        output.pipe(res, { end: false });
        // ffmpeg ka exit code check kiye baghair response band na karein
        ffmpeg.on('close', (code) => (code === 0 ? res.end() : fail(new Error('ffmpeg fail hua'))));
      }
    };

    output.once('data', (chunk) => {
      output.pause();
      start(chunk);
    });
    if (!ffmpeg) {
      output.once('end', () => {
        if (!res.headersSent) fail(new Error('YouTube se koi data nahi aaya'));
      });
    } else {
      ffmpeg.on('close', (code) => {
        if (!res.headersSent) fail(new Error(`Audio convert nahi hua (code ${code})`));
      });
    }
  } catch (err) {
    sendError(res, err);
  }
};
