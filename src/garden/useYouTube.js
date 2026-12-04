import { useCallback, useEffect, useRef, useState } from "react";

// YouTube IFrame Player API. The player must stay visible (min 200×200) while it
// plays, per YouTube's terms, so the caller renders `hostRef` inside a visible card.

let apiPromise = null;
function loadApi() {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  apiPromise ??= new Promise((resolve, reject) => {
    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previous?.();
      resolve(window.YT);
    };
    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.onerror = () => {
      apiPromise = null;
      reject(new Error("YouTube could not be reached"));
    };
    document.head.appendChild(script);
  });
  return apiPromise;
}

// status: idle | loading | playing | paused | error
export function useYouTube({ tracks, playlistId }) {
  const hostRef = useRef(null);
  const playerRef = useRef(null);
  const [index, setIndex] = useState(0);
  const [status, setStatus] = useState("idle");
  const [title, setTitle] = useState("");
  // Titles YouTube reports as songs play, for tracks listed without one: { videoId: title }
  const [learned, setLearned] = useState({});

  const hasMusic = tracks.length > 0 || !!playlistId;
  const usePlaylist = tracks.length === 0 && !!playlistId;

  const describe = useCallback(
    (i) => (usePlaylist ? playerRef.current?.getVideoData?.().title || "" : tracks[i]?.title || ""),
    [tracks, usePlaylist]
  );

  const create = useCallback(
    async (i) => {
      setStatus("loading");
      try {
        const YT = await loadApi();
        const host = document.createElement("div");
        hostRef.current.replaceChildren(host);
        playerRef.current = new YT.Player(host, {
          width: 356,
          height: 200,
          videoId: usePlaylist ? undefined : tracks[i].youtubeId,
          // A view, not a remote: no YouTube controls, keyboard or fullscreen.
          // Play, pause, next and previous come from the garden's own player.
          playerVars: {
            autoplay: 1,
            playsinline: 1,
            rel: 0,
            controls: 0,
            disablekb: 1,
            fs: 0,
            iv_load_policy: 3,
            ...(usePlaylist ? { listType: "playlist", list: playlistId } : {}),
          },
          events: {
            onReady: (e) => e.target.playVideo(),
            onStateChange: (e) => {
              if (e.data === YT.PlayerState.PLAYING) {
                setStatus("playing");
                const video = e.target.getVideoData();
                const listed = tracks.find((t) => t.youtubeId === video.video_id)?.title;
                setTitle(listed || video.title || "");
                if (video.video_id && video.title) setLearned((m) => (m[video.video_id] ? m : { ...m, [video.video_id]: video.title }));
              } else if (e.data === YT.PlayerState.PAUSED) {
                setStatus("paused");
              } else if (e.data === YT.PlayerState.ENDED && !usePlaylist) {
                setIndex((n) => {
                  const next = (n + 1) % tracks.length;
                  e.target.loadVideoById(tracks[next].youtubeId);
                  return next;
                });
              }
            },
            onError: () => setStatus("error"),
          },
        });
      } catch {
        setStatus("error");
      }
    },
    [tracks, playlistId, usePlaylist]
  );

  const playAt = useCallback(
    (i) => {
      if (!hasMusic) return;
      setIndex(i);
      setTitle(describe(i));
      const p = playerRef.current;
      if (!p) return create(i);
      if (usePlaylist) p.playVideoAt(i);
      else p.loadVideoById(tracks[i].youtubeId);
    },
    [hasMusic, describe, create, usePlaylist, tracks]
  );

  const toggle = useCallback(() => {
    const p = playerRef.current;
    if (!p) return playAt(index);
    if (status === "playing") p.pauseVideo();
    else p.playVideo();
  }, [index, status, playAt]);

  const step = useCallback(
    (dir) => {
      const p = playerRef.current;
      if (usePlaylist && p) return dir > 0 ? p.nextVideo() : p.previousVideo();
      if (!tracks.length) return;
      playAt((index + dir + tracks.length) % tracks.length);
    },
    [usePlaylist, tracks.length, index, playAt]
  );

  const stop = useCallback(() => {
    playerRef.current?.destroy?.();
    playerRef.current = null;
    hostRef.current?.replaceChildren();
    setStatus("idle");
  }, []);

  useEffect(() => () => playerRef.current?.destroy?.(), []);

  return { hostRef, hasMusic, index, status, title, learned, playAt, toggle, step, stop };
}
