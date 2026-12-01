import React from "react";
import { Download } from "lucide-react";

interface Props {
  onGoogleLogin: () => void;
  isLoading: boolean;
  error: string | null;
}

export const LoginView: React.FC<Props> = ({
  onGoogleLogin,
  isLoading,
  error,
}) => {
  return (
    <div className="min-h-screen bg-[#F7F6F3] text-[#181817] flex flex-col justify-between p-6 sm:p-8">
      <header className="max-w-6xl w-full mx-auto flex items-center justify-between py-2 border-b border-[#E6E3DD]">
        <span className="font-serif text-2xl sm:text-3xl font-semibold tracking-tight text-[#181817]">
          Vasara
        </span>
        <span className="text-xs font-medium text-[#6B6760] tracking-wide">
          Digital Wardrobe
        </span>
      </header>

      <main className="max-w-6xl w-full mx-auto my-auto py-8">
        <div className="bg-[#FFFFFF] rounded-2xl border border-[#E6E3DD] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-6 p-8 sm:p-12 flex flex-col justify-center space-y-6">
            <p className="text-xs font-medium text-[#6B6760] tracking-wide">
              Personal Closet · Outfit Studio · Body-Shape Try-On
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#181817] leading-[1.12]">
              Your wardrobe, structured with editorial clarity.
            </h1>
            <p className="text-sm text-[#6B6760] leading-relaxed max-w-md">
              Sign in with Google to set up your body-shape silhouette, upload your own clothes cleanly, and pair any combination effortlessly.
            </p>

            {error && (
              <div
                role="alert"
                className="rounded-xl bg-[#FDF2F0] border border-[#DFB4AC] p-3.5 text-xs text-[#7D3A30]"
              >
                {error}
              </div>
            )}

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onGoogleLogin}
                disabled={isLoading}
                className="studio-cta inline-flex items-center justify-center gap-3 px-6 py-3.5 rounded-xl text-sm font-semibold min-h-[48px] disabled:opacity-60"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="currentColor"
                    d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27c3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10c5.35 0 9.25-3.67 9.25-9.09c0-1.15-.15-1.81-.15-1.81Z"
                  />
                </svg>
                <span>{isLoading ? "Signing in..." : "Continue with Google"}</span>
              </button>
              <a
                href="/api/download-zip"
                download="vasara-digital-wardrobe.zip"
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#FFFFFF] border border-[#D4CFC6] text-xs font-semibold text-[#181817] hover:bg-[#F1EFE9] transition-colors min-h-[48px]"
              >
                <Download className="w-4 h-4" />
                <span>Download Project ZIP</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-6 bg-[#F1EFE9] min-h-[280px] lg:min-h-[460px] relative overflow-hidden border-t lg:border-t-0 lg:border-l border-[#E6E3DD]">
            <img
              src="/src/assets/images/wardrobe_rack_hero_1796136765848.jpg"
              alt="Curated minimalist clothing rack with tailored coats, shirts, and trousers"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </main>

      <footer className="max-w-6xl w-full mx-auto text-center text-xs text-[#6B6760] py-2">
        Private to your Google account · Delete your photos or data anytime
      </footer>
    </div>
  );
};
