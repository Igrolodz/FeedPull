import { invoke } from "@tauri-apps/api/core";
import type { RefObject } from "react";
import { useSettingsStore } from "../stores/useSettingsStore";

export const handleDownload = async (
  url: string,
  quality: string,
  format: string,
  premiereCompatible: boolean
) => {
  try {
    const browser = useSettingsStore.getState().browser;

    const response = await invoke("download_video", { url, quality, format, premiereCompatible, browser });
    console.log(response);
  } catch (error) {
    console.error("Failed to start download:", error);
  }
};

export const handlePageClick = (
  pageId: string,
  setPlatform: (platform: string) => void
) => {
  const pages = [
    { id: "yt-page", platform: "YouTube" },
    { id: "tt-page", platform: "TikTok" },
    { id: "ig-page", platform: "Instagram" },
  ];

  pages.forEach((page) => {
    const element = document.getElementById(page.id);
    if (element) {
      element.style.zIndex = page.id === pageId ? "1" : "auto";
      element.style.border = page.id === pageId ? "1px solid #F472B6" : "";
    }
  });

  const selected = pages.find((page) => page.id === pageId);
  if (selected) {
    setPlatform(selected.platform);
  }
};

export const formatClick = (
  format: string,
  setFormat: (format: string) => void,
  formatRef: RefObject<string>
) => {
  setFormat(format);
  formatRef.current = format;

  const audioButton = document.getElementById("audio-format");
  const videoButton = document.getElementById("video-format");
  const qualityWrapper = document.getElementById("quality-wrapper");
  const videoSettings = document.getElementById("video-settings");
  const input = document.getElementById("url-input");

  if (audioButton && videoButton) {
    if (format === "audio") {
      audioButton.style.border = "3px solid #F472B6";
      videoButton.style.border = "";
      if (qualityWrapper && qualityWrapper.innerHTML != "" && videoSettings) {
        videoSettings.style.height = "0";
        videoSettings.style.padding = "0";
      }
    } else {
      videoButton.style.border = "3px solid #F472B6";
      audioButton.style.border = "";
      if (qualityWrapper && qualityWrapper.innerHTML != "" && input && (input as HTMLInputElement).value != "" && videoSettings) {
        videoSettings.style.height = "5em";
        videoSettings.style.padding = "0.2em";
      }
    }
  }
};

export const qualityClick = (
  quality: string,
  setQuality: (quality: string) => void
) => {
  setQuality(quality);
  const buttons = document.querySelector("#quality-wrapper")?.children;
  if (buttons) {
    Array.from(buttons).forEach((button) => {
      (button as HTMLElement).style.border = "";
    });
  }
  const selectedButton = document.getElementById(quality);
  if (selectedButton) {
    selectedButton.style.border = "3px solid #6366F1";
  }
};

export const qualityCheck = async (
  url: string,
  setUrl: (url: string) => void,
  setQuality: (quality: string) => void,
  setFormat: (format: string) => void,
  formatRef: RefObject<string>
) => {
  try {
    const browser = useSettingsStore.getState().browser;

    setUrl(url);
    const response = await invoke("extract_metadata", { url, browser });
    console.log(response);
    const availableQualities: { unique_height: number[]; ratio: string } = JSON.parse(response as string);
    const heights = availableQualities.unique_height.reverse();
    const ratio = availableQualities.ratio;

    const schema = {
      Landscape: { height: [2160, 1440, 1080, 720], quality: ["4K", "1440p", "1080p", "720p"] },
      Portrait: { height: [1920, 1280, 1080, 854], quality: ["1080p", "720p", "480p", "360p"] },
      Square: { height: [1024, 540, 480, 360], quality: ["1024p", "540p", "480p", "360p"] },
    };

    const qualityWrapper = document.getElementById("quality-wrapper");
    if (qualityWrapper) {
      qualityWrapper.innerHTML = "";
    }

    const topHeights = heights.slice(0, 4).reverse();
    topHeights.forEach((element, index) => {
      if (qualityWrapper) {
        const button = document.createElement("button");
        button.id = element.toString();
        button.type = "button";
        button.className = "quality-button";

        const ratioSchema = schema[ratio as keyof typeof schema];
        
        // Sorry, couldn't be bothered to fix duplicate SD qualities beneath 360p so just have Dogshit tier instead 💀
        const schemaIndex = ratioSchema?.height.indexOf(element) ?? -1;
        const nextHeight = topHeights[index + 1];
        const nextHeightIsOutOfSchema = nextHeight !== undefined && !(ratioSchema?.height.includes(nextHeight) ?? false);
        const qualityLabel = schemaIndex >= 0
          ? ratioSchema!.quality[schemaIndex]
          : nextHeightIsOutOfSchema ? "Dogshit" : "SD";

        button.innerText = qualityLabel;
        button.onclick = () => qualityClick(element.toString(), setQuality);
        qualityWrapper.appendChild(button);
      }
    });

    const input = document.querySelector("#url-input");
    const videoSettings = document.getElementById("video-settings");
    if (formatRef.current == "video" && qualityWrapper && qualityWrapper.innerHTML != "" && (input as HTMLInputElement).value != "" && videoSettings) {
      videoSettings.style.height = "5em";
      videoSettings.style.padding = "0.2em";
      formatClick("video", setFormat, formatRef);
    }
  } catch (error) {
    console.error("bro pasted invalid link, I suppose(kashira):", error);
    const videoSettings = document.getElementById("video-settings");
    if (videoSettings) {
      videoSettings.style.height = "0";
      videoSettings.style.padding = "0";
    }
  }
};

/**
 * Animates dots after the given text inside the specified HTMLElement.
 * @param element - HTMLElement we want to animate
 * @param text - Text going before the dots
 * @param intervalTime - How fast it animates in milliseconds
 */
export const dotAnimation = (element: HTMLElement, text: string, intervalTime: number = 500) => {
  let dots = 0;
  const interval = setInterval(() => {
    element.textContent = text + ".".repeat(dots);
    dots = (dots + 1) % 4;
  }, intervalTime);
  return () => clearInterval(interval);
};