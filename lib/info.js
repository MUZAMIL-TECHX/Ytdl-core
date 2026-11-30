const { getVideo, pickFormat, sendError } = require('./youtube');

// /mp3 aur /mp4 dono ka common handler
module.exports = (type) => async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  try {
    const info = await getVideo(req.query.url);
    pickFormat(info, type); // format maujood hai ya nahi

    const { videoId, title, thumbnails } = info.videoDetails;
    const proto = req.headers['x-forwarded-proto'] || 'https';
    const base = `${proto}://${req.headers.host}`;
    const video = encodeURIComponent(`https://www.youtube.com/watch?v=${videoId}`);

    res.status(200).json({
      Thumbnail: thumbnails.length ? thumbnails[thumbnails.length - 1].url : null,
      downlodeurl: `${base}/download?type=${type}&url=${video}`,
      Tital: title,
    });
  } catch (err) {
    sendError(res, err);
  }
};
