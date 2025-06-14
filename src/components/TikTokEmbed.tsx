
import React from 'react';

interface TikTokEmbedProps {
  url: string;
  className?: string;
}

const TikTokEmbed = ({ url, className = "" }: TikTokEmbedProps) => {
  // Extract TikTok video ID from URL
  const getTikTokEmbedUrl = (url: string) => {
    if (!url || typeof url !== 'string') return null;
    
    try {
      // Handle different TikTok URL formats
      const patterns = [
        /tiktok\.com\/@[^\/]+\/video\/(\d+)/,
        /vm\.tiktok\.com\/([^\/]+)/,
        /tiktok\.com\/t\/([^\/]+)/
      ];

      for (const pattern of patterns) {
        const match = url.match(pattern);
        if (match && match[1]) {
          return `https://www.tiktok.com/embed/v2/${match[1]}`;
        }
      }
      return null;
    } catch (error) {
      console.error('Error parsing TikTok URL:', error);
      return null;
    }
  };

  if (!url) return null;

  const embedUrl = getTikTokEmbedUrl(url);

  return (
    <div className={`tiktok-embed ${className}`}>
      {embedUrl ? (
        <div className="relative w-full max-w-xs mx-auto">
          <iframe
            src={embedUrl}
            width="100%"
            height="500"
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="rounded-lg"
            title="TikTok Review"
          />
          <div className="mt-2 text-xs text-gray-500 text-center">
            TikTok Review • Content may be reposted with credit
          </div>
        </div>
      ) : (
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
          <div className="mt-2 text-xs text-gray-500">
            Content may be reposted with credit
          </div>
        </div>
      )}
    </div>
  );
};

export default TikTokEmbed;
