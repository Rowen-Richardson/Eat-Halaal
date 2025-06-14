
import React from 'react';

interface TikTokEmbedProps {
  url: string;
  className?: string;
}

const TikTokEmbed = ({ url, className = "" }: TikTokEmbedProps) => {
  // Extract TikTok video ID from URL
  const getTikTokEmbedUrl = (url: string) => {
    try {
      // Handle different TikTok URL formats
      const patterns = [
        /tiktok\.com\/@[^\/]+\/video\/(\d+)/,
        /vm\.tiktok\.com\/([^\/]+)/,
        /tiktok\.com\/t\/([^\/]+)/
      ];

      for (const pattern of patterns) {
        const match = url.match(pattern);
        if (match) {
          // For now, return a placeholder since TikTok embeds need special handling
          return url;
        }
      }
      return url;
    } catch {
      return url;
    }
  };

  if (!url) return null;

  return (
    <div className={`tiktok-embed ${className}`}>
      <div className="bg-gray-100 border border-gray-200 rounded-lg p-4 text-center">
        <div className="text-gray-600 mb-2">
          🎵 TikTok Review
        </div>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-600 hover:underline text-sm"
        >
          Watch on TikTok
        </a>
      </div>
    </div>
  );
};

export default TikTokEmbed;
