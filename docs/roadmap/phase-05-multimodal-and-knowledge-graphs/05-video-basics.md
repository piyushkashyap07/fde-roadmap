# 5.5 Video Basics

## Why an FDE Needs This

Internal product walkthroughs, recorded engineering demos, compliance training videos, and warehouse inspection clips pack critical knowledge across **both spoken audio and visual screen/frame state** (*"Look at this dashboard error right here..."* makes zero sense from audio alone!). Turning video into searchable, timestamped multimodal chunks unlocks video libraries for enterprise search.

---

## Core Topics Checklist

- **Dual-Stream Decomposition:** Separating **Audio track** (`Whisper` transcript with `start`/`end` timestamps) and **Visual keyframes** (scene-change or `0.5–1 fps` sampling)
- **Scene-Change Detection vs. Uniform Sampling:** Skipping 10,000 redundant frames of the same static slide via frame-diff hashing or `ffmpeg` scene filters
- **Time-Aligned Chunking:** Merging transcript segments + keyframe descriptions into 30–60s time-bounded windows (`t_start`, `t_end`)
- **Deep-Link Playback:** Returning clickable timestamps (`?t=142s`) so users jump straight to the exact video moment

---

## 1. Enterprise Video Indexing Pipeline

```mermaid
flowchart LR
    MP4["Meeting / Demo MP4"] --> Audio["Extract Audio (ffmpeg)\n-> Whisper Timestamps"]
    MP4 --> Frames["Sample Keyframes\n(Scene-Change / 0.5 fps)"]
    Frames --> VLM["VLM Caption Visuals\n(UI State, Slides, Whiteboard)"]
    Audio --> Align["Merge by 30s Window\n[t_start .. t_end]"]
    VLM --> Align
    Align --> VDB[("Vector + Keyword Index\nwith ?t=start_sec")]
```

---

## 2. Smart Keyframe Sampling (`ffmpeg` / Scene Detection)

Never send 30 frames per second (`1,800` images per minute!) to a Vision LLM—for screen shares and presentations, **95%+ of frames are identical**:

```bash
# 1. Extract 16kHz mono audio for fast Whisper upload
ffmpeg -i demo.mp4 -vn -ac 1 -ar 16000 -b:a 64k audio.mp3

# 2. Extract frames ONLY when visual scene changes (>25% pixel delta)
ffmpeg -i demo.mp4 -vf "select='gt(scene,0.25)',showinfo" -vsync vfr keyframes/frame_%04d.jpg
```

---

## 3. Time-Aligned Multimodal Windowing

Align spoken segments (`"As you can see, P99 latency spiked to 900ms..."`) with the matching keyframe captured in `[t_start, t_end]` so the embedded RAG chunk holds **both what was said and what was shown on screen**:

```python
def build_video_chunk(video_id: str, t_start: int, t_end: int, transcript: str, visual_notes: str) -> dict:
    return {
        "chunk_id": f"{video_id}_{t_start}_{t_end}",
        "text": f"[{t_start}s–{t_end}s]\nVisual: {visual_notes}\nSpoken: {transcript}",
        "metadata": {
            "video_id": video_id,
            "t_start": t_start,
            "t_end": t_end,
            "playback_url": f"https://portal.internal/videos/{video_id}?t={t_start}",
        },
    }
```

---

## Practice Questions

### Q1. An engineering team uploads 1-hour screen-share recordings and uniformly samples 2 frames per second (`7,200` images/video) straight to `gpt-4o`. Why is this wasteful, and what fixes it?
::: details Show Answer
Screen-share and slide recordings change visuals infrequently; uniform 2 fps captioning re-pays VLM token costs hundreds of times for identical slides. Fix it by using **`ffmpeg` scene-change detection** (`gt(scene, 0.25)`) or perceptual image hashing (**pHash**) to discard duplicate consecutive frames before calling a VLM.
:::

### Q2. Why align audio transcripts with keyframe captions into shared `[t_start, t_end]` chunks instead of indexing audio and images separately?
::: details Show Answer
Speakers constantly use deictic references (*"Look at this red error box here"*). Storing the visual description alongside the exact spoken words from the same 30-second interval lets retrieval match either visual clues or spoken keywords cleanly.
:::

---

**Next:** [5.6 Knowledge Graphs →](/roadmap/phase-05-multimodal-and-knowledge-graphs/06-knowledge-graphs)
