import json
import sys
import yt_dlp # type: ignore
from pathlib import Path
import os

deno_path = os.getenv("DENO_PATH")
ffmpeg_path = os.getenv("FFMPEG_PATH")
appdata = os.getenv("APPDATA", "")

def progress_hook(d):
    if d['status'] == 'downloading':
        total = d.get('total_bytes') or d.get('total_bytes_estimate')
        percent_str = "0"
        if total:
            percent_str = round(d.get('downloaded_bytes', 0) * 100 / total)
        speed = d.get('speed')
        speed_str = round(speed / 1_000_000, 1) if speed is not None else None
        eta_str = d.get('eta')
        
        payload = {
            "status": d['status'],
            "percent": percent_str,
            "speed": speed_str,
            "eta": eta_str
        }
        print(json.dumps(payload), flush=True)
    if d['status'] == 'finished':
        payload = {
            "status": d['status'],
            "percent": "100",
            "speed": None,
            "eta": None
        }
        print(json.dumps(payload), flush=True)
        
def postprocessor_hook(d):
    if d['postprocessor'] in ('Merger', 'FFmpegExtractAudio') and d['status'] in ('started', 'finished'):
        print(json.dumps({
            "status": "processing" if d['status'] == 'started' else "done",
            "percent": None,
            "speed": None,
            "eta": None
        }), flush=True)

class StdoutLogger:
    def debug(self, msg):
        print(msg, flush=True)

    def info(self, msg):
        print(msg, flush=True)

    def warning(self, msg):
        
        print(msg, flush=True)

    def error(self, msg):
        print(msg, flush=True)

downloads_path = str(Path.home() / "Downloads")

def download(url, quality, format, premiere_compatible, browser):
    format_string = "" 
    global output
    output = "mp4"
    
    if format == "video":
        if not quality:
            format_string = ("bestvideo[vcodec^=avc]+bestaudio[ext=m4a]/" "bestvideo+bestaudio")
        else:
            format_string = (f"bestvideo[height={quality}][vcodec^=avc]+bestaudio[ext=m4a]/" f"bestvideo[height={quality}]+bestaudio")
    else:
        format_string = "bestaudio"
        output = "mp3"
    
    ydl_opts = {
        "outtmpl": f"{downloads_path}/%(title)s-%(height)sp.%(ext)s",
        # "logger": StdoutLogger(),
        "quiet": True,
        "noprogress": True,
        "progress_hooks": [progress_hook],
        "postprocessor_hooks": [postprocessor_hook],
        "format": format_string,
        "merge_output_format": output,
        "postprocessors": [{
            "key": "FFmpegExtractAudio",
            "preferredcodec": output,
        }] if output == "mp3" else [],
        "remote_components": ["ejs:github"]
    }
    
    if browser != "none" and browser != "":
        if browser == "zen":
            profile_path = os.path.join(appdata, "zen", "Profiles")
            ydl_opts["cookiesfrombrowser"] = ("firefox", profile_path)
        elif browser == "librewolf":
            profile_path = os.path.join(appdata, "LibreWolf", "Profiles")
            ydl_opts["cookiesfrombrowser"] = ("firefox", profile_path)
        else:
            ydl_opts["cookiesfrombrowser"] = (browser,)
    
    if deno_path:
        ydl_opts["js_runtime"] = {"deno": {"path": deno_path}}
        
    if ffmpeg_path:
        ydl_opts["ffmpeg_location"] = ffmpeg_path

    # FFmpegVideoConvertor skips files already in the target container, so re-encode during the merge instead
    if premiere_compatible and output == "mp4" and quality in ["1440", "2160"]:
        ydl_opts["postprocessor_args"] = {
            "merger": ['-c:v', 'libx264', '-preset', 'fast', '-crf', '23', '-c:a', 'aac', '-b:a', '192k']
        }
    
    try:
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            ydl.download([url])
    except Exception as e:
        print(f"Error downloading video: {e}", flush=True)
        sys.exit(1)
        
if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("No URL provided", file=sys.stderr)
        sys.exit(1)
        
    target_url = sys.argv[1]
    quality = sys.argv[2] if len(sys.argv) > 2 else ""
    format = sys.argv[3] if len(sys.argv) > 3 else ""
    premiere_compatible = sys.argv[4].lower() == "true" if len(sys.argv) > 4 else False
    browser = sys.argv[5] if len(sys.argv) > 5 else "none"
    
    # target_url = "https://www.youtube.com/watch?v=dQw4w9WgXcQ" #rickroll
    # target_url = "https://www.youtube.com/watch?v=UbRHOt4EAoY"
    # target_url = "https://www.youtube.com/watch?v=5CYlK1w-Du4"
    # target_url = "https://www.youtube.com/watch?v=x8VYWazR5mE" #viewer discretion advised
    # quality = "1080"
    # format = "video"
    # premiere_compatible = True
    # browser = "firefox"
    
    download(target_url, quality, format, premiere_compatible, browser)